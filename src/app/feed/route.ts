import { NextResponse } from "next/server";
import { getFeedService } from "@/services/discover.service";

export const dynamic = "force-dynamic";

/**
 * GET /feed
 * Returns unswiped candidate profiles for the demo user
 * Excludes demo user and profiles already liked or passed
 * Never exposes incoming LIKE records
 */
export async function GET() {
  const result = await getFeedService();

  if (!result.success) {
    return NextResponse.json(
      { error: result.error || "Failed to retrieve feed" },
      {
        status: result.status,
        headers: {
          "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate",
        },
      }
    );
  }

  return NextResponse.json(result.data, {
    status: 200,
    headers: {
      "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate",
    },
  });
}
