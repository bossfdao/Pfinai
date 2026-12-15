import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import UploadForm from "./UploadForm";

export default async function NewIllustrationPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect("/login");

  return (
    <main style={{ maxWidth: 960, margin: "0 auto", padding: "48px 24px" }}>
      <h1 style={{ fontSize: 24 }}>上載保單計劃書（AI抽單）</h1>
      <p style={{ color: "#A9BDAF", fontSize: 13, marginTop: 8 }}>
        上載保險公司原本已發出嘅illustration PDF，AI會自動讀取保證現金價值、保費、保單貨幣等數字，
        抽取完成後自動帶你去核對同生成AI建議書。
      </p>
      <UploadForm />
    </main>
  );
}
