import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const DEMO_USER_ID = "user_demo";

    // 1. Get all IDs of profiles the demo user has already swiped on
    const existingSwipes = await prisma.swipe.findMany({
      where: { swiperId: DEMO_USER_ID },
      select: { targetId: true },
    });

    const swipedUserIds = existingSwipes.map((s) => s.targetId);

    // 2. Fetch profiles that the demo user has NOT yet swiped on (and exclude demo user itself)
    const rawProfiles = await prisma.profile.findMany({
      where: {
        userId: {
          notIn: [DEMO_USER_ID, ...swipedUserIds],
        },
      },
      orderBy: { createdAt: "asc" },
    });

    // 3. Format and sanitize payload (ensure secret incoming likes are completely excluded)
    const profiles = rawProfiles.map((p) => {
      let parsedInterests: string[] = [];
      try {
        parsedInterests = JSON.parse(p.interests);
      } catch {
        parsedInterests = [];
      }

      const location = p.college ? `${p.college}, ${p.city}` : p.city;

      return {
        id: p.id,
        userId: p.userId,
        name: p.name,
        age: p.age,
        photo: p.photo,
        bio: p.bio,
        city: p.city,
        college: p.college,
        location,
        interests: parsedInterests,
      };
    });

    return NextResponse.json({
      success: true,
      data: profiles,
      count: profiles.length,
    });
  } catch (error) {
    console.error("Error in GET /api/feed:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch discovery feed" },
      { status: 500 }
    );
  }
}
