import { getSessionUserId } from "@/lib/auth";
import { ok, unauthorized } from "@/lib/http";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const userId = await getSessionUserId();
  if (!userId) return unauthorized();
  const [logs, weights] = await Promise.all([
    prisma.dailyLog.findMany({
      where: { userId },
      orderBy: { logDate: "desc" },
      take: 30,
      select: {
        logDate: true,
        intakeKcal: true,
        burnedKcal: true,
        exerciseMinutes: true,
      },
    }),
    prisma.weightLog.findMany({
      where: { userId },
      orderBy: { logDate: "desc" },
      take: 30,
      select: { logDate: true, weightKg: true },
    }),
  ]);

  return ok({ logs, weights });
}
