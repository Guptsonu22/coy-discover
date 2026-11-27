import { PrismaClient } from "@prisma/client";
import { DEMO_USER, MOCK_PROFILES } from "../src/lib/mock-profiles";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Starting Coy Discover database seeding...");

  // 1. Seed Demo User
  console.log(`👤 Seeding Demo User (${DEMO_USER.id})...`);
  const demoUser = await prisma.user.upsert({
    where: { id: DEMO_USER.id },
    update: {
      name: DEMO_USER.name,
      email: DEMO_USER.email,
    },
    create: {
      id: DEMO_USER.id,
      name: DEMO_USER.name,
      email: DEMO_USER.email,
    },
  });

  await prisma.profile.upsert({
    where: { id: DEMO_USER.profile.id },
    update: {
      name: DEMO_USER.profile.name,
      age: DEMO_USER.profile.age,
      photo: DEMO_USER.profile.photo,
      bio: DEMO_USER.profile.bio,
      city: DEMO_USER.profile.city,
      college: DEMO_USER.profile.college,
      interests: JSON.stringify(DEMO_USER.profile.interests),
    },
    create: {
      id: DEMO_USER.profile.id,
      userId: demoUser.id,
      name: DEMO_USER.profile.name,
      age: DEMO_USER.profile.age,
      photo: DEMO_USER.profile.photo,
      bio: DEMO_USER.profile.bio,
      city: DEMO_USER.profile.city,
      college: DEMO_USER.profile.college,
      interests: JSON.stringify(DEMO_USER.profile.interests),
    },
  });

  // 2. Seed Mock Profiles
  console.log(`👥 Seeding ${MOCK_PROFILES.length} unique mock profiles...`);
  let incomingLikesCount = 0;

  for (const mock of MOCK_PROFILES) {
    // Upsert User
    const user = await prisma.user.upsert({
      where: { id: mock.userId },
      update: {
        name: mock.name,
      },
      create: {
        id: mock.userId,
        name: mock.name,
      },
    });

    // Upsert Profile
    await prisma.profile.upsert({
      where: { id: mock.id },
      update: {
        name: mock.name,
        age: mock.age,
        photo: mock.photo,
        bio: mock.bio,
        city: mock.city,
        college: mock.college || null,
        interests: JSON.stringify(mock.interests),
      },
      create: {
        id: mock.id,
        userId: user.id,
        name: mock.name,
        age: mock.age,
        photo: mock.photo,
        bio: mock.bio,
        city: mock.city,
        college: mock.college || null,
        interests: JSON.stringify(mock.interests),
      },
    });

    // 3. Seed Incoming Likes (Mock profile -> Demo user)
    if (mock.hasPreLikedDemoUser) {
      incomingLikesCount++;
      const swipeId = `swipe_${mock.userId}_${DEMO_USER.id}`;
      await prisma.swipe.upsert({
        where: {
          swiperId_targetId: {
            swiperId: mock.userId,
            targetId: DEMO_USER.id,
          },
        },
        update: {
          direction: "LIKE",
        },
        create: {
          id: swipeId,
          swiperId: mock.userId,
          targetId: DEMO_USER.id,
          direction: "LIKE",
        },
      });
    }
  }

  console.log(`\n========================================`);
  console.log(`✨ Seeding completed successfully!`);
  console.log(`   - Demo User: 1 (${DEMO_USER.name}, ID: ${DEMO_USER.id})`);
  console.log(`   - Mock Profiles Seeded: ${MOCK_PROFILES.length}`);
  console.log(`   - Incoming Likes to Demo User: ${incomingLikesCount}`);
  console.log(`========================================\n`);
}

main()
  .catch((e) => {
    console.error("❌ Seeding failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
