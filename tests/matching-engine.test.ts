import { prisma } from "../src/lib/prisma";
import {
  DEMO_USER_ID,
  recordSwipeService,
  getFeedService,
  getMatchesService,
  resetFeedService,
} from "../src/services/discover.service";

async function runMatchingEngineTests() {
  console.log("\n🧪 ========================================================");
  console.log("   COY DISCOVER: AUTOMATED MATCHING ENGINE TEST SUITE");
  console.log("========================================================\n");

  let passedTests = 0;
  let totalTests = 0;

  function assert(condition: boolean, message: string) {
    totalTests++;
    if (!condition) {
      console.error(`❌ FAILED: ${message}`);
      throw new Error(`Assertion failed: ${message}`);
    }
    console.log(`✅ PASSED: ${message}`);
    passedTests++;
  }

  try {
    // PRE-TEST: Clean database state for demo user
    await resetFeedService(DEMO_USER_ID);

    // Profile Definitions from Seeded Data:
    // Profile A (user_2): has pre-liked demo user (Swipe direction: "LIKE")
    // Profile B (user_3): has NOT liked demo user (no incoming swipe)
    // Profile C (user_4): has pre-liked demo user (Swipe direction: "LIKE")

    // Verify incoming likes exist for user_2 and user_4
    const user2Like = await prisma.swipe.findUnique({
      where: {
        swiperId_targetId: {
          swiperId: "user_2",
          targetId: DEMO_USER_ID,
        },
      },
    });
    assert(
      user2Like !== null && user2Like.direction === "LIKE",
      "Seed verification: user_2 has an incoming LIKE to demo user"
    );

    const user3Like = await prisma.swipe.findUnique({
      where: {
        swiperId_targetId: {
          swiperId: "user_3",
          targetId: DEMO_USER_ID,
        },
      },
    });
    assert(
      user3Like === null,
      "Seed verification: user_3 has NOT liked demo user"
    );

    const user4Like = await prisma.swipe.findUnique({
      where: {
        swiperId_targetId: {
          swiperId: "user_4",
          targetId: DEMO_USER_ID,
        },
      },
    });
    assert(
      user4Like !== null && user4Like.direction === "LIKE",
      "Seed verification: user_4 has an incoming LIKE to demo user"
    );

    console.log("\n--------------------------------------------------------");
    console.log("📌 SCENARIO 1: Demo user LIKES Profile A (Mutual Like)");
    console.log("--------------------------------------------------------");
    const initialMatchCount = await prisma.match.count();

    const scenario1Result = await recordSwipeService(
      DEMO_USER_ID,
      "profile_2", // user_2 (Aarav Mehta)
      "LIKE"
    );

    assert(
      scenario1Result.success === true,
      "Scenario 1: Swipe request succeeded with 200"
    );
    assert(
      scenario1Result.data?.isMatch === true,
      "Scenario 1: Expected isMatch === true"
    );
    assert(
      scenario1Result.data?.matchProfile !== null &&
        scenario1Result.data?.matchProfile.name === "Aarav Mehta",
      "Scenario 1: Expected matched profile details returned for Aarav Mehta"
    );

    const matchCountAfterS1 = await prisma.match.count();
    assert(
      matchCountAfterS1 === initialMatchCount + 1,
      "Scenario 1: Match record successfully persisted in database"
    );

    console.log("\n--------------------------------------------------------");
    console.log("📌 SCENARIO 2: Demo user LIKES Profile B (One-way Like)");
    console.log("--------------------------------------------------------");
    const scenario2Result = await recordSwipeService(
      DEMO_USER_ID,
      "profile_3", // user_3 (Tara D'Souza)
      "LIKE"
    );

    assert(
      scenario2Result.success === true,
      "Scenario 2: Swipe request succeeded with 200"
    );
    assert(
      scenario2Result.data?.isMatch === false,
      "Scenario 2: Expected isMatch === false (no mutual like)"
    );
    assert(
      scenario2Result.data?.matchProfile === null,
      "Scenario 2: No matched profile returned when there is no mutual match"
    );

    const matchCountAfterS2 = await prisma.match.count();
    assert(
      matchCountAfterS2 === matchCountAfterS1,
      "Scenario 2: Database match count remains unchanged"
    );

    console.log("\n--------------------------------------------------------");
    console.log("📌 SCENARIO 3: Demo user PASSES Profile C (Pass on Liker)");
    console.log("--------------------------------------------------------");
    const scenario3Result = await recordSwipeService(
      DEMO_USER_ID,
      "profile_4", // user_4 (Kabir Roy - who liked demo user)
      "PASS"
    );

    assert(
      scenario3Result.success === true,
      "Scenario 3: Swipe request succeeded with 200"
    );
    assert(
      scenario3Result.data?.isMatch === false,
      "Scenario 3: PASS action must NEVER create a match even if other user liked"
    );
    assert(
      scenario3Result.data?.matchProfile === null,
      "Scenario 3: matchProfile is null on PASS"
    );

    const matchCountAfterS3 = await prisma.match.count();
    assert(
      matchCountAfterS3 === matchCountAfterS1,
      "Scenario 3: Database match count remains unchanged after PASS"
    );

    console.log("\n--------------------------------------------------------");
    console.log("📌 SCENARIO 4: Duplicate Swipe Attempt on Already Swiped Profile");
    console.log("--------------------------------------------------------");
    const totalSwipesBeforeDup = await prisma.swipe.count();
    const totalMatchesBeforeDup = await prisma.match.count();

    const scenario4Result = await recordSwipeService(
      DEMO_USER_ID,
      "profile_2", // already swiped in Scenario 1
      "LIKE"
    );

    assert(
      scenario4Result.success === false,
      "Scenario 4: Duplicate swipe request rejected"
    );
    assert(
      scenario4Result.status === 409,
      "Scenario 4: Returned HTTP 409 Conflict status"
    );
    assert(
      scenario4Result.error === "This profile has already been swiped on.",
      "Scenario 4: Error message indicates duplicate swipe prevented"
    );

    const totalSwipesAfterDup = await prisma.swipe.count();
    const totalMatchesAfterDup = await prisma.match.count();
    assert(
      totalSwipesAfterDup === totalSwipesBeforeDup,
      "Scenario 4: Zero duplicate swipe rows inserted"
    );
    assert(
      totalMatchesAfterDup === totalMatchesBeforeDup,
      "Scenario 4: Zero duplicate match rows created"
    );

    console.log("\n--------------------------------------------------------");
    console.log("📌 PRIVACY & SECRECY VERIFICATION");
    console.log("--------------------------------------------------------");
    // Verify GET /feed never leaks incoming likes
    const feedResult = await getFeedService(DEMO_USER_ID);
    assert(
      feedResult.success === true,
      "Privacy Check: getFeedService succeeds"
    );
    const feed = feedResult.data || [];
    assert(
      feed.every((p) => {
        const obj = p as unknown as Record<string, unknown>;
        return !("isPreSeededLike" in obj) && !("direction" in obj) && !("hasLiked" in obj);
      }),
      "Privacy Check: Feed response strictly excludes all like indicators"
    );

    // Verify GET /matches returns only mutual matches
    const matchesResult = await getMatchesService(DEMO_USER_ID);
    assert(
      matchesResult.success === true,
      "Matches Check: getMatchesService succeeds"
    );
    const matches = matchesResult.data || [];
    assert(
      matches.length === 1,
      "Matches Check: Exactly 1 mutual match exists (Aarav Mehta)"
    );
    assert(
      matches[0].profile.name === "Aarav Mehta",
      "Matches Check: Mutual match profile is Aarav Mehta"
    );
    assert(
      matches.every((m) => m.profile.userId !== "user_4"),
      "Privacy Check: user_4 (passed by demo user) does NOT appear in matches"
    );

    // CLEANUP: Reset feed state back to clean demo state
    await resetFeedService(DEMO_USER_ID);

    console.log("\n========================================================");
    console.log(`🎉 ALL ${passedTests}/${totalTests} TESTS PASSED SUCCESSFULLY!`);
    console.log("========================================================\n");
  } catch (error) {
    console.error("Test execution failed:", error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

runMatchingEngineTests();
