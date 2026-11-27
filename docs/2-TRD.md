# Technical Requirements Document (TRD) — Coy Discover

## 1. System Architecture
Coy Discover is architected as a full-stack Next.js 16 application with React 19 App Router, server-side route handlers, SQLite persistence via Prisma ORM, and high-performance client animations via Framer Motion.

```
┌────────────────────────────────────────────────────────────────────────┐
│                          Client Layer (React 19)                       │
│  ┌───────────────────────┐  ┌────────────────────────────────────────┐ │
│  │ Mobile-first Viewport │  │ Framer Motion Gesture & Physics Engine │ │
│  │ (Navbar, Tabs, Modals)│  │ (Drag, Rotate, Exit Animation)         │ │
│  └───────────┬───────────┘  └───────────────────┬────────────────────┘ │
└──────────────┼──────────────────────────────────┼──────────────────────┘
               │  HTTP REST Requests              │
               ▼                                  ▼
┌────────────────────────────────────────────────────────────────────────┐
│                        Next.js API Route Handlers                      │
│   GET /api/feed       POST /api/swipe       GET /api/matches           │
│   POST /api/seed/reset                                                 │
└──────────────────────────────────┬─────────────────────────────────────┘
                                   │ Prisma Client (Singleton)
                                   ▼
┌────────────────────────────────────────────────────────────────────────┐
│                          Database (SQLite)                             │
│   Users Table           Swipes Table           Matches Table           │
└────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Technology Stack

| Layer | Technology | Version | Purpose |
| --- | --- | --- | --- |
| **Framework** | Next.js (App Router) | `16.4.6` | Unified frontend & backend with React Server Components |
| **UI Library** | React | `19.3.0` | Declarative UI rendering & state management |
| **Language** | TypeScript | `^5` | Strict static typing and contract safety |
| **Styling** | Tailwind CSS | `4.3.3` | Mobile-first utility CSS tokens |
| **Animations** | Framer Motion | `^14.14.0` | Touch gestures, spring physics, swipe rotation & exit |
| **Icons** | Lucide React | `^1.82.0` | UI iconography |
| **ORM** | Prisma | `^6.4.1` | Type-safe schema, migrations, queries |
| **Database** | SQLite | `file:./dev.db` | Zero-configuration local embedded persistent storage |
| **Validation** | Zod | `^4.6.7` | Runtime API payload schema validation |

---

## 3. API Contract Specifications

### 3.1 `GET /api/feed`
Retrieves profiles that the logged-in user has **not** yet swiped on.
- **Request:** `GET /api/feed`
- **Response:**
  ```json
  {
    "success": true,
    "data": [
      {
        "id": "cly123456",
        "name": "Priya Sharma",
        "age": 22,
        "photo": "https://images.unsplash.com/...",
        "bio": "Architecture undergrad. Coffee enthusiast and film photography.",
        "location": "Delhi University",
        "interests": ["Photography", "Design", "Coffee", "Indie Music"]
      }
    ]
  }
  ```
- **Privacy Security Enforcement:** The field `hasLikedUser` or `isPreSeededLiked` is **explicitly stripped** in SQL selection. The client never learns if a candidate has liked them.

### 3.2 `POST /api/swipe`
Records a user's swipe action and checks for mutual match.
- **Request Body:**
  ```json
  {
    "targetUserId": "cly123456",
    "direction": "LIKE" // or "PASS"
  }
  ```
- **Backend Logic:**
  1. Validate payload with Zod (`direction` must be `"LIKE"` or `"PASS"`).
  2. Upsert/create record in `Swipe` table (`swiperId = "user_me"`, `swipedId = targetUserId`).
  3. If `direction === "LIKE"`:
     - Check if target user has already liked `user_me` (either via an existing reciprocal Swipe record or pre-seeded like flag).
     - If true: Create a record in `Match` table. Return `{ success: true, isMatch: true, matchProfile: {...} }`.
     - If false: Return `{ success: true, isMatch: false }`.
  4. If `direction === "PASS"`: Return `{ success: true, isMatch: false }`.

### 3.3 `GET /api/matches`
Retrieves all mutual matches for the user.
- **Request:** `GET /api/matches`
- **Response:**
  ```json
  {
    "success": true,
    "data": [
      {
        "matchId": "match_987",
        "matchedAt": "2026-11-27T18:00:00Z",
        "profile": {
          "id": "cly123456",
          "name": "Priya Sharma",
          "age": 22,
          "photo": "https://...",
          "bio": "...",
          "location": "Delhi University",
          "interests": ["Photography", "Design"]
        }
      }
    ]
  }
  ```

### 3.4 `POST /api/seed/reset`
Utility endpoint for testing and live evaluation. Clears user swipes and restores initial pre-seeded profiles.

---

## 4. Mobile & Touch Handling Architecture
- **Framer Motion Gestures:**
  - `drag="x"` with drag constraints `left: -300, right: 300`.
  - Dynamic transform: `rotate` maps linearly from `x: [-200, 0, 200]` to `[-18deg, 0deg, 18deg]`.
  - Dynamic badge opacity: `likeOpacity` maps `x: [20, 100]` to `[0, 1]`; `nopeOpacity` maps `x: [-100, -20]` to `[1, 0]`.
  - Drag End Threshold: If `offset.x > 100` or `velocity.x > 500` -> Trigger **Like**. If `offset.x < -100` or `velocity.x < -500` -> Trigger **Pass**. Otherwise, spring return to center `(0, 0)`.

---

## 5. Security & Privacy Guarantees
1. **Double-Blind Secret Likes:**
   - Under no circumstances does `/api/feed` send incoming like flags.
   - Double-blind evaluation happens strictly on server in `POST /api/swipe`.
2. **Payload Validation:**
   - All client inputs are parsed via Zod to prevent SQL injection or schema distortion.
3. **Database Transactions:**
   - Swipes and match creations are executed in atomic Prisma `$transaction` blocks to prevent race conditions.
