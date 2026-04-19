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

function parseGoalId(id: string): bigint | null {
  try {
    return BigInt(id);
  } catch {
    return null;
  }
}

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const userId = await getSessionUserId();
  if (!userId) return unauthorized();

  const { id } = await params;
  const goalId = parseGoalId(id);
  if (!goalId) return badRequest("目標 ID 錯誤");

  const goal = await prisma.goal.findUnique({ where: { id: goalId } });
  if (!goal || goal.userId !== userId) return badRequest("找不到此目標");

  const body = await request.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) return badRequest("目標資料格式錯誤");

  const startDate = new Date(parsed.data.startDate);
  const endDate = new Date(parsed.data.endDate);
  if (Number.isNaN(startDate.getTime()) || Number.isNaN(endDate.getTime()) || endDate < startDate) {
    return badRequest("日期設定不正確");
  }

  const range = targetRange[parsed.data.goalType as GoalType];
  const updated = await prisma.goal.update({
    where: { id: goalId },
    data: {
      goalType: parsed.data.goalType as GoalType,
      startDate,
      endDate,
      targetDeltaMin: range.min,
      targetDeltaMax: range.max,
    },
  });

  return ok({ goal: updated });
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const userId = await getSessionUserId();
  if (!userId) return unauthorized();

  const { id } = await params;
  const goalId = parseGoalId(id);
  if (!goalId) return badRequest("目標 ID 錯誤");

  const goal = await prisma.goal.findUnique({ where: { id: goalId } });
  if (!goal || goal.userId !== userId) return badRequest("找不到此目標");

  await prisma.goal.delete({ where: { id: goalId } });
  return ok({ success: true });
}
