import { createSessionToken, setSessionCookie } from "@/lib/auth";
import { badRequest, ok } from "@/lib/http";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { z } from "zod";

const schema = z.object({
  email: z.email(),
  password: z.string().min(1),
});

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    const parsed = schema.safeParse(body);
    if (!parsed.success) return badRequest("Email 或密碼格式錯誤");

    const email = parsed.data.email.toLowerCase().trim();
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) return badRequest("帳號或密碼錯誤");

    const matched = await bcrypt.compare(parsed.data.password, user.passwordHash);
    if (!matched) return badRequest("帳號或密碼錯誤");

    const token = createSessionToken(user.id);
    await setSessionCookie(token);
    return ok({ success: true, userId: user.id.toString() });
  } catch (error) {
    const message = error instanceof Error ? error.message : "登入失敗";
    if (message.includes("DATABASE_URL")) {
      return badRequest("資料庫尚未設定，請先建立 .env 並填入 DATABASE_URL");
    }
    if (message.includes("Can't reach database server") || message.includes("Can't connect")) {
      return badRequest("目前連不到 MySQL，請先啟動資料庫服務");
    }
    return badRequest("登入失敗，請稍後再試");
  }
}
