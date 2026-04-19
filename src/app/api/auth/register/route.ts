import { createSessionToken, setSessionCookie } from "@/lib/auth";
import { badRequest, ok } from "@/lib/http";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { z } from "zod";

const schema = z.object({
  email: z.email(),
  password: z.string().min(8, "密碼至少8碼"),
});

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    const parsed = schema.safeParse(body);
    if (!parsed.success) return badRequest(parsed.error.issues[0]?.message ?? "Invalid input");

    const email = parsed.data.email.toLowerCase().trim();
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) return badRequest("此 Email 已註冊");

    const passwordHash = await bcrypt.hash(parsed.data.password, 12);
    const user = await prisma.user.create({
      data: { email, passwordHash },
    });

    const token = createSessionToken(user.id);
    await setSessionCookie(token);

    return ok({ success: true, userId: user.id.toString() }, 201);
  } catch (error) {
    const message = error instanceof Error ? error.message : "註冊失敗";
    if (message.includes("DATABASE_URL")) {
      return badRequest("資料庫尚未設定，請先建立 .env 並填入 DATABASE_URL");
    }
    if (message.includes("Can't reach database server") || message.includes("Can't connect")) {
      return badRequest("目前連不到 MySQL，請先啟動資料庫服務");
    }
    return badRequest("註冊失敗，請稍後再試");
  }
}
