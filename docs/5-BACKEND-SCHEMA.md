# Backend Schema & Database Design Document — Coy Discover

## 1. Database Architecture
- **Engine:** SQLite (`prisma/dev.db`)
- **ORM:** Prisma ORM 6.4.1
- **Design Principles:**
  - Relational normalization with indexed foreign keys.
  - Double-blind secrecy guarantee: incoming likes from candidates are stored securely on the backend and never exposed in client feed queries.
  - Idempotency: Multiple swipes on the same profile are rejected or deduplicated via composite unique constraints.

---

## 2. Prisma Schema Specification

```prisma
datasource db {
  provider = "sqlite"
  url      = env("DATABASE_URL")
}

generator client {
  provider = "prisma-client-js"
}

// Target discovery profiles
model Profile {
  id              String   @id @default(cuid())
  name            String
  age             Int
  photo           String
  bio             String
  location        String   // City or College (e.g. "Delhi University", "IIT Delhi", "Mumbai")
  interests       String   // JSON stringified array of interest tags: e.g. '["Photography", "Design"]'
  isPreSeededLike Boolean  @default(false) // INTERNAL ONLY: true if profile pre-liked logged-in user
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt

  // Relations
  receivedSwipes  Swipe[]  @relation("SwipedProfile")
  matchesAsTarget Match[]  @relation("MatchedTarget")

  @@index([location])
}

// Records of all swipe interactions made by the logged-in user
model Swipe {
  id         String   @id @default(cuid())
  swiperId   String   @default("user_me") // Fixed user id for single-user demo
  swipedId   String
  direction  String   // "LIKE" | "PASS"
  createdAt  DateTime @default(now())

  // Relations
  swiped     Profile  @relation("SwipedProfile", fields: [swipedId], references: [id], onDelete: Cascade)

  // Composite unique constraint: a user can only swipe once per profile
  @@unique([swiperId, swipedId])
  @@index([swiperId])
  @@index([swipedId])
}

// Records of mutual matches
model Match {
  id        String   @id @default(cuid())
  userId    String   @default("user_me")
  profileId String
  matchedAt DateTime @default(now())

  // Relations
  profile   Profile  @relation("MatchedTarget", fields: [profileId], references: [id], onDelete: Cascade)

  @@unique([userId, profileId])
  @@index([userId])
}
```

---

## 3. Data Flow & Queries

### 3.1 Fetching Unswiped Feed (`GET /api/feed`)
The feed query excludes any profile that already exists in the `Swipe` table for `user_me`.
```typescript
const swipedProfileIds = await prisma.swipe.findMany({
  where: { swiperId: "user_me" },
  select: { swipedId: true },
});

const excludedIds = swipedProfileIds.map((s) => s.swipedId);

// Query candidate profiles excluding already swiped IDs
const candidates = await prisma.profile.findMany({
  where: {
    id: { notIn: excludedIds },
  },
  select: {
    id: true,
    name: true,
    age: true,
    photo: true,
    bio: true,
    location: true,
    interests: true,
    // CRITICAL: isPreSeededLike is OMITTED to guarantee secrecy
  },
  orderBy: { createdAt: "asc" },
  take: 40,
});
```

### 3.2 Processing Swipes (`POST /api/swipe`)
```typescript
// 1. Record the swipe atomically
await prisma.swipe.upsert({
  where: {
    swiperId_swipedId: {
      swiperId: "user_me",
      swipedId: targetUserId,
    },
  },
  update: { direction },
  create: {
    swiperId: "user_me",
    swipedId: targetUserId,
    direction,
  },
});

// 2. Check for mutual match if direction is LIKE
let isMatch = false;
let matchProfile = null;

if (direction === "LIKE") {
  const targetProfile = await prisma.profile.findUnique({
    where: { id: targetUserId },
  });

  if (targetProfile?.isPreSeededLike) {
    isMatch = true;
    await prisma.match.upsert({
      where: {
        userId_profileId: {
          userId: "user_me",
          profileId: targetUserId,
        },
      },
      update: {},
      create: {
        userId: "user_me",
        profileId: targetUserId,
      },
    });
    matchProfile = targetProfile;
  }
}
```

### 3.3 Fetching Matches (`GET /api/matches`)
```typescript
const matches = await prisma.match.findMany({
  where: { userId: "user_me" },
  include: {
    profile: {
      select: {
        id: true,
        name: true,
        age: true,
        photo: true,
        bio: true,
        location: true,
        interests: true,
      },
    },
  },
  orderBy: { matchedAt: "desc" },
});
```

---

## 4. Seeding Specifications (30+ Profiles)
The seeder inserts at least **32 diverse mock profiles**:
- **Distribution:** 16 female, 16 male/non-binary candidates.
- **Locations:** Real colleges and cities (e.g., Delhi University, IIT Bombay, St. Xavier's Mumbai, BITS Pilani, Ashoka University, Bangalore, Pune).
- **Interests:** High-relevance Gen-Z tags (e.g., Indie Rock, Specialty Coffee, Film Photography, Robotics, Trekking, UI Design, Anime, Clay Modeling).
- **Pre-seeded Likes:** Exactly **10 profiles** are flagged with `isPreSeededLike: true` strategically distributed across the deck (e.g. at positions 2, 4, 7, 10, 14, 18, 22, 25, 28, 31) so that matches occur at natural, rewarding intervals during live demo evaluation.
