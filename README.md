# 💖 Coy Discover — Dating Discovery & Mutual Matching Engine

[![Next.js](https://img.shields.io/badge/Next.js-16.4.6-black?style=flat&logo=next.js)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19.3.0-blue?style=flat&logo=react)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-blue?style=flat&logo=typescript)](https://www.typescriptlang.org/)
[![TailwindCSS](https://img.shields.io/badge/TailwindCSS-v4-38bdf8?style=flat&logo=tailwindcss)](https://tailwindcss.com/)
[![Prisma](https://img.shields.io/badge/Prisma-6.4.1-2D3748?style=flat&logo=prisma)](https://www.prisma.io/)
[![SQLite](https://img.shields.io/badge/SQLite-Database-003B57?style=flat&logo=sqlite)](https://www.sqlite.org/)
[![Tests](https://img.shields.io/badge/Tests-26%2F26%20Passing-brightgreen?style=flat)](./tests/matching-engine.test.ts)

A high-performance, mobile-first swipe discovery experience designed as a standalone companion tab for **Coy**. Built with **Next.js App Router**, **Framer Motion**, **Prisma ORM**, **SQLite**, and **Tailwind CSS**, featuring double-blind mutual matching, atomic transactions, and zero-leak privacy guarantees.

---

## 📱 Live Experience & Visual Identity

Coy Discover delivers a tactile, playful neo-pop aesthetic matching Coy's core brand identity:
* **Brand Palette**: Clean white canvases, soft lavender surfaces (`#F5F2FA`), vibrant pink accents (`#FF3980`), and bold ink borders (`#111111`).
* **Micro-interactions**: Framer Motion gesture physics, card tilt rotation based on drag offset, animated stamp overlays (`LIKE` in emerald green, `PASS` in ruby rose), and full celebration confetti modal upon mutual match.
* **Responsive Chassis**: Mobile-first frame formatted as a native iOS/Android device chassis on desktop screens and edge-to-edge on mobile devices.

---

## 🌟 Architecture & Key Features

### 1. Tab Navigation & Views
* **Home Tab**: Intentionally kept blank with a clean Coy placeholder, reserving focus for the core discovery feature.
* **Discover Tab**: Profile cards rendered one-at-a-time with high-resolution photos, age, bio, location/college indicators, and interest tags. Supports touch swipe, mouse drag, action buttons, and keyboard arrow keys (`←` to Pass, `→` to Like).
* **Matches Tab**: Dedicated connection view populated via `GET /matches`. Displays mutual connections, match count badges, loading skeleton cards, error retry screens, and full profile inspection modals.

### 2. Double-Blind Mutual Matching Engine
A match is **only created when both users have independently liked each other**:
* **Scenario 1 (Mutual Like)**: Demo user likes a profile that pre-liked them $\rightarrow$ **MATCH** created atomically in SQLite. Returns `isMatch: true` with matched profile details and triggers celebration modal.
* **Scenario 2 (One-Way Like)**: Demo user likes a profile that has not liked them $\rightarrow$ **NO MATCH**. Returns `isMatch: false`, target profile is never shown again, and like remains strictly private.
* **Scenario 3 (Pass on Admirer)**: Demo user passes a profile that pre-liked them $\rightarrow$ **NO MATCH**. Swiping PASS never creates a match under any circumstance.
* **Scenario 4 (Duplicate Swipe Prevention)**: Duplicate swipes return `HTTP 409 Conflict`, enforced by a composite database unique constraint `@@unique([swiperId, targetId])`.
* **Canonical Match Sorting**: Match pairs are stored alphabetically by ID (`user1Id < user2Id`) with `@@unique([user1Id, user2Id])` to eliminate duplicate match records and prevent race conditions.

### 3. Absolute Privacy Guarantee
* Unreciprocated incoming likes and admirers are **never** leaked to client payloads.
* The `/feed` endpoint strips all like direction flags and incoming swipe statuses.
* The `/matches` endpoint only returns records where mutual reciprocity is verified.

---

## 🗄️ Database Schema (Prisma + SQLite)

```prisma
model User {
  id        String    @id @default(cuid())
  name      String
  email     String    @unique
  profile   Profile?
  swipesSent    Swipe[] @relation("SwiperUser")
  swipesReceived Swipe[] @relation("TargetUser")
  matchesAsUser1 Match[] @relation("MatchesUser1")
  matchesAsUser2 Match[] @relation("MatchesUser2")
  createdAt DateTime  @default(now())
}

model Profile {
  id        String   @id @default(cuid())
  userId    String   @unique
  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  name      String
  age       Int
  photo     String
  bio       String
  city      String
  college   String?
  interests String   // JSON serialized string array
}

model Swipe {
  id        String   @id @default(cuid())
  swiperId  String
  targetId  String
  direction String   // "LIKE" | "PASS"
  createdAt DateTime @default(now())

  swiper    User     @relation("SwiperUser", fields: [swiperId], references: [id])
  target    User     @relation("TargetUser", fields: [targetId], references: [id])

  @@unique([swiperId, targetId])
}

model Match {
  id        String   @id @default(cuid())
  user1Id   String
  user2Id   String
  createdAt DateTime @default(now())

  user1     User     @relation("MatchesUser1", fields: [user1Id], references: [id])
  user2     User     @relation("MatchesUser2", fields: [user2Id], references: [id])

  @@unique([user1Id, user2Id])
}
```

---

## 🔌 API Endpoints Reference

All endpoints are exposed directly at the root paths as specified in the assignment requirements:

| Method | Endpoint | Description | Request Body | Response |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/feed` | Fetches unswiped profile cards excluding demo user. | None | `Profile[]` |
| `POST` | `/swipe` | Records a `LIKE` or `PASS` action with atomic match evaluation. | `{"profileId": "profile_001", "action": "LIKE"}` | `{"isMatch": true, "matchProfile": {...}}` |
| `GET` | `/matches` | Returns all verified mutual matches. | None | `MatchItem[]` |
| `POST` | `/reset` | Helper endpoint to reset the demo user's swipes for live demos. | None | `{"success": true, "message": "Demo feed reset"}` |

---

## 🚀 Getting Started

### Prerequisites
* **Node.js**: v18.18.0 or newer
* **npm**: v9.0.0 or newer

### Installation

1. **Clone the repository**:
   ```bash
   git clone https://github.com/Guptsonu22/coy-discover.git
   cd coy-discover
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Set up environment variables**:
   ```bash
   cp .env.example .env
   ```
   *(Defaults to `DATABASE_URL="file:./dev.db"`)*

4. **Initialize database and seed mock profiles**:
   ```bash
   npx prisma migrate dev --name init
   npm run seed
   ```
   This seeds:
   * **1 Demo User** (`user_demo` / Sonu)
   * **32 Realistic Mock Profiles** across colleges, tech, arts, sports, and entrepreneurship.
   * **11 Incoming Likes** to ensure immediate matches during live evaluation.

5. **Start the development server**:
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🧪 Automated Testing

An automated matching engine test suite is included in [`tests/matching-engine.test.ts`](./tests/matching-engine.test.ts).

Run all 26 verification tests:
```bash
npm test
```

### Verified Scenarios:
* [x] **Seed Verification**: Verifies incoming likes exist for target profiles.
* [x] **Scenario 1 (Mutual Match)**: Swiping LIKE on an admirer creates a match and returns profile info.
* [x] **Scenario 2 (One-Way Like)**: Swiping LIKE on a non-admirer records swipe without creating a match.
* [x] **Scenario 3 (Pass on Admirer)**: Swiping PASS never creates a match.
* [x] **Scenario 4 (Deduplication)**: Repeat swipes are rejected with `HTTP 409 Conflict`.
* [x] **Privacy Check**: Verifies `/feed` and `/matches` strip all secret admirations and un-reciprocated likes.

---

## 📁 Project Structure

```
coy-discover/
├── docs/                      # Architectural pre-coding blueprints
│   ├── 1-PRD.md
│   ├── 2-TRD.md
│   ├── 3-APP-FLOW.md
│   ├── 4-UI-UX-BRIEF.md
│   ├── 5-BACKEND-SCHEMA.md
│   └── 6-IMPLEMENTATION-PLAN.md
├── prisma/
│   ├── dev.db                 # SQLite database
│   ├── schema.prisma          # Database models & composite constraints
│   └── seed.ts                # Idempotent database seeder
├── src/
│   ├── app/
│   │   ├── feed/route.ts      # GET /feed
│   │   ├── swipe/route.ts     # POST /swipe
│   │   ├── matches/route.ts   # GET /matches
│   │   ├── reset/route.ts     # POST /reset
│   │   ├── layout.tsx         # Root layout
│   │   ├── page.tsx           # Entry page mounting AppShell
│   │   └── globals.css        # Coy brand design tokens
│   ├── components/
│   │   ├── discover/          # SwipeCard, ProfileCard, ActionButtons, MatchModal
│   │   ├── matches/           # MatchesScreen, Profile inspection modal
│   │   ├── home/              # HomeScreen placeholder
│   │   └── layout/            # AppShell, Header, BottomNav
│   ├── lib/
│   │   ├── mock-profiles.ts   # 32 seeded mock profiles & 11 incoming likes
│   │   └── prisma.ts          # Global PrismaClient singleton
│   ├── services/
│   │   └── discover.service.ts # Core business logic & transactions
│   ├── types/
│   │   └── profile.ts         # TypeScript interfaces
│   └── validations/
│       └── swipe.ts           # Zod schemas for swipe payloads
└── tests/
    └── matching-engine.test.ts # 26 automated unit & integration tests
```

---

## 💡 Keyboard Shortcuts

* **Left Arrow (`←`)**: Pass current card
* **Right Arrow (`→`)**: Like current card
* **Esc**: Close Match celebration or profile preview modal

---

Built with ❤️ for the **Coy SDE Intern Assignment**.
