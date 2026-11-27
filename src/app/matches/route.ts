import { NextResponse } from "next/server";
import { getMatchesService } from "@/services/discover.service";

export const dynamic = "force-dynamic";

/**
 * GET /matches
 * Returns all mutual matches with matched profile details
 * Never returns non-mutual incoming likes
 */
export async function GET() {
  const result = await getMatchesService();

  if (!result.success) {
    return NextResponse.json(
      { error: result.error || "Failed to retrieve matches" },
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
