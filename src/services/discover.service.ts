import { prisma } from "@/lib/prisma";
import { Profile as PrismaProfile, Prisma } from "@prisma/client";
import { Profile } from "@/types/profile";

export const DEMO_USER_ID = "user_demo";

export interface ServiceResult<T> {
  success: boolean;
  status: number;
  data?: T;
  error?: string;
}

export function formatProfile(p: PrismaProfile): Profile {
  let parsedInterests: string[] = [];
  try {
    parsedInterests = JSON.parse(p.interests);
  } catch {
    parsedInterests = [];
  }

  const location = p.college ? `${p.college}, ${p.city}` : p.city;

  // Strict whitelist of public fields only.
  // Never expose user email, passwords, raw timestamps, or internal flags.
  return {
    id: p.id,
    userId: p.userId,
    name: p.name,
    age: p.age,
    photo: p.photo,
    bio: p.bio,
    city: p.city,
    college: p.college || null,
    location,
    interests: parsedInterests,
  };
}

/**
 * Service to fetch unswiped candidate profiles for a user
 * - Excludes the demo user
 * - Excludes profiles already liked or passed
 * - Never exposes incoming LIKE records
 * - Returns profile information only
 */
export async function getFeedService(
  swiperId: string = DEMO_USER_ID
): Promise<ServiceResult<Profile[]>> {
  try {
    // 1. Fetch all target IDs the user has already swiped on
    const existingSwipes = await prisma.swipe.findMany({
      where: { swiperId },
      select: { targetId: true },
    });

    const excludedUserIds = [swiperId, ...existingSwipes.map((s) => s.targetId)];

    // 2. Fetch candidate profiles excluding already swiped IDs and demo user
    const candidates = await prisma.profile.findMany({
      where: {
        userId: {
          notIn: excludedUserIds,
        },
      },
      orderBy: { createdAt: "asc" },
    });

    // 3. Format and sanitize payload (strictly whitelists public attributes)
    const formattedProfiles = candidates.map(formatProfile);

    return {
      success: true,
      status: 200,
      data: formattedProfiles,
    };
  } catch (error) {
    console.error("Error in getFeedService:", error);
    return {
      success: false,
      status: 500,
      error: "Failed to retrieve discovery feed from database",
    };
  }
}

/**
 * Service to record a swipe and evaluate mutual match
 * Core Rule: A match occurs ONLY when both users have independently liked each other.
 * 
 * Scenarios handled:
 * - Scenario 1: Demo user LIKES Profile A who has liked demo user -> MATCH.
 * - Scenario 2: Demo user LIKES Profile B who has NOT liked demo user -> NO MATCH.
 * - Scenario 3: Demo user PASSES Profile C who has liked demo user -> NO MATCH.
 * - Scenario 4: Duplicate swipe attempt on already swiped profile -> REJECT with 409 Conflict.
 * 
 * Security & Privacy:
 * - Atomic Prisma transaction with P2002 race-condition mapping
 * - Canonical pair ordering [u1, u2] with unique constraint
 * - Complete secrecy: Incoming likes are never leaked
 * - Rejection of self-swiping
 */
export async function recordSwipeService(
  swiperId: string = DEMO_USER_ID,
  profileId: string,
  action: "LIKE" | "PASS"
): Promise<
  ServiceResult<{
    isMatch: boolean;
    matchProfile: Profile | null;
  }>
