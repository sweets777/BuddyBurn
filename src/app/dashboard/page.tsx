import { AppShell } from "@/components/AppShell";
import { DashboardPanel } from "@/components/DashboardPanel";
import { requireUserId } from "@/lib/auth";
import { dateOnly } from "@/lib/date";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";

export default async function DashboardPage() {
  const userId = await requireUserId();
  const today = dateOnly();

  const [profile, userPet, goal, log] = await Promise.all([
    prisma.profile.findUnique({ where: { userId } }),
    prisma.userPet.findUnique({ where: { userId }, include: { pet: true } }),
    prisma.goal.findFirst({ where: { userId, status: "active" }, orderBy: { createdAt: "desc" } }),
    prisma.dailyLog.findUnique({ where: { uq_daily_user_date: { userId, logDate: today } } }),
  ]);

  if (!profile?.onboardingCompleted) redirect("/onboarding");
  if (!userPet) redirect("/pet-select");

  return (
    <AppShell>
      <DashboardPanel
        tdee={Number(profile.tdee)}
        currentWeightKg={Number(profile.currentWeightKg)}
        petName={userPet.pet.displayName}
        petStage={userPet.currentStage}
        activeGoal={
          goal
            ? {
                goalType: goal.goalType,
                targetDeltaMin: goal.targetDeltaMin,
                targetDeltaMax: goal.targetDeltaMax,
              }
            : null
        }
        todayLog={
          log
            ? {
                intakeKcal: log.intakeKcal,
                exerciseMinutes: log.exerciseMinutes,
                burnedKcal: log.burnedKcal,
                note: log.note,
              }
            : null
        }
      />
    </AppShell>
  );
}
