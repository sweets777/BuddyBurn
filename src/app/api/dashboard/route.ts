import { getSessionUserId } from "@/lib/auth";
import { dateOnly } from "@/lib/date";
import { ok, unauthorized } from "@/lib/http";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const userId = await getSessionUserId();
  if (!userId) return unauthorized();
  const today = dateOnly();

  const [profile, goal, pet, dailyLog, recentStates] = await Promise.all([
    prisma.profile.findUnique({ where: { userId } }),
    prisma.goal.findFirst({ where: { userId, status: "active" }, orderBy: { createdAt: "desc" } }),
    prisma.userPet.findUnique({ where: { userId }, include: { pet: true } }),
    prisma.dailyLog.findUnique({ where: { uq_daily_user_date: { userId, logDate: today } } }),
    prisma.petDailyState.findMany({
      where: { userId },
      orderBy: { logDate: "desc" },
      take: 7,
      select: { logDate: true, deltaKcal: true, stage: true, mood: true },
    }),
  ]);

  return ok({ profile, goal, pet, dailyLog, recentStates });
}
