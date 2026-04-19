import { getSessionUserId } from "@/lib/auth";
import { badRequest, ok, unauthorized } from "@/lib/http";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const schema = z.object({ petId: z.number().int().positive() });

export async function POST(request: Request) {
  const userId = await getSessionUserId();
  if (!userId) return unauthorized();

  const profile = await prisma.profile.findUnique({ where: { userId } });
  if (!profile?.onboardingCompleted) return badRequest("請先完成基本資料填寫");

  const body = await request.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) return badRequest("寵物資料錯誤");

  const pet = await prisma.pet.findUnique({ where: { id: parsed.data.petId } });
  if (!pet) return badRequest("找不到寵物");

  const adopted = await prisma.userPet.upsert({
    where: { userId },
    update: { petId: pet.id },
    create: { userId, petId: pet.id },
    include: { pet: true },
  });

  return ok({ adopted });
}
