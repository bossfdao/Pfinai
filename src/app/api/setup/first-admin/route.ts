import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";

// 一次性開戶用：喺冇任何signup流程嘅情況下，等第一個用家（即係你自己）
// 可以自己開返第一間Organization + 第一個OWNER帳戶，唔使掂資料庫GUI/寫SQL。
//
// 安全設計：
// 1. 需要喺.env填一條SETUP_SECRET（你自己諗嘅暗碼），表單要打啱先得。
// 2. 淨係可以用一次——資料庫入面已經有Organization嘅話，呢度會拒絕，
//    防止任何知道連結嘅人之後再嚟開多個帳戶。
export async function POST(req: Request) {
  const secretFromEnv = process.env.SETUP_SECRET;
  if (!secretFromEnv) {
    return NextResponse.json(
      { error: "未設定SETUP_SECRET，請去Vercel Environment Variables填一個" },
      { status: 500 }
    );
  }

  const body = await req.json();
  const { secret, orgName, email, password } = body ?? {};

  if (secret !== secretFromEnv) {
    return NextResponse.json({ error: "暗碼錯誤" }, { status: 401 });
  }
  if (!orgName || !email || !password) {
    return NextResponse.json({ error: "請填晒公司名稱／電郵／密碼" }, { status: 400 });
  }
  if (typeof password !== "string" || password.length < 8) {
    return NextResponse.json({ error: "密碼至少要8個字符" }, { status: 400 });
  }

  const existingOrgCount = await prisma.organization.count();
  if (existingOrgCount > 0) {
    return NextResponse.json(
      { error: "已經有公司戶口存在，呢個一次性設定頁唔可以再用（防止重複開戶）" },
      { status: 403 }
    );
  }

  const passwordHash = await bcrypt.hash(password, 10);

  const organization = await prisma.organization.create({
    data: {
      name: orgName,
      users: {
        create: {
          email,
          passwordHash,
          role: "OWNER"
        }
      }
    },
    include: { users: true }
  });

  return NextResponse.json({ ok: true, organizationId: organization.id, email: organization.users[0].email });
}
