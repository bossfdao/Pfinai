import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { extractIllustrationFromPdf } from "@/lib/anthropic";

export const runtime = "nodejs";
export const maxDuration = 60; // AI讀PDF可能要行耐啲，Vercel Hobby plan上限10s，Pro plan可以設到60s

// 上載一份保險計劃書(illustration) PDF → AI自動抽取關鍵數字 → 存做一個IllustrationCase
// 呢個係整個產品最核心嘅功能，對應demo artifact入面「導入保險建議書」嗰個流程。
export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "未登入" }, { status: 401 });
  const organizationId = (session.user as any).organizationId as string;

  let formData: FormData;
  try {
    formData = await req.formData();
  } catch {
    return NextResponse.json({ error: "請以multipart/form-data上載檔案" }, { status: 400 });
  }

  const file = formData.get("file");
  const clientLabel = (formData.get("clientLabel") as string) || null;

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "未搵到上載嘅檔案" }, { status: 400 });
  }
  if (file.type !== "application/pdf") {
    return NextResponse.json({ error: "暫時只支援PDF格式嘅保險計劃書" }, { status: 400 });
  }
  const MAX_SIZE = 20 * 1024 * 1024; // 20MB
  if (file.size > MAX_SIZE) {
    return NextResponse.json({ error: "檔案太大（上限20MB），請確認PDF冇包含過多掃描相片" }, { status: 400 });
  }

  const arrayBuffer = await file.arrayBuffer();
  const base64 = Buffer.from(arrayBuffer).toString("base64");

  // MVP階段：檔案本身暫時唔長期存儲（避免接埋Supabase Storage先至跑得通），
  // 只保留AI抽取出嚟嘅結構化數據。日後生產環境應該將原始PDF存入Supabase Storage，
  // 並將連結存落UploadRecord.fileUrl，方便業務員隨時call返原文件核對。
  const uploadRecord = await prisma.uploadRecord.create({
    data: {
      organizationId,
      fileName: file.name,
      fileUrl: "", // TODO: 接上Supabase Storage後填返實際檔案連結
      kind: "illustration",
      status: "uploaded"
    }
  });

  try {
    const extraction = await extractIllustrationFromPdf({ pdfBase64: base64, fileName: file.name });

    const illustrationCase = await prisma.illustrationCase.create({
      data: {
        organizationId,
        uploadRecordId: uploadRecord.id,
        clientLabel,
        insurerName: extraction.insurerName,
        productName: extraction.productName,
        policyCurrency: extraction.policyCurrency ?? "USD",
        premiumPaymentMode: extraction.premiumPaymentMode ?? "single",
        singlePremiumAmount: extraction.singlePremiumAmount,
        annualPremium: extraction.annualPremium,
        premiumTermYears: extraction.premiumTermYears,
        faceAmount: extraction.faceAmount,
        yearlyData: extraction.yearlyData as any,
        rawExtraction: extraction as any,
        extractionNotes: extraction.extractionNotes,
        status: "extracted"
      }
    });

    await prisma.uploadRecord.update({
      where: { id: uploadRecord.id },
      data: { status: "classified", suggestedInsurer: extraction.insurerName ?? undefined }
    });

    return NextResponse.json({ illustrationCase, confidence: extraction.confidence });
  } catch (err: any) {
    await prisma.uploadRecord.update({
      where: { id: uploadRecord.id },
      data: { status: "failed", reason: err?.message ?? "AI抽取失敗" }
    });
    return NextResponse.json(
      { error: err?.message ?? "AI抽取失敗，請重試或者人手輸入資料" },
      { status: 500 }
    );
  }
}
