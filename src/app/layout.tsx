import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "PFin AI · 保費融資智能平台",
  description: "AI保費融資平台 — 獨立版"
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-HK">
      <body style={{ margin: 0, fontFamily: "system-ui, -apple-system, 'PingFang HK', sans-serif", background: "#050F0A", color: "#ECE8DD" }}>
        {children}
      </body>
    </html>
  );
}
