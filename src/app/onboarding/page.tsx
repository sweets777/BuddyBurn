import { requireUserId } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { OnboardingForm } from "@/components/OnboardingForm";

export default async function OnboardingPage() {
  const userId = await requireUserId();
  const [profile, pet] = await Promise.all([
    prisma.profile.findUnique({ where: { userId } }),
    prisma.userPet.findUnique({ where: { userId } }),
  ]);

  if (profile?.onboardingCompleted && pet) {
    redirect("/dashboard");
  }
  if (profile?.onboardingCompleted && !pet) {
    redirect("/pet-select");
  }

  return (
    <main className="shell" style={{ maxWidth: "640px" }}>
      <OnboardingForm />
    </main>
  );
}
