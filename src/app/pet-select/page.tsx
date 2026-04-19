import { AppShell } from "@/components/AppShell";
import { PetPicker } from "@/components/PetPicker";
import { requireUserId } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";

export default async function PetSelectPage() {
  const userId = await requireUserId();
  const [profile, userPet, pets] = await Promise.all([
    prisma.profile.findUnique({ where: { userId } }),
    prisma.userPet.findUnique({ where: { userId } }),
    prisma.pet.findMany({ orderBy: { id: "asc" }, select: { id: true, displayName: true, species: true } }),
  ]);

  if (!profile?.onboardingCompleted) redirect("/onboarding");
  if (userPet) redirect("/dashboard");

  return (
    <AppShell>
      <PetPicker pets={pets} />
    </AppShell>
  );
}
