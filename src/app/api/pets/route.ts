import { getSessionUserId } from "@/lib/auth";
import { ok, unauthorized } from "@/lib/http";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const userId = await getSessionUserId();
  if (!userId) return unauthorized();
  const pets = await prisma.pet.findMany({ orderBy: { id: "asc" } });
  return ok({ pets });
}
