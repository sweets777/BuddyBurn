import { getSessionUserId } from "@/lib/auth";
import { dateOnly } from "@/lib/date";
import { badRequest, ok, unauthorized } from "@/lib/http";
import { calculateBmr, calculateTdee, getActivityFactor } from "@/lib/health";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const schema = z.object({
  heightCm: z.number().min(100).max(260),
  weightKg: z.number().min(20).max(350),
  age: z.number().int().min(12).max(95),
  sex: z.enum(["male", "female", "other"]),
  activityLevel: z.enum(["sedentary", "light", "moderate", "very_active"]),
});

export async function GET() {
  const userId = await getSessionUserId();
  if (!userId) return unauthorized();
  const profile = await prisma.profile.findUnique({ where: { userId } });
  return ok({ profile });
}

export async function POST(request: Request) {
  const userId = await getSessionUserId();
  if (!userId) return unauthorized();
  try {
    const body = await request.json().catch(() => null);
    const parsed = schema.safeParse(body);
    if (!parsed.success) return badRequest(parsed.error.issues[0]?.message ?? "輸入格式錯誤");

    const data = parsed.data;
    const factor = getActivityFactor(data.activityLevel);
    const bmr = calculateBmr({
      weightKg: data.weightKg,
      heightCm: data.heightCm,
      age: data.age,
      sex: data.sex,
    });
    const tdee = calculateTdee(bmr, factor);
    const today = dateOnly();

    const profile = await prisma.profile.upsert({
      where: { userId },
      update: {
        heightCm: data.heightCm,
        currentWeightKg: data.weightKg,
        age: data.age,
        sex: data.sex,
        activityLevel: data.activityLevel,
        activityFactor: factor,
        bmr,
        tdee,
        onboardingCompleted: true,
      },
      create: {
        userId,
        heightCm: data.heightCm,
        currentWeightKg: data.weightKg,
        age: data.age,
        sex: data.sex,
        activityLevel: data.activityLevel,
        activityFactor: factor,
        bmr,
        tdee,
        onboardingCompleted: true,
      },
    });

    const updated = await prisma.weightLog.updateMany({
      where: { userId, logDate: today },
      data: { weightKg: data.weightKg },
    });

    if (updated.count === 0) {
      try {
        await prisma.weightLog.create({
          data: {
            userId,
            logDate: today,
            weightKg: data.weightKg,
          },
        });
      } catch (error) {
        if (typeof error === "object" && error !== null && "code" in error && (error as { code?: string }).code === "P2002") {
          await prisma.weightLog.updateMany({
            where: { userId, logDate: today },
            data: { weightKg: data.weightKg },
          });
        } else {
          throw error;
        }
      }
    }

    return ok({ profile });
  } catch {
    return badRequest("儲存失敗，請稍後再試");
  }
}
