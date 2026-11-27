# Implementation Plan — Coy Discover

## 1. Overview & Build Sequence
To build the app robustly without regressions or deadlocks, the implementation is broken into **7 discrete phases**. Each phase contains explicit deliverables and acceptance criteria.

```
┌─────────┐     ┌─────────┐     ┌─────────┐     ┌─────────┐     ┌─────────┐     ┌─────────┐     ┌─────────┐
│ Phase 1 │ ──> │ Phase 2 │ ──> │ Phase 3 │ ──> │ Phase 4 │ ──> │ Phase 5 │ ──> │ Phase 6 │ ──> │ Phase 7 │
│ Database│     │ Backend │     │ App Bar │     │ Swipe   │     │ Match   │     │ Matches │     │ Polish  │
│ & Seed  │     │ APIs    │     │ & Tabs  │     │ Gestures│     │ Engine  │     │ & Empty │     │ & Test  │
└─────────┘     └─────────┘     └─────────┘     └─────────┘     └─────────┘     └─────────┘     └─────────┘
```

---

## 2. Phase-by-Phase Breakdown

### Phase 1: Database Schema & Seeder Pipeline
- **Tasks:**
  1. Update `prisma/schema.prisma` with `Profile`, `Swipe`, and `Match` models.
  2. Run `npx prisma db push` and `npx prisma generate`.
  3. Create comprehensive seeder with 30+ rich mock profiles in `src/lib/mock-data.ts`.
  4. Implement `prisma/seed.ts` and npm script `"seed": "tsx prisma/seed.ts"` or direct seed runner.
  5. Seed database and verify 30+ profiles are present with ~10 pre-liked profiles.
- **Deliverables:** Working SQLite schema with seed data populated.

### Phase 2: Core Backend Route Handlers
- **Tasks:**
  1. Implement `GET /api/feed` (filters out all previously swiped profile IDs; omits `isPreSeededLike` flag).
  2. Implement `POST /api/swipe` (validates with Zod; creates/upserts `Swipe`; detects mutual match; returns match status).
  3. Implement `GET /api/matches` (queries `Match` table with associated profile details).
  4. Implement `POST /api/seed/reset` (demo utility to reset swipes and reload initial feed).
- **Deliverables:** Fully functioning, type-safe API endpoints verified with API calls.

### Phase 3: Mobile-First Shell & Tab Navigation
- **Tasks:**
  1. Create mobile chassis container (`max-w-md mx-auto`) with responsive full-height viewport on mobile and elegant preview frame on desktop.
  2. Implement persistent Bottom Tab Bar with:
     - Placeholder **"Home"** tab.
     - Active **"Discover"** tab.
     - **"Matches"** tab (with dynamic unread/count badge).
  3. Build placeholder Home tab screen per assignment instructions.
- **Deliverables:** Smooth tab switching state with zero layout shift.

### Phase 4: Swipeable Card Deck & Gestures (Framer Motion)
- **Tasks:**
  1. Build `ProfileCard` component rendering portrait image, name, age, location, bio, and interest tags.
  2. Integrate Framer Motion `motion.div` with horizontal drag (`drag="x"`).
  3. Wire dynamic rotation and "LIKE" / "NOPE" stamp overlays based on drag displacement.
  4. Add desktop control buttons (Pass, Info, Like) with keyboard shortcuts (ArrowLeft / ArrowRight).
  5. Implement smooth exit animations and seamless promotion of the underlying peek card.
- **Deliverables:** Fluid 60 FPS swipe gestures on mobile and 1-click desktop buttons.

### Phase 5: Matching Engine & Celebration Modal
- **Tasks:**
  1. Wire `POST /api/swipe` to card dismiss events.
  2. Create `"It's a Match!"` celebration overlay component.
  3. Add celebration animations (avatar overlap, particle / confetti sparkles, congratulatory copy).
  4. Provide action buttons: "Keep Swiping" (dismisses modal) and "View in Matches" (switches to Matches tab).
- **Deliverables:** High-impact match experience triggering reliably when liking pre-seeded profiles.

### Phase 6: Mutual Matches View & Empty State
- **Tasks:**
  1. Implement Matches list/grid view displaying all mutual connections.
  2. Add match detail drawer to inspect a matched profile's full bio and interests.
  3. Implement Feed Empty State ("You're all caught up!") with direct links to view matches or reset demo data.
  4. Wire "Reset Demo" button to `/api/seed/reset` for convenient evaluator testing.
- **Deliverables:** Complete loop from discovery to matching to reviewing matches.

### Phase 7: Verification, Persistence & Final Polish
- **Tasks:**
  1. Test swipe persistence across browser reload (ensure swiped cards never reappear).
  2. Verify strict secrecy (inspect network tab to confirm `isPreSeededLike` is never transmitted in `/api/feed`).
  3. Run `npm run build` and `npm run lint` to guarantee clean production compilation.
  4. Document demo walkthrough and instructions in `README.md`.
- **Deliverables:** Bug-free, production-ready Coy Discover assignment ready for evaluation.
