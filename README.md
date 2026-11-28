# 💖 Coy Discover — Dating Discovery & Mutual Matching Engine

[![Next.js](https://img.shields.io/badge/Next.js-16.4.6-000000?style=flat&logo=next.js&logoColor=white)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19.3.0-61DAFB?style=flat&logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?style=flat&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![TailwindCSS](https://img.shields.io/badge/TailwindCSS-v4-38bdf8?style=flat&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Prisma](https://img.shields.io/badge/Prisma-6.4.1-2D3748?style=flat&logo=prisma&logoColor=white)](https://www.prisma.io/)
[![SQLite](https://img.shields.io/badge/SQLite-Database-003B57?style=flat&logo=sqlite&logoColor=white)](https://www.sqlite.org/)
[![Tests](https://img.shields.io/badge/Tests-66%2F66%20Passing-10B981?style=flat)](./tests)
[![License: MIT](https://img.shields.io/badge/License-MIT-purple.svg)](https://opensource.org/licenses/MIT)

> **Full-Stack SDE Intern Assignment for Coy**  
> Built by: [Guptsonu22](https://github.com/Guptsonu22)  
> Repository: [https://github.com/Guptsonu22/coy-discover](https://github.com/Guptsonu22/coy-discover)

---

## 📖 1. Project Overview

**Coy Discover** is a high-performance, mobile-first dating discovery application built as a standalone companion tab for **Coy**. Designed with a swipe-based interface inspired by Bumble and Tinder, it introduces a **strict double-blind mutual matching engine** where users can explore candidate profiles, swipe right to like, swipe left to pass, and celebrate instantaneous matches only when two users mutually like each other.

### The Core Promise:
> **"Never reveal who has liked a user unless the like is mutual."**
* Unreciprocated likes and secret admirers are **never** leaked via API feeds, client state, or network payloads.
* Passing on a user guarantees they will never be matched with, even if that user has already liked the swiper.
* Swipes and mutual matches persist across page reloads and server sessions via an ACID-compliant SQLite database.

---

## 🎨 2. Visual Identity & Screenshots

Coy Discover implements Coy's modern soft-pop design system:
* **Palette**: Crisp white background, lavender cards (`#F5F2FA`), bold ink borders (`#111111`), tactile neo-brutalist drop shadows, and Coy vibrant pink accents (`#FF3980`).
* **Motion Physics**: Framer Motion gesture tracking with dynamic tilt rotation based on drag offset, spring-back physics, and live indicator stamps (`LIKE` in vibrant pink, `PASS` in ruby rose).
* **Celebration Suite**: 24-particle confetti burst animation with dual profile avatars, bio pills, and immediate match CTAs.

### Visual Architecture & Screen Mockups

```
┌─────────────────────────────────────────────────────────────┐
│                       DESKTOP CHASSIS                       │
│                                                             │
│         ┌─────────────────────────────────────────┐         │
│         │  coy •                         Discover │ ◄ Header│
│         ├─────────────────────────────────────────┤         │
│         │                                         │         │
│         │   ┌─────────────────────────────────┐   │         │
│         │   │ [  PROFILE PHOTO (High-Res)   ] │   │         │
│         │   │                                 │   │         │
│         │   │ Rhea Sen, 22                    │   │         │
│         │   │ 📍 School of Planning, Delhi    │   │         │
│         │   │ "Architecture major. Film &     │   │         │
│         │   │  pour-over coffee enthusiast."  │   │         │
│         │   │ [Architecture] [Film] [Coffee]  │   │         │
│         │   └─────────────────────────────────┘   │         │
│         │                                         │         │
│         │          ( ✕ PASS )    ( ♥ LIKE )       │ ◄ Action│
│         ├─────────────────────────────────────────┤         │
│         │   [Home]     [Discover*]    [Matches]   │ ◄ Nav   │
│         └─────────────────────────────────────────┘         │
└─────────────────────────────────────────────────────────────┘
```

#### Match Celebration Modal ("It's a Match!")
```
┌─────────────────────────────────────────┐
│              ✨ MATCH MODAL ✨           │
│                                         │
│            It's a Match!                │
│   You and Aarav Mehta both liked each   │
│                 other!                  │
│                                         │
│        (Sonu) ─── ♥ ─── (Aarav)         │
│                                         │
│       Aarav Mehta, 23 • Mumbai          │
│                                         │
│       [   View Matches   ➔  ]           │
│       [  Continue Discovering  ]        │
└─────────────────────────────────────────┘
```

---

## ⚡ 3. Key Features

1. **Standalone 3-Tab Experience**:
   - **Home Tab**: Minimal placeholder keeping the focus strictly on discovery.
   - **Discover Tab**: Profile stack rendered one-at-a-time with peek underneath, swipe drag gestures, button clicks, and keyboard shortcuts (`←` to Pass, `→` to Like).
   - **Matches Tab**: Dedicated connections tab with match counter badge, profile inspection modals, animated skeleton loaders, and empty state CTA.
2. **Double-Blind Mutual Matching Engine**:
   - Matches are created **only** when both users have independently submitted `LIKE` actions.
   - Scenario 1 (Mutual Like) $\rightarrow$ `isMatch: true`, creates match atomically in SQLite.
   - Scenario 2 (One-Way Like) $\rightarrow$ `isMatch: false`, target profile is never shown again, choice remains 100% private.
   - Scenario 3 (Pass on Admirer) $\rightarrow$ `isMatch: false`, passing an admirer permanently suppresses match creation.
   - Scenario 4 (Deduplication) $\rightarrow$ Duplicate swipes return `HTTP 409 Conflict`.
3. **Rock-Solid Persistence & Race Condition Safety**:
   - Composite unique constraints: `@@unique([swiperId, targetId])` and `@@unique([user1Id, user2Id])`.
   - Canonical pair sorting (`[u1, u2] = swiperId < targetUserId ? [swiperId, targetUserId] : [targetUserId, swiperId]`) guarantees determinism regardless of who swiped first.
   - Prisma transactions (`prisma.$transaction`) with automated `P2002` race-condition status mapping.
4. **Zero-Leak Privacy Guarantees**:
   - `GET /feed` strictly omits all incoming swipe metadata.
   - Outbound DTO formatter (`formatProfile`) sanitizes responses, stripping emails, timestamps, and database IDs.
   - Anti-caching headers (`Cache-Control: no-store`) prevent proxy data leakage.
5. **Interactive Controls & Accessibility**:
   - Touch drag gestures on mobile.
   - Mouse drag gestures on desktop.
   - Keyboard navigation (`ArrowLeft` / `ArrowRight` / `Escape`).
   - Accessible buttons meeting minimum 48px touch-target standards.

---

## 🛠️ 4. Tech Stack

| Layer | Technology | Version | Purpose |
| :--- | :--- | :---: | :--- |
| **Framework** | Next.js (App Router) | `16.4.6` | React 19 Server Components, dynamic route handlers |
| **Language** | TypeScript | `5.x` | Strict end-to-end type safety |
| **Styling** | Tailwind CSS | `v4.3` | Neo-pop aesthetic, custom tokens, and utility classes |
| **Animation** | Framer Motion | `14.14` | Drag physics, rotation tilt, and confetti particles |
| **Icons** | Lucide React | `1.82` | Minimal, high-contrast visual icons |
| **ORM** | Prisma | `6.4.1` | Type-safe schema definition, relations, migrations |
| **Database** | SQLite (`dev.db`) | Engine | Local ACID persistence without external DB dependencies |
| **Validation** | Zod | `4.6.7` | Runtime request body validation with `.strict()` mode |
| **Testing** | Playwright & TSX | `1.65` / `4.23` | Headless browser UI testing & automated integration tests |

---

## 🏗️ 5. System Architecture

```mermaid
flowchart TD
    Client["Client (Browser / Mobile / Desktop)"]
    
    subgraph NextServer["Next.js App Router (localhost:3000)"]
        FeedRoute["GET /feed"]
        SwipeRoute["POST /swipe"]
        MatchesRoute["GET /matches"]
        ResetRoute["POST /reset"]
        
        ZodValidator["Zod Schema Validator (.strict)"]
        DiscoverService["Discover Service Layer"]
    end
    
    subgraph SQLiteDB["SQLite Database (Prisma ORM)"]
        UserTable[("User Table")]
        ProfileTable[("Profile Table")]
        SwipeTable[("Swipe Table\n@@unique([swiperId, targetId])")]
        MatchTable[("Match Table\n@@unique([user1Id, user2Id])")]
    end

    Client -->|"GET /feed"| FeedRoute
    Client -->|"POST /swipe { profileId, action }"| SwipeRoute
    Client -->|"GET /matches"| MatchesRoute
    Client -->|"POST /reset"| ResetRoute

    FeedRoute --> DiscoverService
    SwipeRoute --> ZodValidator --> DiscoverService
    MatchesRoute --> DiscoverService
    ResetRoute --> DiscoverService

    DiscoverService -->|"Query unswiped profiles"| ProfileTable
    DiscoverService -->|"Check existing swipes"| SwipeTable
    DiscoverService -->|"Atomic Transaction"| SwipeTable
    DiscoverService -->|"Canonical Upsert [u1, u2]"| MatchTable
    DiscoverService -->|"Fetch mutual connections"| MatchTable
```

---

## 🗄️ 6. Database Schema (Prisma + SQLite)

```prisma
datasource db {
  provider = "sqlite"
  url      = env("DATABASE_URL")
}

generator client {
  provider = "prisma-client-js"
}

// User account model
model User {
  id        String   @id
  name      String
  email     String?  @unique
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  profile          Profile?
  swipesMade       Swipe[]  @relation("SwiperUser")
  swipesReceived   Swipe[]  @relation("TargetUser")
  matchesInitiated Match[]  @relation("User1Matches")
  matchesReceived  Match[]  @relation("User2Matches")
}

// Detailed discovery profile
model Profile {
  id        String   @id
  userId    String   @unique
  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  name      String
  age       Int
  photo     String
  bio       String
  city      String
  college   String?
  interests String   // JSON stringified array of interest tags
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  @@index([city])
  @@index([college])
}

// Swipe interaction record (LIKE or PASS)
model Swipe {
  id        String   @id
  swiperId  String
  targetId  String
  direction String   // "LIKE" | "PASS"
  createdAt DateTime @default(now())

  swiper User @relation("SwiperUser", fields: [swiperId], references: [id], onDelete: Cascade)
  target User @relation("TargetUser", fields: [targetId], references: [id], onDelete: Cascade)

  @@unique([swiperId, targetId])
  @@index([swiperId])
  @@index([targetId])
}

// Mutual match record between two users
model Match {
  id        String   @id
  user1Id   String
  user2Id   String
  createdAt DateTime @default(now())

  user1 User @relation("User1Matches", fields: [user1Id], references: [id], onDelete: Cascade)
  user2 User @relation("User2Matches", fields: [user2Id], references: [id], onDelete: Cascade)

  @@unique([user1Id, user2Id])
  @@index([user1Id])
  @@index([user2Id])
}
```

---

## 🔌 7. API Documentation

All endpoints are exposed directly at the root paths according to the assignment specification:

### 7.1 `GET /feed`
Fetches candidate profiles the logged-in demo user has not yet swiped on.
* **Method:** `GET`
* **Path:** `/feed`
* **Headers:** `Cache-Control: no-store`
* **Success Response (200 OK):**
```json
[
  {
    "id": "profile_1",
    "userId": "user_1",
    "name": "Rhea Sen",
    "age": 22,
    "photo": "https://images.unsplash.com/photo-1534528741775-53994a69daeb",
    "bio": "Architecture major. Weekend film festivals and pour-over coffee.",
    "city": "Delhi",
    "college": "School of Planning & Architecture",
    "location": "School of Planning & Architecture, Delhi",
    "interests": ["Architecture", "Film", "Specialty Coffee", "Sketching"]
  }
]
```

### 7.2 `POST /swipe`
Submits a `LIKE` or `PASS` action and evaluates mutual matches in an atomic transaction.
* **Method:** `POST`
* **Path:** `/swipe`
* **Body:**
```json
{
  "profileId": "profile_2",
  "action": "LIKE"
}
```
* **Mutual Match Response (200 OK):**
```json
{
  "isMatch": true,
  "matchProfile": {
    "id": "profile_2",
    "userId": "user_2",
    "name": "Aarav Mehta",
    "age": 23,
    "photo": "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d",
    "bio": "Fintech analyst by day, vinyl record collector by night.",
    "city": "Mumbai",
    "college": "St. Xavier's College",
    "location": "St. Xavier's College, Mumbai",
    "interests": ["Vinyl Records", "Indie Rock", "Fintech", "Filter Coffee"]
  }
}
```
* **Non-Mutual Response (200 OK):**
```json
{
  "isMatch": false,
  "matchProfile": null
}
```
* **Error Responses:**
  * `400 Bad Request`: `{ "error": "Self-swiping is not permitted." }` or `{ "error": "Action must be either LIKE or PASS" }`
  * `404 Not Found`: `{ "error": "Profile with ID 'xyz' not found." }`
  * `409 Conflict`: `{ "error": "This profile has already been swiped on." }`

### 7.3 `GET /matches`
Retrieves all confirmed mutual connections.
* **Method:** `GET`
* **Path:** `/matches`
* **Success Response (200 OK):**
```json
[
  {
    "matchId": "match_user_2_user_demo",
    "matchedAt": "2026-11-28T04:11:35.000Z",
    "profile": {
      "id": "profile_2",
      "userId": "user_2",
      "name": "Aarav Mehta",
      "age": 23,
      "photo": "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d",
      "bio": "Fintech analyst by day, vinyl record collector by night.",
      "city": "Mumbai",
      "college": "St. Xavier's College",
      "location": "St. Xavier's College, Mumbai",
      "interests": ["Vinyl Records", "Indie Rock", "Fintech", "Filter Coffee"]
    }
  }
]
```

### 7.4 `POST /reset`
Resets the demo user's swipes and matches for repeatable demonstration testing.
* **Method:** `POST`
* **Path:** `/reset`
* **Success Response (200 OK):**
```json
{
  "message": "Demo user swipes and matches have been reset successfully."
}
```

---

## 💻 8. Installation & Setup

### Prerequisites
* **Node.js**: v18.18.0 or newer (tested on Node v20.20.2)
* **npm**: v9.0.0 or newer

### 1. Clone the Repository
```bash
git clone https://github.com/Guptsonu22/coy-discover.git
cd coy-discover
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Environment Setup
Create a local `.env` configuration file:
```bash
cp .env.example .env
```
Ensure your `.env` contains:
```env
DATABASE_URL="file:./dev.db"
NODE_ENV="development"
PORT=3000
```

### 4. Database Initialization & Seeding
Push the database schema and populate the 32 mock profiles:
```bash
npx prisma db push
npm run seed
```
**Seed Output Summary:**
* **1 Demo User:** `user_demo` (Sonu, age 22, Delhi)
* **32 Unique Mock Profiles:** Profiles across Mumbai, Delhi, Bengaluru, Pune, Kolkata, Jaipur, Hyderabad, Chennai, and Goa.
* **11 Incoming Likes:** Pre-seeded likes targeting `user_demo` to ensure instant matches can be triggered during evaluation.

### 5. Start the Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🧪 9. Automated Testing Suite

Coy Discover features **66 automated tests** covering backend database transactions, privacy rules, and end-to-end browser UI gestures.

### 1. Comprehensive Backend & Matching Engine Tests (38 Tests)
Verifies profile integrity, feed exhaustion, swipe actions, deduplication, and persistence across database reconnections:
```bash
npm run test:backend
```

### 2. Playwright Headless Browser UI Suite (28 Tests)
Runs automated end-to-end tests using a headless browser (Edge/Chromium) verifying desktop and mobile viewports, card dragging, Like button clicks, celebration modals, empty states, and error handling:
```bash
npm run test:ui
```

### 3. Strict Privacy Audit Suite (55 Checks)
Verifies zero like indicators leaked, double-blind privacy, P2002 race condition handling, and git secret hygiene:
```bash
npm run test:privacy
```

### 4. Run All Test Suites
```bash
npm run test:all
```

---

## 🚢 10. Production Build & Deployment

### Production Build
Compile and verify the production bundle:
```bash
npm run build
```
Start the production server:
```bash
npm run start
```

### Deploying to Vercel
1. Push repository to your GitHub account (`Guptsonu22/coy-discover`).
2. Import project in [Vercel Dashboard](https://vercel.com/new).
3. **Database Note for Cloud Serverless:**  
   SQLite runs on a local ephemeral filesystem. For standard serverless deployment on Vercel:
   - Configure a cloud SQLite database like **Turso** (`@libsql/client`), **Neon** (Postgres), or **Supabase**.
   - Set the `DATABASE_URL` environment variable in the Vercel dashboard.
   - Run `npx prisma db push` during build.

---

## ⌨️ 11. Keyboard Shortcuts

| Shortcut | Action |
| :--- | :--- |
| **Right Arrow (`→`)** | Swipe **LIKE** on current profile |
| **Left Arrow (`←`)** | Swipe **PASS** on current profile |
| **Escape (`Esc`)** | Dismiss Match celebration modal or profile preview |

---

## 📄 12. License

This project is licensed under the [MIT License](LICENSE). Built with ❤️ for the **Coy SDE Intern Assignment**.
