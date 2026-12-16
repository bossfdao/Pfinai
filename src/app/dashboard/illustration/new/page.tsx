import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import UploadForm from "./UploadForm";

export default async function NewIllustrationPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect("/login");

  return (
    <main className="page-shell">
      <div className="eyebrow">AI抽單</div>
      <h1 className="page-title">上載保單計劃書</h1>
      <p className="page-subtitle">
        上載保險公司原本已發出嘅illustration PDF，AI會自動讀取保證現金價值、保費、保單貨幣等數字，
        抽取完成後自動帶你去核對同生成AI建議書。
      </p>
      <div className="card" style={{ marginTop: 28, maxWidth: 560 }}>
        <UploadForm />
      </div>
    </main>
  );
}
