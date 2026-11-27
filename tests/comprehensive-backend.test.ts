import { prisma } from "../src/lib/prisma";
import {
  DEMO_USER_ID,
  recordSwipeService,
  getFeedService,
  getMatchesService,
  resetFeedService,
} from "../src/services/discover.service";
import { swipeRequestSchema } from "../src/validations/swipe";

async function runComprehensiveBackendTests() {
  console.log("\n🧪 ========================================================");
  console.log("   COY DISCOVER: COMPREHENSIVE BACKEND TEST SUITE");
  console.log("========================================================\n");

  let totalTests = 0;
  let passedTests = 0;

  function assert(condition: boolean, title: string, details?: string) {
    totalTests++;
    if (!condition) {
      console.error(`❌ FAILED [Test ${totalTests}]: ${title}`);
      if (details) console.error(`   Details: ${details}`);
      throw new Error(`Assertion failed: ${title}`);
    }
    console.log(`✅ PASSED [Test ${totalTests}]: ${title}`);
    passedTests++;
  }

  try {
    // Reset database to pristine demo state
    await resetFeedService(DEMO_USER_ID);

    // =========================================================================
    // TEST 1: PROFILE DATA
    // - At least 30 profiles exist.
    // - All profiles have required fields.
    // - Incoming likes are seeded.
    // =========================================================================
    console.log("\n--- [TEST 1] PROFILE DATA VERIFICATION ---");
    const allProfiles = await prisma.profile.findMany();
    // Exclude demo user's profile to count mock candidates
    const mockProfiles = allProfiles.filter((p) => p.userId !== DEMO_USER_ID);

    assert(
      mockProfiles.length >= 30,
      `At least 30 profiles exist (found ${mockProfiles.length} mock profiles)`
    );

    // Verify required fields on every single profile
    let allValid = true;
    for (const p of mockProfiles) {
      if (!p.id || typeof p.id !== "string") allValid = false;
      if (!p.name || typeof p.name !== "string") allValid = false;
      if (typeof p.age !== "number" || p.age < 18 || p.age > 100) allValid = false;
      if (!p.photo || !p.photo.startsWith("http")) allValid = false;
      if (!p.bio || p.bio.trim().length === 0) allValid = false;
      if (!p.city || p.city.trim().length === 0) allValid = false;

      let parsedInterests: unknown;
      try {
        parsedInterests = JSON.parse(p.interests);
      } catch {
        parsedInterests = null;
      }
      if (!Array.isArray(parsedInterests) || parsedInterests.length === 0) {
        allValid = false;
      }
    }
    assert(allValid, "All mock profiles contain all required fields (id, name, age, photo, bio, city, interests)");

    // Verify incoming likes are seeded towards the demo user
    const incomingLikes = await prisma.swipe.findMany({
      where: {
        targetId: DEMO_USER_ID,
        direction: "LIKE",
      },
    });
    assert(
      incomingLikes.length >= 8,
      `Incoming likes are seeded (found ${incomingLikes.length} incoming likes, required >= 8)`
    );

    // =========================================================================
    // TEST 2: FEED
    // - Unswiped profiles appear.
    // - Already-swiped profiles never appear.
    // - Incoming likes remain hidden.
    // =========================================================================
    console.log("\n--- [TEST 2] FEED VERIFICATION ---");
    const feedRes1 = await getFeedService(DEMO_USER_ID);
    assert(feedRes1.success === true, "GET /feed succeeds");
    const initialFeed = feedRes1.data || [];
    assert(initialFeed.length > 0, "Unswiped candidate profiles appear in feed");
    assert(
      initialFeed.every((p) => p.userId !== DEMO_USER_ID),
      "Demo user never appears in discovery feed"
    );

    // Swipe on the first profile (LIKE)
    const firstCandidate = initialFeed[0];
    await recordSwipeService(DEMO_USER_ID, firstCandidate.id, "LIKE");

    // Swipe on the second profile (PASS)
    const secondCandidate = initialFeed[1];
    await recordSwipeService(DEMO_USER_ID, secondCandidate.id, "PASS");

    // Fetch feed again
    const feedRes2 = await getFeedService(DEMO_USER_ID);
    const updatedFeed = feedRes2.data || [];

    assert(
      !updatedFeed.some((p) => p.id === firstCandidate.id),
      "Already-swiped (LIKED) profile never appears again"
    );
    assert(
      !updatedFeed.some((p) => p.id === secondCandidate.id),
      "Already-swiped (PASSED) profile never appears again"
    );
    assert(
      updatedFeed.length === initialFeed.length - 2,
      `Feed length decremented exactly by 2 (from ${initialFeed.length} to ${updatedFeed.length})`
    );

    // Verify incoming likes remain strictly hidden
    const hasLikeLeaked = updatedFeed.some((p) => {
      const obj = p as unknown as Record<string, unknown>;
      return (
        "direction" in obj ||
        "hasLiked" in obj ||
        "isMatch" in obj ||
        "hasPreLikedDemoUser" in obj
      );
    });
    assert(!hasLikeLeaked, "Incoming likes remain 100% hidden in feed responses");

    // =========================================================================
    // TEST 3: SWIPES
    // - LIKE works.
    // - PASS works.
    // - Duplicate swipe is rejected.
    // - Invalid action is rejected.
    // - Swipes persist after reload.
    // =========================================================================
    console.log("\n--- [TEST 3] SWIPES VERIFICATION ---");
    // LIKE works
    const likeTarget = updatedFeed[0];
    const likeResult = await recordSwipeService(DEMO_USER_ID, likeTarget.id, "LIKE");
    assert(likeResult.success === true && likeResult.status === 200, "LIKE swipe succeeds with status 200");

    const likeDbRecord = await prisma.swipe.findUnique({
      where: {
        swiperId_targetId: {
          swiperId: DEMO_USER_ID,
          targetId: likeTarget.userId,
        },
      },
    });
    assert(likeDbRecord?.direction === "LIKE", "LIKE swipe persisted with direction 'LIKE' in SQLite");

    // PASS works
    const passTarget = updatedFeed[1];
    const passResult = await recordSwipeService(DEMO_USER_ID, passTarget.id, "PASS");
    assert(passResult.success === true && passResult.status === 200, "PASS swipe succeeds with status 200");

    const passDbRecord = await prisma.swipe.findUnique({
      where: {
        swiperId_targetId: {
          swiperId: DEMO_USER_ID,
          targetId: passTarget.userId,
        },
      },
    });
    assert(passDbRecord?.direction === "PASS", "PASS swipe persisted with direction 'PASS' in SQLite");

    // Duplicate swipe is rejected
    const dupResult = await recordSwipeService(DEMO_USER_ID, likeTarget.id, "LIKE");
    assert(dupResult.success === false, "Duplicate swipe is rejected");
    assert(dupResult.status === 409, "Duplicate swipe returns HTTP 409 Conflict");
    assert(dupResult.error === "This profile has already been swiped on.", "Duplicate swipe error message confirmed");

    // Invalid action is rejected
    const invalidAction1 = swipeRequestSchema.safeParse({
      profileId: "profile_1",
      action: "SUPERLIKE",
    });
    assert(!invalidAction1.success, "Invalid action 'SUPERLIKE' rejected by Zod schema");

    const invalidAction2 = swipeRequestSchema.safeParse({
      profileId: "profile_1",
      action: "dislike",
    });
    assert(!invalidAction2.success, "Invalid action 'dislike' rejected by Zod schema");

    // Swipes persist after simulated reload / client reconnection
    await prisma.$disconnect();
    const freshSwipeRecord = await prisma.swipe.findUnique({
      where: {
        swiperId_targetId: {
          swiperId: DEMO_USER_ID,
          targetId: likeTarget.userId,
        },
      },
    });
    assert(freshSwipeRecord !== null, "Swipe record persists in SQLite after database reconnection");
    assert(freshSwipeRecord?.direction === "LIKE", "Persisted swipe direction remains intact after reload");

    // =========================================================================
    // TEST 4: MATCHING
    // - Mutual LIKE creates a match.
    // - One-sided LIKE does not.
    // - PASS does not.
    // - Duplicate match is prevented.
    // =========================================================================
    console.log("\n--- [TEST 4] MATCHING VERIFICATION ---");
    // Clean state for matching tests
    await resetFeedService(DEMO_USER_ID);

    // 1. One-sided LIKE does not create a match (user_3 has NOT liked demo user)
    const oneSidedResult = await recordSwipeService(DEMO_USER_ID, "profile_3", "LIKE");
    assert(oneSidedResult.success === true, "One-sided LIKE executed successfully");
    assert(oneSidedResult.data?.isMatch === false, "One-sided LIKE does NOT create a match");
    assert(oneSidedResult.data?.matchProfile === null, "matchProfile is null on one-sided LIKE");

    // 2. PASS does not create a match (user_4 HAS liked demo user, but demo user passes)
    const passOnLiker = await recordSwipeService(DEMO_USER_ID, "profile_4", "PASS");
    assert(passOnLiker.success === true, "PASS on admirer executed successfully");
    assert(passOnLiker.data?.isMatch === false, "PASS does NOT create a match even if other user liked");
    assert(passOnLiker.data?.matchProfile === null, "matchProfile is null on PASS");

    // 3. Mutual LIKE creates a match (user_2 HAS liked demo user, and demo user likes back)
    const mutualResult = await recordSwipeService(DEMO_USER_ID, "profile_2", "LIKE");
    assert(mutualResult.success === true, "Mutual LIKE executed successfully");
    assert(mutualResult.data?.isMatch === true, "Mutual LIKE creates a match (isMatch: true)");
    assert(mutualResult.data?.matchProfile !== null, "Matched profile details returned on mutual match");
    assert(mutualResult.data?.matchProfile?.name === "Aarav Mehta", "Matched profile is Aarav Mehta");

    // 4. Duplicate match is prevented
    const matchesCountForUser2 = await prisma.match.count({
      where: {
        OR: [
          { user1Id: DEMO_USER_ID, user2Id: "user_2" },
          { user1Id: "user_2", user2Id: DEMO_USER_ID },
        ],
      },
    });
    assert(matchesCountForUser2 === 1, "Exactly 1 match record exists in database (duplicate match prevented)");

    // =========================================================================
    // TEST 5: MATCHES
    // - Only mutual matches appear.
    // - Matches persist after reload.
    // =========================================================================
    console.log("\n--- [TEST 5] MATCHES VERIFICATION ---");
    const matchesResult = await getMatchesService(DEMO_USER_ID);
    assert(matchesResult.success === true, "GET /matches succeeds");
    const matchesList = matchesResult.data || [];

    assert(matchesList.length === 1, "Only mutual matches appear (exactly 1 match found)");
    assert(matchesList[0].profile.name === "Aarav Mehta", "Match profile matches reciprocal liker Aarav Mehta");

    // Confirm user_3 (one-sided like) and user_4 (passed admirer) are NOT in matches
    const containsOneSided = matchesList.some((m) => m.profile.userId === "user_3");
    const containsPassed = matchesList.some((m) => m.profile.userId === "user_4");
    assert(!containsOneSided, "One-sided like user_3 does not appear in matches");
    assert(!containsPassed, "Passed admirer user_4 does not appear in matches");

    // Matches persist after reload / DB reconnection
    await prisma.$disconnect();
    const freshMatchesResult = await getMatchesService(DEMO_USER_ID);
    const reloadedMatches = freshMatchesResult.data || [];
    assert(
      reloadedMatches.length === 1 && reloadedMatches[0].profile.name === "Aarav Mehta",
      "Matches persist in SQLite across simulated page reloads and database reconnections"
    );

    // Clean up test database back to fresh demo state
    await resetFeedService(DEMO_USER_ID);

    console.log("\n========================================================");
    console.log(`🎉 ALL ${passedTests}/${totalTests} COMPREHENSIVE BACKEND TESTS PASSED!`);
    console.log("========================================================\n");
  } catch (err) {
    console.error("Comprehensive Backend Test failed:", err);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

runComprehensiveBackendTests();
