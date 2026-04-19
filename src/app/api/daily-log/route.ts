import { getSessionUserId } from "@/lib/auth";
import { dateOnly } from "@/lib/date";
import { badRequest, ok, unauthorized } from "@/lib/http";
import { EXERCISE_MET, clampStage, estimateBurnedKcal, moodFromDelta } from "@/lib/health";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const schema = z.object({
  date: z.string().optional(),
  intakeKcal: z.number().int().min(0).max(12000),
  exerciseMinutes: z.number().int().min(0).max(720),
  burnedKcal: z.number().int().min(0).max(12000).optional(),
  estimateMode: z.boolean().optional(),
  exerciseType: z.string().optional(),
  exerciseTags: z.array(z.string()).max(8).optional(),
  note: z.string().max(500).optional(),
});

export async function POST(request: Request) {
  const userId = await getSessionUserId();
  if (!userId) return unauthorized();
  const profile = await prisma.profile.findUnique({ where: { userId } });
  if (!profile) return badRequest("請先完成基本資料");

  const body = await request.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) return badRequest(parsed.error.issues[0]?.message ?? "輸入格式錯誤");

  const d = parsed.data;
  const logDate = d.date ? dateOnly(new Date(d.date)) : dateOnly();
  if (Number.isNaN(logDate.getTime())) return badRequest("日期格式錯誤");

  let burnedKcal = d.burnedKcal ?? 0;
  if (d.estimateMode && d.exerciseType && EXERCISE_MET[d.exerciseType]) {
    burnedKcal = estimateBurnedKcal(Number(profile.currentWeightKg), d.exerciseMinutes, EXERCISE_MET[d.exerciseType]);
  }

  const dailyLog = await prisma.dailyLog.upsert({
    where: {
      uq_daily_user_date: {
        userId,
        logDate,
      },
    },
    update: {
      intakeKcal: d.intakeKcal,
      exerciseMinutes: d.exerciseMinutes,
      burnedKcal,
      exerciseTagsJson: d.exerciseTags ?? [],
      note: d.note,
    },
    create: {
      userId,
      logDate,
      intakeKcal: d.intakeKcal,
      exerciseMinutes: d.exerciseMinutes,
      burnedKcal,
      exerciseTagsJson: d.exerciseTags ?? [],
      note: d.note,
    },
  });

  const delta = d.intakeKcal - Number(profile.tdee);
  const recent = (await prisma.dailyLog.findMany({
    where: { userId },
    orderBy: { logDate: "desc" },
    take: 7,
    select: { intakeKcal: true },
  })) as Array<{ intakeKcal: number }>;

  const trendAverage = recent.length
    ? recent.reduce((sum, row) => sum + (row.intakeKcal - Number(profile.tdee)), 0) / recent.length
    : delta;

  await prisma.petDailyState.upsert({
    where: {
      uq_pet_state_user_date: {
        userId,
        logDate,
      },
    },
    update: {
      deltaKcal: delta,
      trendScore7d: trendAverage,
      stage: clampStage(trendAverage),
      mood: moodFromDelta(delta),
    },
    create: {
      userId,
      logDate,
      deltaKcal: delta,
      trendScore7d: trendAverage,
      stage: clampStage(trendAverage),
      mood: moodFromDelta(delta),
    },
  });

  await prisma.userPet.updateMany({
    where: { userId },
    data: {
      currentStage: clampStage(trendAverage),
      moodScore: Math.max(20, Math.min(95, 65 - Math.round(Math.abs(delta) / 20))),
      healthScore: Math.max(20, Math.min(95, 70 - Math.round(Math.abs(trendAverage) / 16))),
    },
  });

  return ok({ dailyLog, deltaKcal: delta, trendScore7d: trendAverage });
}
