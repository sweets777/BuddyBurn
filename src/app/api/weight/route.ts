import { getSessionUserId } from "@/lib/auth";
import { dateOnly } from "@/lib/date";
import { badRequest, ok, unauthorized } from "@/lib/http";
import { calculateBmr, calculateTdee, getActivityFactor } from "@/lib/health";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const schema = z.object({
  weightKg: z.number().min(20).max(350),
  date: z.string().optional(),
});

export async function POST(request: Request) {
  const userId = await getSessionUserId();
  if (!userId) return unauthorized();
  const profile = await prisma.profile.findUnique({ where: { userId } });
  if (!profile) return badRequest("請先完成基本資料");

  const body = await request.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) return badRequest("體重輸入不正確");

  const logDate = parsed.data.date ? dateOnly(new Date(parsed.data.date)) : dateOnly();
  const bmr = calculateBmr({
    weightKg: parsed.data.weightKg,
    heightCm: Number(profile.heightCm),
    age: profile.age,
    sex: profile.sex,
  });
  const tdee = calculateTdee(bmr, getActivityFactor(profile.activityLevel));

  await prisma.$transaction([
    prisma.weightLog.upsert({
      where: { uq_weight_user_date: { userId, logDate } },
      update: { weightKg: parsed.data.weightKg },
      create: { userId, logDate, weightKg: parsed.data.weightKg },
    }),
    prisma.profile.update({
      where: { userId },
      data: {
        currentWeightKg: parsed.data.weightKg,
        bmr,
        tdee,
      },
    }),
  ]);

  return ok({ success: true, bmr, tdee });
}
