import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST() {
  try {
    const DEMO_USER_ID = "user_demo";

    // Clear all swipes made by demo user
    await prisma.swipe.deleteMany({
      where: { swiperId: DEMO_USER_ID },
    });

    // Clear all matches involving demo user
    await prisma.match.deleteMany({
      where: {
        OR: [{ user1Id: DEMO_USER_ID }, { user2Id: DEMO_USER_ID }],
      },
    });

    return NextResponse.json({
      success: true,
      message: "Discover feed and demo user swipes have been reset successfully.",
    });
  } catch (error) {
    console.error("Error in POST /api/seed/reset:", error);
    return NextResponse.json(
      { success: false, error: "Failed to reset feed" },
      { status: 500 }
    );
  }
}
