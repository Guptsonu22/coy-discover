import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const swipeSchema = z.object({
  targetUserId: z.string().min(1, "Target user ID is required"),
  direction: z.enum(["LIKE", "PASS"]),
});

export async function POST(req: NextRequest) {
  try {
    const DEMO_USER_ID = "user_demo";

    const body = await req.json();
    const parsed = swipeSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: parsed.error.issues[0]?.message || "Invalid payload" },
        { status: 400 }
      );
    }

    const { targetUserId, direction } = parsed.data;

    // 1. Record the swipe in database (upsert to handle idempotency)
    await prisma.swipe.upsert({
      where: {
        swiperId_targetId: {
          swiperId: DEMO_USER_ID,
          targetId: targetUserId,
        },
      },
      update: {
        direction,
      },
      create: {
        id: `swipe_${DEMO_USER_ID}_${targetUserId}_${Date.now()}`,
        swiperId: DEMO_USER_ID,
        targetId: targetUserId,
        direction,
      },
    });

    let isMatch = false;
    let matchProfile = null;

    // 2. If LIKE, check if targetUser has already liked demo user
    if (direction === "LIKE") {
      const reciprocalSwipe = await prisma.swipe.findUnique({
        where: {
          swiperId_targetId: {
            swiperId: targetUserId,
            targetId: DEMO_USER_ID,
          },
        },
      });

      if (reciprocalSwipe && reciprocalSwipe.direction === "LIKE") {
        isMatch = true;

        // Create match record
        await prisma.match.upsert({
          where: {
            user1Id_user2Id: {
              user1Id: DEMO_USER_ID,
              user2Id: targetUserId,
            },
          },
          update: {},
          create: {
            id: `match_${DEMO_USER_ID}_${targetUserId}`,
            user1Id: DEMO_USER_ID,
            user2Id: targetUserId,
          },
        });

        // Fetch matched profile
        const matched = await prisma.profile.findUnique({
          where: { userId: targetUserId },
        });

        if (matched) {
          let parsedInterests: string[] = [];
          try {
            parsedInterests = JSON.parse(matched.interests);
          } catch {
            parsedInterests = [];
          }

          matchProfile = {
            id: matched.id,
            userId: matched.userId,
            name: matched.name,
            age: matched.age,
            photo: matched.photo,
            bio: matched.bio,
            city: matched.city,
            college: matched.college,
            location: matched.college ? `${matched.college}, ${matched.city}` : matched.city,
            interests: parsedInterests,
          };
        }
      }
    }

    return NextResponse.json({
      success: true,
      isMatch,
      matchProfile,
    });
  } catch (error) {
    console.error("Error in POST /api/swipe:", error);
    return NextResponse.json(
      { success: false, error: "Failed to process swipe" },
      { status: 500 }
    );
  }
}
