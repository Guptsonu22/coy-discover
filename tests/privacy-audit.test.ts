import fs from "fs";
import path from "path";
import { execSync } from "child_process";
import { prisma } from "../src/lib/prisma";
import {
  DEMO_USER_ID,
  recordSwipeService,
  getFeedService,
  getMatchesService,
  resetFeedService,
  formatProfile,
} from "../src/services/discover.service";
import { swipeRequestSchema } from "../src/validations/swipe";

async function runStrictPrivacyAudit() {
  console.log("\n🔒 ========================================================");
  console.log("   COY DISCOVER: COMPREHENSIVE PRIVACY & SECURITY AUDIT");
  console.log("========================================================\n");

  let totalTests = 0;
  let passedTests = 0;

  function assert(condition: boolean, title: string, details?: string) {
    totalTests++;
    if (!condition) {
      console.error(`❌ FAILED [Check ${totalTests}]: ${title}`);
      if (details) console.error(`   Details: ${details}`);
      throw new Error(`Assertion failed: ${title}`);
    }
    console.log(`✅ PASSED [Check ${totalTests}]: ${title}`);
    passedTests++;
  }

  try {
    // Reset test database state
    await resetFeedService(DEMO_USER_ID);

    // =========================================================================
    // 1. VERIFY: GET /feed DOES NOT EXPOSE INCOMING LIKES
    // =========================================================================
    console.log("\n--- [Audit 1] GET /feed Privacy & Incoming Like Secrecy ---");
    const feedRes = await getFeedService(DEMO_USER_ID);
    assert(feedRes.success === true, "getFeedService succeeds");
    assert(Array.isArray(feedRes.data), "Feed returns array of profiles");
    assert((feedRes.data?.length ?? 0) > 0, "Feed has candidate profiles");

    // Profile_2 (user_2) liked demo user, Profile_1 (user_1) did not
    const profile2InFeed = feedRes.data?.find((p) => p.userId === "user_2");
    const profile1InFeed = feedRes.data?.find((p) => p.userId === "user_1");
    assert(profile2InFeed !== undefined, "Profile_2 (admirer) is present in unswiped feed");
    assert(profile1InFeed !== undefined, "Profile_1 (non-admirer) is present in unswiped feed");

    // Check payload structure: absolutely no difference or like indicators
    const profile2Keys = Object.keys(profile2InFeed || {}).sort();
    const profile1Keys = Object.keys(profile1InFeed || {}).sort();
    assert(
      JSON.stringify(profile2Keys) === JSON.stringify(profile1Keys),
      "Admirer profile and non-admirer profile have identical payload shapes"
    );

    // Verify forbidden fields across ALL profiles in feed
    const forbiddenFields = [
      "hasPreLikedDemoUser",
      "direction",
      "isMatch",
      "swipes",
      "swipesReceived",
      "swipesMade",
      "incomingLike",
      "hasLiked",
      "email",
      "password",
      "createdAt",
      "updatedAt",
    ];

    let leakFound = false;
    for (const p of feedRes.data || []) {
      const keys = Object.keys(p);
      for (const forbidden of forbiddenFields) {
        if (keys.includes(forbidden)) {
          leakFound = true;
          break;
        }
      }
    }
    assert(!leakFound, "All candidate profiles strictly exclude forbidden/private metadata");

    // =========================================================================
    // 2. VERIFY: GET /matches RETURNS MUTUAL MATCHES ONLY
    // =========================================================================
    console.log("\n--- [Audit 2] GET /matches Mutual Reciprocity Verification ---");
    // Initial check: 11 profiles have liked demo user, but demo user has not liked any back
    const initialMatches = await getMatchesService(DEMO_USER_ID);
    assert(initialMatches.success === true, "getMatchesService succeeds on initial state");
    assert(
      (initialMatches.data?.length ?? 0) === 0,
      "Zero matches returned before reciprocation, despite 11 incoming likes"
    );

    // Verify an admirer (user_2) is NOT in matches
    const hasUnreciprocatedAdmirer = initialMatches.data?.some(
      (m) => m.profile.userId === "user_2"
    );
    assert(!hasUnreciprocatedAdmirer, "Unreciprocated admirer user_2 is NOT exposed in matches");

    // Now demo user likes user_2 (Aarav Mehta - pre-seeded admirer)
    const matchSwipe = await recordSwipeService(DEMO_USER_ID, "profile_2", "LIKE");
    assert(matchSwipe.data?.isMatch === true, "Mutual like creates match");

    const matchesAfterOne = await getMatchesService(DEMO_USER_ID);
    assert(
      matchesAfterOne.data?.length === 1,
      "Exactly 1 mutual match exists after reciprocal like"
    );
    assert(
      matchesAfterOne.data?.[0].profile.userId === "user_2",
      "The single match is the mutually liked user_2"
    );

    // Verify user_4 (another pre-seeded admirer who demo user has NOT liked) is NOT in matches
    const containsOtherAdmirer = matchesAfterOne.data?.some(
      (m) => m.profile.userId === "user_4"
    );
    assert(!containsOtherAdmirer, "Other admirers (user_4) remain completely hidden");

    // =========================================================================
    // 3. VERIFY: POST /swipe RETURNS MATCH INFO ONLY WHEN MUTUAL
    // =========================================================================
    console.log("\n--- [Audit 3] POST /swipe Double-Blind Match Information ---");
    // Swipe LIKE on user_3 (Tara D'Souza, has NOT liked demo user)
    const oneWayLike = await recordSwipeService(DEMO_USER_ID, "profile_3", "LIKE");
    assert(oneWayLike.success === true, "One-way LIKE swipe succeeded (200)");
    assert(oneWayLike.data?.isMatch === false, "isMatch is false for one-way like");
    assert(oneWayLike.data?.matchProfile === null, "matchProfile is strictly null for one-way like");

    // Swipe PASS on user_1 (Rhea Sen, has NOT liked demo user)
    const passResult = await recordSwipeService(DEMO_USER_ID, "profile_1", "PASS");
    assert(passResult.success === true, "PASS swipe succeeded (200)");
    assert(passResult.data?.isMatch === false, "isMatch is false on PASS");
    assert(passResult.data?.matchProfile === null, "matchProfile is null on PASS");

    // =========================================================================
    // 4. VERIFY: A PASS NEVER GENERATES A MATCH
    // =========================================================================
    console.log("\n--- [Audit 4] PASS Action Match Immunity ---");
    // user_4 (Kabir Roy) pre-liked demo user. Demo user PASSES user_4.
    const passOnAdmirer = await recordSwipeService(DEMO_USER_ID, "profile_4", "PASS");
    assert(passOnAdmirer.success === true, "PASS on admirer succeeded with 200");
    assert(passOnAdmirer.data?.isMatch === false, "PASS on admirer must NEVER create a match");
    assert(passOnAdmirer.data?.matchProfile === null, "matchProfile is null when passing on an admirer");

    // Query database directly to confirm no match record was created
    const matchWithUser4 = await prisma.match.findFirst({
      where: {
        OR: [
          { user1Id: DEMO_USER_ID, user2Id: "user_4" },
          { user1Id: "user_4", user2Id: DEMO_USER_ID },
        ],
      },
    });
    assert(matchWithUser4 === null, "Database confirms zero match records created for passed admirer");

    // =========================================================================
    // 5. VERIFY: DUPLICATE SWIPES ARE PREVENTED (Sequential + Race Condition)
    // =========================================================================
    console.log("\n--- [Audit 5] Duplicate Swipe Prevention & Race Condition Safety ---");
    // Sequential duplicate check: swiping on profile_2 again
    const dupSequential = await recordSwipeService(DEMO_USER_ID, "profile_2", "LIKE");
    assert(dupSequential.success === false, "Sequential duplicate swipe is rejected");
    assert(dupSequential.status === 409, "Sequential duplicate returns HTTP 409 Conflict");
    assert(
      dupSequential.error === "This profile has already been swiped on.",
      "Sequential duplicate returns descriptive error message"
    );

    // Race condition test: Send two simultaneous swipe requests via Promise.all on unswiped profile_7
    const [raceRes1, raceRes2] = await Promise.all([
      recordSwipeService(DEMO_USER_ID, "profile_7", "LIKE"),
      recordSwipeService(DEMO_USER_ID, "profile_7", "LIKE"),
    ]);

    const oneSucceeded = (raceRes1.success && !raceRes2.success) || (!raceRes1.success && raceRes2.success);
    const failureStatus = raceRes1.success ? raceRes2.status : raceRes1.status;
    assert(oneSucceeded, "Race condition: Exactly one concurrent swipe succeeded");
    assert(failureStatus === 409, "Race condition: Concurrent duplicate returned HTTP 409 Conflict (not 500)");

    // Database check: verify exactly 1 swipe row exists for user_7
    const swipesForUser7 = await prisma.swipe.count({
      where: { swiperId: DEMO_USER_ID, targetId: "user_7" },
    });
    assert(swipesForUser7 === 1, "Database confirms exactly 1 swipe record created despite concurrency");

    // =========================================================================
    // 6. VERIFY: DUPLICATE MATCHES ARE PREVENTED
    // =========================================================================
    console.log("\n--- [Audit 6] Duplicate Match Prevention & Canonical Sorting ---");
    const totalMatchesForUser2 = await prisma.match.count({
      where: {
        OR: [
          { user1Id: DEMO_USER_ID, user2Id: "user_2" },
          { user1Id: "user_2", user2Id: DEMO_USER_ID },
        ],
      },
    });
    assert(totalMatchesForUser2 === 1, "Exactly 1 match record exists between demo user and user_2");

    // Verify canonical ID sorting: user1Id < user2Id
    const storedMatch = await prisma.match.findFirst({
      where: {
        OR: [
          { user1Id: DEMO_USER_ID, user2Id: "user_2" },
          { user1Id: "user_2", user2Id: DEMO_USER_ID },
        ],
      },
    });
    assert(storedMatch !== null, "Stored match exists");
    if (storedMatch) {
      assert(
        storedMatch.user1Id < storedMatch.user2Id,
        `Canonical ordering verified: '${storedMatch.user1Id}' < '${storedMatch.user2Id}'`
      );
    }

    // =========================================================================
    // 7. VERIFY: A USER CANNOT SWIPE ON THEMSELVES
    // =========================================================================
    console.log("\n--- [Audit 7] Self-Swiping Rejection ---");
    // Attempt 1: Swiping by demo user's profile ID
    const selfSwipeByProfile = await recordSwipeService(DEMO_USER_ID, "profile_demo", "LIKE");
    assert(selfSwipeByProfile.success === false, "Self-swipe by profile_demo is rejected");
    assert(selfSwipeByProfile.status === 400, "Self-swipe returns HTTP 400 Bad Request");
    assert(selfSwipeByProfile.error === "Self-swiping is not permitted.", "Self-swipe error message confirmed");

    // Attempt 2: Swiping by demo user's user ID
    const selfSwipeByUserId = await recordSwipeService(DEMO_USER_ID, "user_demo", "LIKE");
    assert(selfSwipeByUserId.success === false, "Self-swipe by user_demo is rejected");
    assert(selfSwipeByUserId.status === 400, "Self-swipe by userId returns HTTP 400 Bad Request");

    // =========================================================================
    // 8. VERIFY: INVALID ACTIONS AND INPUTS ARE REJECTED
    // =========================================================================
    console.log("\n--- [Audit 8] Input Validation & Zod Strictness ---");
    // Invalid action
    const invalidActionParsed = swipeRequestSchema.safeParse({
      profileId: "profile_1",
      action: "SUPERLIKE",
    });
    assert(!invalidActionParsed.success, "Invalid action 'SUPERLIKE' rejected by schema");

    // Empty profileId
    const emptyProfileParsed = swipeRequestSchema.safeParse({
      profileId: "   ",
      action: "LIKE",
    });
    assert(!emptyProfileParsed.success, "Whitespace-only profileId rejected by schema");

    // Body pollution / unexpected properties rejected by .strict()
    const extraFieldParsed = swipeRequestSchema.safeParse({
      profileId: "profile_1",
      action: "LIKE",
      isMatch: true,
      swiperId: "attacker_id",
    });
    assert(!extraFieldParsed.success, "Extra unrecognized payload fields rejected by .strict()");

    // Non-existent profile ID in database
    const nonExistentProfile = await recordSwipeService(DEMO_USER_ID, "profile_non_existent", "LIKE");
    assert(nonExistentProfile.success === false, "Non-existent profile ID rejected");
    assert(nonExistentProfile.status === 404, "Non-existent profile returns HTTP 404 Not Found");

    // =========================================================================
    // 9. VERIFY: PRIVATE DATABASE INFORMATION IS NOT RETURNED
    // =========================================================================
    console.log("\n--- [Audit 9] Database Information Sanitization ---");
    const rawDemoProfile = await prisma.profile.findUnique({
      where: { id: "profile_demo" },
    });
    assert(rawDemoProfile !== null, "Raw profile exists in DB");
    if (rawDemoProfile) {
      const sanitized = formatProfile(rawDemoProfile);
      const sanitizedKeys = Object.keys(sanitized);

      assert(!sanitizedKeys.includes("email"), "Sanitized profile strictly omits user email");
      assert(!sanitizedKeys.includes("createdAt"), "Sanitized profile strictly omits createdAt");
      assert(!sanitizedKeys.includes("updatedAt"), "Sanitized profile strictly omits updatedAt");
      assert(
        Array.isArray(sanitized.interests),
        "Interests JSON string safely converted to native array"
      );
    }

    // Verify matches list contains no user email or secret fields
    const matchesList = (await getMatchesService(DEMO_USER_ID)).data || [];
    assert(matchesList.length > 0, "Matches list has items to verify");
    for (const m of matchesList) {
      const matchItemKeys = Object.keys(m);
      assert(!matchItemKeys.includes("email"), "MatchItem does not contain email");
      const profileKeys = Object.keys(m.profile);
      assert(!profileKeys.includes("email"), "MatchItem.profile does not contain email");
    }

    // =========================================================================
    // 10. VERIFY: ENVIRONMENT SECRETS ARE NOT EXPOSED
    // =========================================================================
    console.log("\n--- [Audit 10] Environment Secrets & Git Hygiene ---");
    const gitignorePath = path.resolve(process.cwd(), ".gitignore");
    const gitignoreContent = fs.readFileSync(gitignorePath, "utf-8");
    assert(gitignoreContent.includes(".env"), ".gitignore explicitly includes .env");
    assert(gitignoreContent.includes("*.db"), ".gitignore explicitly includes *.db");

    // Verify git does not track .env
    const gitTrackedEnv = execSync("git ls-files .env", { encoding: "utf-8" }).trim();
    assert(gitTrackedEnv === "", "Git is NOT tracking the local .env file");

    // Verify no NEXT_PUBLIC_ variables leak secrets
    const envContent = fs.existsSync(".env") ? fs.readFileSync(".env", "utf-8") : "";
    const hasLeakedPublicEnv = envContent.includes("NEXT_PUBLIC_DATABASE") || envContent.includes("NEXT_PUBLIC_SECRET");
    assert(!hasLeakedPublicEnv, "No sensitive variables prefixed with NEXT_PUBLIC_ in .env");

    // Clean up test database state
    await resetFeedService(DEMO_USER_ID);

    console.log("\n========================================================");
    console.log(`🎉 ALL ${passedTests}/${totalTests} PRIVACY AUDIT CHECKS PASSED!`);
    console.log("========================================================\n");
  } catch (error) {
    console.error("Privacy Audit execution failed:", error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

runStrictPrivacyAudit();
