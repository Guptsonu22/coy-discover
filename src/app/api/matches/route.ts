import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const DEMO_USER_ID = "user_demo";

    const matches = await prisma.match.findMany({
      where: {
        OR: [
          { user1Id: DEMO_USER_ID },
          { user2Id: DEMO_USER_ID },
        ],
      },
      include: {
        user1: { include: { profile: true } },
        user2: { include: { profile: true } },
      },
      orderBy: { createdAt: "desc" },
    });

    const formattedMatches = matches.map((m) => {
      const otherUser = m.user1Id === DEMO_USER_ID ? m.user2 : m.user1;
      const profile = otherUser.profile;

      let parsedInterests: string[] = [];
      if (profile?.interests) {
        try {
          parsedInterests = JSON.parse(profile.interests);
        } catch {
          parsedInterests = [];
        }
      }

      return {
        matchId: m.id,
        matchedAt: m.createdAt,
        profile: profile
          ? {
              id: profile.id,
              userId: profile.userId,
              name: profile.name,
              age: profile.age,
              photo: profile.photo,
              bio: profile.bio,
              city: profile.city,
              college: profile.college,
              location: profile.college
                ? `${profile.college}, ${profile.city}`
                : profile.city,
              interests: parsedInterests,
            }
          : null,
      };
    });

    return NextResponse.json({
      success: true,
      data: formattedMatches,
      count: formattedMatches.length,
    });
  } catch (error) {
    console.error("Error in GET /api/matches:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch matches" },
      { status: 500 }
    );
  }
}
