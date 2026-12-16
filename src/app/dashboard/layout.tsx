import Link from "next/link";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <nav className="topnav">
        <div className="topnav-inner">
          <Link href="/dashboard" className="brand">
            <span className="brand-mark">PF</span>
            <span>
              PFin AI
              <small>保費融資智能平台</small>
            </span>
          </Link>
          <div className="navlinks">
            <Link href="/dashboard">後台管理</Link>
            <Link href="/dashboard/illustration">AI抽單</Link>
          </div>
        </div>
      </nav>
      {children}
    </>
  );
}
