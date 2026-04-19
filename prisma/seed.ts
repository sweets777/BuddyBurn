import { PrismaClient, Species } from "@prisma/client";

const prisma = new PrismaClient();

async function main(): Promise<void> {
  const pets = [
    {
      species: Species.salamander,
      displayName: "蠑螈",
      imageUrl: "/pets/salamander-placeholder.png",
    },
    {
      species: Species.frog,
      displayName: "青蛙",
      imageUrl: "/pets/frog-placeholder.png",
    },
    {
      species: Species.frilled_lizard,
      displayName: "傘蜥蜴",
      imageUrl: "/pets/frilled-lizard-placeholder.png",
    },
  ];

  for (const pet of pets) {
    await prisma.pet.upsert({
      where: { species: pet.species },
      update: {
        displayName: pet.displayName,
        imageUrl: pet.imageUrl,
      },
      create: {
        species: pet.species,
        displayName: pet.displayName,
        imageUrl: pet.imageUrl,
      },
    });
  }
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
