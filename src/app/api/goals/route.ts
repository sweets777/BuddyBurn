import { getSessionUserId } from "@/lib/auth";
import { badRequest, ok, unauthorized } from "@/lib/http";
import { GoalType } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const schema = z.object({
  goalType: z.enum(["lose_fat", "maintain", "build_muscle"]),
  startDate: z.string(),
  endDate: z.string(),
});

const targetRange: Record<GoalType, { min: number; max: number }> = {
  lose_fat: { min: -500, max: -250 },
  maintain: { min: -150, max: 150 },
  build_muscle: { min: 150, max: 350 },
};

export async function GET() {
  const userId = await getSessionUserId();
  if (!userId) return unauthorized();
  const goals = await prisma.goal.findMany({ where: { userId }, orderBy: { createdAt: "desc" }, take: 5 });
  return ok({ goals });
}

export async function POST(request: Request) {
  const userId = await getSessionUserId();
  if (!userId) return unauthorized();
  const body = await request.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) return badRequest("目標資料格式錯誤");

  const startDate = new Date(parsed.data.startDate);
  const endDate = new Date(parsed.data.endDate);
  if (Number.isNaN(startDate.getTime()) || Number.isNaN(endDate.getTime()) || endDate < startDate) {
    return badRequest("日期設定不正確");
  }

  await prisma.goal.updateMany({ where: { userId, status: "active" }, data: { status: "paused" } });

  const range = targetRange[parsed.data.goalType as GoalType];
  const goal = await prisma.goal.create({
    data: {
      userId,
      goalType: parsed.data.goalType as GoalType,
      startDate,
      endDate,
      targetDeltaMin: range.min,
      targetDeltaMax: range.max,
      status: "active",
    },
  });

  return ok({ goal }, 201);
}
