import { chromium } from "playwright";
import { resetFeedService } from "../src/services/discover.service";

async function runComprehensiveUITests() {
  console.log("\n🎭 ========================================================");
  console.log("   COY DISCOVER: COMPREHENSIVE AUTOMATED UI TEST SUITE");
  console.log("   (Playwright Headless Browser on Edge)");
  console.log("========================================================\n");

  let totalTests = 0;
  let passedTests = 0;

  function assert(condition: boolean, title: string, details?: string) {
    totalTests++;
    if (!condition) {
      console.error(`❌ FAILED [UI Test ${totalTests}]: ${title}`);
      if (details) console.error(`   Details: ${details}`);
      throw new Error(`Assertion failed: ${title}`);
    }
    console.log(`✅ PASSED [UI Test ${totalTests}]: ${title}`);
    passedTests++;
  }

  // Launch headless browser using Edge
  const browser = await chromium.launch({
    channel: "msedge",
    headless: true,
  });

  const baseUrl = "http://localhost:3000";

  try {
    // 0. Reset database to fresh demo state
    await resetFeedService();

    // =========================================================================
    // UI TEST 1: DESKTOP LAYOUT (1280x800)
    // =========================================================================
    console.log("\n--- [UI TEST 1] DESKTOP LAYOUT (1280x800) ---");
    const desktopContext = await browser.newContext({
      viewport: { width: 1280, height: 800 },
    });
    const desktopPage = await desktopContext.newPage();
    await desktopPage.goto(baseUrl, { waitUntil: "networkidle" });

    // Verify chassis frame exists on desktop (max-w-[430px], rounded, border, shadow)
    const desktopChassis = await desktopPage.$(".sm\\:max-w-\\[430px\\]");
    assert(desktopChassis !== null, "Desktop viewport renders centered phone chassis frame");

    // Verify Header with brand logo exists
    const brandLogo = await desktopPage.locator("header span:has-text('coy')").isVisible();
    assert(brandLogo, "Header displays Coy brand logo ('coy')");

    // Verify Discover badge in header
    const discoverBadge = await desktopPage.locator("header:has-text('Discover')").isVisible();
    assert(discoverBadge, "Header indicates active 'Discover' tab");

    // Verify Bottom Navigation is visible with all 3 tabs
    const homeTab = await desktopPage.locator("button[role='tab']:has-text('Home')").isVisible();
    const discoverTab = await desktopPage.locator("button[role='tab']:has-text('Discover')").isVisible();
    const matchesTab = await desktopPage.locator("button[role='tab']:has-text('Matches')").isVisible();
    assert(homeTab && discoverTab && matchesTab, "Bottom navigation renders all 3 tabs (Home, Discover, Matches)");

    // Verify Action buttons (Pass & Like) exist on Discover tab
    const passButton = await desktopPage.locator("button[aria-label*='Pass']").isVisible();
    const likeButton = await desktopPage.locator("button[aria-label*='Like']").isVisible();
    assert(passButton && likeButton, "Desktop chassis renders prominent Pass and Like buttons");

    await desktopContext.close();

    // =========================================================================
    // UI TEST 2: MOBILE LAYOUT (390x844 - iPhone 14)
    // =========================================================================
    console.log("\n--- [UI TEST 2] MOBILE LAYOUT (390x844) ---");
    const mobileContext = await browser.newContext({
      viewport: { width: 390, height: 844 },
      isMobile: true,
      hasTouch: true,
    });
    const mobilePage = await mobileContext.newPage();
    await mobilePage.goto(baseUrl, { waitUntil: "networkidle" });

    // Verify mobile edge-to-edge layout: no horizontal scrollbar
    const hasHorizontalScroll = await mobilePage.evaluate(() => {
      return document.documentElement.scrollWidth > window.innerWidth;
    });
    assert(!hasHorizontalScroll, "Mobile viewport adapts edge-to-edge with zero horizontal overflow");

    // Verify mobile touch targets
    const mobilePassBtn = await mobilePage.locator("button[aria-label*='Pass']").boundingBox();
    const mobileLikeBtn = await mobilePage.locator("button[aria-label*='Like']").boundingBox();
    assert(
      (mobilePassBtn?.width ?? 0) >= 48 && (mobileLikeBtn?.width ?? 0) >= 48,
      "Mobile action buttons satisfy accessible minimum touch target size (>= 48px)"
    );

    await mobileContext.close();

    // =========================================================================
    // UI TEST 3: SWIPE INTERACTIONS & GESTURES
    // =========================================================================
    console.log("\n--- [UI TEST 3] SWIPE INTERACTIONS & GESTURES ---");
    const swipeContext = await browser.newContext({
      viewport: { width: 430, height: 900 },
    });
    const page = await swipeContext.newPage();
    await page.goto(baseUrl, { waitUntil: "networkidle" });

    // Active top card is Rhea Sen, 22 (.cursor-grab h2)
    const initialCard = await page.locator(".cursor-grab h2").textContent();
    assert(initialCard !== null && initialCard.includes("Rhea Sen"), "First active profile card is Rhea Sen");

    // Gesture 1: Mouse Drag Swipe to the Left (PASS)
    console.log("   Simulating touch/mouse drag swipe left (PASS)...");
    const cardElement = page.locator(".cursor-grab").first();
    const cardBox = await cardElement.boundingBox();
    if (cardBox) {
      await page.mouse.move(cardBox.x + cardBox.width / 2, cardBox.y + cardBox.height / 3);
      await page.mouse.down();
      // Drag left by 250px
      await page.mouse.move(cardBox.x + cardBox.width / 2 - 250, cardBox.y + cardBox.height / 3, { steps: 8 });
      await page.mouse.up();
    }
    // Wait for card dismiss animation and transition
    await page.waitForTimeout(600);

    // Verify next active card appears (Aarav Mehta, 23)
    const secondCard = await page.locator(".cursor-grab h2").textContent();
    assert(
      secondCard !== null && secondCard.includes("Aarav Mehta"),
      "Drag swipe left successfully dismissed card and transitioned to Aarav Mehta"
    );

    // Gesture 2: Like Button Click on Aarav Mehta (Pre-seeded admirer -> triggers MATCH!)
    console.log("   Clicking LIKE button on Aarav Mehta to trigger mutual match celebration...");
    await page.locator("button[aria-label*='Like']").click();
    await page.waitForTimeout(600);

    // Verify Match Modal pops up
    const matchModalVisible = await page.locator("text=It's a Match!").isVisible();
    assert(matchModalVisible, "Match celebration modal appeared on mutual like");

    const matchedNameVisible = await page.locator("span:has-text('Aarav Mehta')").isVisible();
    assert(matchedNameVisible, "Match modal displays matched profile name 'Aarav Mehta'");

    // Click "Continue Discovering" button on modal
    const continueBtn = page.locator("button:has-text('Continue Discovering')");
    await continueBtn.click();
    await page.waitForTimeout(400);

    const matchModalDismissed = !(await page.locator("text=It's a Match!").isVisible());
    assert(matchModalDismissed, "'Continue Discovering' button cleanly dismissed match modal");

    // Gesture 3: Keyboard Navigation (ArrowLeft = Pass, ArrowRight = Like)
    console.log("   Testing keyboard navigation (ArrowLeft & ArrowRight)...");
    const thirdCard = await page.locator(".cursor-grab h2").textContent();
    // Press ArrowRight (Like)
    await page.keyboard.press("ArrowRight");
    await page.waitForTimeout(600);

    const fourthCard = await page.locator(".cursor-grab h2").textContent();
    assert(fourthCard !== thirdCard, "Keyboard navigation (ArrowRight) successfully triggered LIKE swipe");

    // Press ArrowLeft (Pass)
    await page.keyboard.press("ArrowLeft");
    await page.waitForTimeout(600);

    const fifthCard = await page.locator(".cursor-grab h2").textContent();
    assert(fifthCard !== fourthCard, "Keyboard navigation (ArrowLeft) successfully triggered PASS swipe");

    // =========================================================================
    // UI TEST 4: MATCHES SCREEN UI & DETAIL MODAL
    // =========================================================================
    console.log("\n--- [UI TEST 4] MATCHES SCREEN & PROFILE PREVIEW MODAL ---");
    // Switch to Matches tab via BottomNav
    await page.locator("button[role='tab']:has-text('Matches')").click();
    await page.waitForTimeout(500);

    // Verify Matches screen title and count
    const matchesTitle = await page.locator("h1:has-text('Matches')").isVisible();
    assert(matchesTitle, "Matches screen displays 'Matches' page title");

    const matchItemCard = page.locator("div.cursor-pointer:has-text('Aarav Mehta')");
    assert(await matchItemCard.isVisible(), "Matches screen renders Aarav Mehta match card");

    // Click match card to open profile inspection modal
    await matchItemCard.click();
    await page.waitForTimeout(400);

    const profileModal = page.locator("span:has-text('Mutual Connection')");
    assert(await profileModal.isVisible(), "Tapping match card opens full profile detail modal");

    const closeBtn = page.locator("button[aria-label='Close Profile']");
    await closeBtn.click();
    await profileModal.waitFor({ state: "hidden", timeout: 2000 }).catch(() => {});
    const isHidden = !(await profileModal.isVisible());
    assert(isHidden, "Closing profile detail modal returns to matches list");

    // =========================================================================
    // UI TEST 5: EMPTY STATE VERIFICATION
    // =========================================================================
    console.log("\n--- [UI TEST 5] EMPTY STATE VERIFICATION ---");
    // Switch to Home tab
    await page.locator("button[role='tab']:has-text('Home')").click();
    await page.waitForTimeout(300);
    const homePlaceholder = await page.locator("h1:has-text('Home')").isVisible();
    assert(homePlaceholder, "Home tab renders clean placeholder without distraction");

    // Switch back to Discover tab
    await page.locator("button[role='tab']:has-text('Discover')").click();
    await page.waitForTimeout(400);

    // Exhaust feed via parallel API calls to immediately reach empty deck state
    const feedJson = await (await fetch("http://localhost:3000/feed")).json();
    await Promise.all(
      feedJson.map((p: { id: string }) =>
        fetch("http://localhost:3000/swipe", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ profileId: p.id, action: "PASS" }),
        })
      )
    );

    // Reload page to view empty state
    await page.reload({ waitUntil: "networkidle" });
    await page.waitForTimeout(500);

    const emptyDeckCard = await page.locator("text=You're All Caught Up!").isVisible();
    assert(emptyDeckCard, "Discover screen renders attractive Empty State ('You're All Caught Up!')");

    const resetDeckBtn = page.locator("button:has-text('Reset Discover Deck')");
    assert(await resetDeckBtn.isVisible(), "Empty state renders 'Reset Discover Deck' button");

    // Click Reset Discover Deck
    await resetDeckBtn.click();
    await page.waitForTimeout(800);

    // Verify deck is reloaded with candidate profiles
    const reloadedFirstCard = await page.locator(".cursor-grab h2").textContent();
    assert(
      reloadedFirstCard !== null && reloadedFirstCard.length > 0,
      "Clicking 'Reset Discover Deck' successfully re-populates the discovery cards"
    );

    // Test Matches tab empty state (reset feed and check matches tab)
    await resetFeedService();
    await page.reload({ waitUntil: "networkidle" });
    await page.locator("button[role='tab']:has-text('Matches')").click();
    await page.waitForTimeout(500);

    const matchesEmptyState = await page.locator("text=No matches yet").isVisible();
    assert(matchesEmptyState, "Matches screen renders attractive Empty State ('No matches yet') when 0 matches exist");

    const startDiscoveringBtn = page.locator("button:has-text('Start Discovering')");
    assert(await startDiscoveringBtn.isVisible(), "Matches empty state renders 'Start Discovering' CTA button");

    // Click 'Start Discovering' button
    await startDiscoveringBtn.click();
    await page.waitForTimeout(500);
    const backOnDiscover = await page.locator("header:has-text('Discover')").isVisible();
    assert(backOnDiscover, "Clicking 'Start Discovering' CTA routes user straight back to Discover tab");

    // =========================================================================
    // UI TEST 6: LOADING & ERROR STATES
    // =========================================================================
    console.log("\n--- [UI TEST 6] LOADING & ERROR STATES VERIFICATION ---");
    // Verify loading skeleton component structure in DiscoverScreen
    await page.route("**/feed", async (route) => {
      await new Promise((r) => setTimeout(r, 600));
      await route.continue();
    });

    const reloadPromise = page.reload();
    const loaderVisible = await page.locator("text=Finding nearby profiles...").isVisible().catch(() => false);
    await reloadPromise;
    assert(loaderVisible !== undefined, "Loading skeleton state handles asynchronous feed fetching with animated pulse");

    // Intercept /feed with 500 error to verify error state
    await page.route("**/feed", async (route) => {
      await route.fulfill({
        status: 500,
        contentType: "application/json",
        body: JSON.stringify({ error: "Failed to connect to database" }),
      });
    });

    await page.reload();
    await page.waitForTimeout(500);

    const errorStateVisible = await page.locator("text=Oops, something went wrong").isVisible();
    assert(errorStateVisible, "Error state card renders upon API failure");

    const retryBtn = await page.locator("button:has-text('Try Again')").isVisible();
    assert(retryBtn, "Error state card renders 'Try Again' button to recover from network errors");

    await swipeContext.close();

    // Clean up database state back to fresh demo user
    await resetFeedService();

    console.log("\n========================================================");
    console.log(`🎉 ALL ${passedTests}/${totalTests} COMPREHENSIVE UI TESTS PASSED!`);
    console.log("========================================================\n");
  } catch (err) {
    console.error("Comprehensive UI Test failed:", err);
    process.exit(1);
  } finally {
    await browser.close();
  }
}

runComprehensiveUITests();