> {
  try {
    // 1. Early rejection of self-swiping if profileId matches swiperId
    if (profileId === swiperId) {
      return {
        success: false,
        status: 400,
        error: "Self-swiping is not permitted.",
      };
    }

    // 2. Validate target profile existence
    const targetProfile = await prisma.profile.findFirst({
      where: {
        OR: [{ id: profileId }, { userId: profileId }],
      },
    });

    if (!targetProfile) {
      return {
        success: false,
        status: 404,
        error: `Profile with ID '${profileId}' not found.`,
      };
    }

    const targetUserId = targetProfile.userId;

    // 3. Reject self-swiping by target profile's underlying userId
    if (targetUserId === swiperId) {
      return {
        success: false,
        status: 400,
        error: "Self-swiping is not permitted.",
      };
    }

    // 4. Check for existing duplicate swipe (Scenario 4 check)
    const existingSwipe = await prisma.swipe.findUnique({
      where: {
        swiperId_targetId: {
          swiperId,
          targetId: targetUserId,
        },
      },
    });

    if (existingSwipe) {
      return {
        success: false,
        status: 409,
        error: "This profile has already been swiped on.",
      };
    }

    // 5. Atomic transaction to record swipe and evaluate mutual match
    return await prisma.$transaction(async (tx) => {
      // Persist the swipe record
      await tx.swipe.create({
        data: {
          id: `swipe_${swiperId}_${targetUserId}_${Date.now()}`,
          swiperId,
          targetId: targetUserId,
          direction: action,
        },
      });

      let isMatch = false;
      let matchProfile: Profile | null = null;

      // Core Rule: PASS must NEVER create a match under any circumstance
      if (action === "LIKE") {
        // Check if the target user has independently liked the swiper
        const incomingLike = await tx.swipe.findUnique({
          where: {
            swiperId_targetId: {
              swiperId: targetUserId,
              targetId: swiperId,
            },
          },
        });

        // Scenario 1: Both users have liked each other -> MUTUAL MATCH
        // Scenario 2: Target has not liked swiper -> NO MATCH
        if (incomingLike && incomingLike.direction === "LIKE") {
          isMatch = true;

          // Canonical pair ordering ensures [u1, u2] is deterministic regardless of initiator
          const [u1, u2] =
            swiperId < targetUserId
              ? [swiperId, targetUserId]
              : [targetUserId, swiperId];

          await tx.match.upsert({
            where: {
              user1Id_user2Id: {
                user1Id: u1,
                user2Id: u2,
              },
            },
            update: {},
            create: {
              id: `match_${u1}_${u2}`,
              user1Id: u1,
              user2Id: u2,
            },
          });

          matchProfile = formatProfile(targetProfile);
        }
      }

      return {
        success: true,
        status: 200,
        data: {
          isMatch,
          matchProfile,
        },
      };
    });
  } catch (error) {
    // Map database race condition (unique constraint violation P2002) to 409 Conflict
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return {
        success: false,
        status: 409,
        error: "This profile has already been swiped on.",
      };
    }

    console.error("Error in recordSwipeService:", error);
    return {
      success: false,
      status: 500,
      error: "Failed to persist swipe record in database",
    };
  }
}

/**
 * Service to fetch mutual matches for a user
 * - Returns all mutual matches
 * - Returns matched profile details
 * - Never returns non-mutual incoming likes
 */
export async function getMatchesService(
  userId: string = DEMO_USER_ID
): Promise<
  ServiceResult<
    Array<{
      matchId: string;
      matchedAt: Date;
      profile: Profile;
    }>
  >
> {
  try {
    const rawMatches = await prisma.match.findMany({
      where: {
        OR: [{ user1Id: userId }, { user2Id: userId }],
      },
      include: {
        user1: { include: { profile: true } },
        user2: { include: { profile: true } },
      },
      orderBy: { createdAt: "desc" },
    });

    const matchesList = rawMatches
      .map((m) => {
        const otherUser = m.user1Id === userId ? m.user2 : m.user1;
        if (!otherUser || !otherUser.profile) return null;

        return {
          matchId: m.id,
          matchedAt: m.createdAt,
          profile: formatProfile(otherUser.profile),
        };
      })
      .filter((item): item is NonNullable<typeof item> => item !== null);

    return {
      success: true,
      status: 200,
      data: matchesList,
    };
  } catch (error) {
    console.error("Error in getMatchesService:", error);
    return {
      success: false,
      status: 500,
      error: "Failed to retrieve mutual matches from database",
    };
  }
}

/**
 * Reset service to clear demo user swipes and matches for testing
 */
export async function resetFeedService(
  swiperId: string = DEMO_USER_ID
): Promise<ServiceResult<{ message: string }>> {
  try {
    await prisma.$transaction([
      prisma.swipe.deleteMany({
        where: { swiperId },
      }),
      prisma.match.deleteMany({
        where: {
          OR: [{ user1Id: swiperId }, { user2Id: swiperId }],
        },
      }),
    ]);

    return {
      success: true,
      status: 200,
      data: {
        message: "Demo user swipes and matches have been reset successfully.",
      },
    };
  } catch (error) {
    console.error("Error in resetFeedService:", error);
    return {
      success: false,
      status: 500,
      error: "Failed to reset demo feed in database",
    };
  }
}
