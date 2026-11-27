import { NextResponse } from "next/server";
import { resetFeedService } from "@/services/discover.service";

/**
 * POST /reset
 * Demo utility to reset demo user swipes and matches back to initial state
 */
export async function POST() {
  const result = await resetFeedService();

  if (!result.success) {
    return NextResponse.json(
      { error: result.error },
      { status: result.status }
    );
  }

  return NextResponse.json(result.data, { status: 200 });
}
