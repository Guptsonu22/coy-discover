import { NextRequest, NextResponse } from "next/server";
import { swipeRequestSchema } from "@/validations/swipe";
import { recordSwipeService } from "@/services/discover.service";

/**
 * POST /swipe
 * Request body: { "profileId": "profile_001", "action": "LIKE" }
 * Allowed actions: "LIKE" | "PASS"
 * Validates with Zod, rejects self-swipe, rejects duplicate swipe, evaluates mutual match
 */
export async function POST(req: NextRequest) {
  try {
    const rawBody = await req.json().catch(() => null);

    if (!rawBody) {
      return NextResponse.json(
        { error: "Request body must be valid JSON" },
        { status: 400 }
      );
    }

    const validation = swipeRequestSchema.safeParse(rawBody);

    if (!validation.success) {
      const firstError =
        validation.error.issues[0]?.message || "Invalid swipe request data";
      return NextResponse.json({ error: firstError }, { status: 400 });
    }

    const { profileId, action } = validation.data;

    const result = await recordSwipeService(undefined, profileId, action);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error },
        { status: result.status }
      );
    }

    return NextResponse.json(result.data, { status: 200 });
  } catch (error) {
    console.error("Unhandled error in POST /swipe:", error);
    return NextResponse.json(
      { error: "Internal server error while processing swipe" },
      { status: 500 }
    );
  }
}
