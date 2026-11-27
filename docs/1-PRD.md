# Product Requirements Document (PRD) — Coy Discover

## 1. App Overview
**App Name:** Coy Discover  
**One-Line Pitch:** A mobile-first, swipe-based discovery tab with double-blind mutual matching that preserves Coy's core promise: complete confidentiality until a match is mutual.

---

## 2. Target Users
- **Primary Audience:** College students and young adults seeking low-pressure, high-agency social and romantic discovery.
- **User Personas:**
  - *Alex (21, University Student):* Wants to discover campus peers with shared interests without the awkwardness or anxiety of public like counts or unreciprocated outreach.
  - *Sam (23, Recent Graduate):* Uses mobile devices on the go; values snappy, smooth gestures, clear visual feedback, and total privacy until a mutual connection occurs.

---

## 3. Problem Statement
Traditional discovery mechanisms are either:
1. **Public or Asymmetrical:** Exposing who liked whom creates social anxiety and destroys the playful "coyness" of meeting new people.
2. **Clunky & High-Effort:** Long directory lists and filters make discovering peers tedious rather than fun and intuitive.

**The Solution:** A mobile-first swipe deck inside Coy's app where users make quick intuitive choices (Like vs. Pass). Likes remain 100% confidential. Only mutual likes reveal identities and create a celebration moment.

---

## 4. User Roles & Authentication
- **User Role:** Single logged-in user (`user_me`).
- **Auth Model:** Per assignment specification, no external authentication or login flow is required. The system assumes a single active user session to allow friction-free evaluation and testing.

---

## 5. Main Features & Requirements
1. **App Layout & Tab Bar:**
   - Persistent tab navigation featuring a placeholder blank **"Home"** tab and the active **"Discover"** tab.
   - Quick switcher or dedicated view for **"Matches"**.
2. **Swipe Discovery Experience:**
   - Show one profile card at a time with layered card peek underneath.
   - Mobile touch drag gestures: swipe right to like, swipe left to pass.
   - Desktop control buttons: dedicated Pass and Like buttons (plus optional info toggle).
   - Dynamic visual badges on cards during drag: green "LIKE" badge on right drag, red "NOPE/PASS" badge on left drag.
   - Strict card deduplication: a profile that has been swiped on (liked or passed) **must never appear again**.
   - Friendly empty state when all profiles have been swiped.
3. **Double-Blind Matching Engine:**
   - A match occurs **only** when both users like each other.
   - Immediate "It's a Match!" celebration screen with photos of both users and CTA to keep swiping or view matches.
   - **Core Privacy Guarantee:** The backend never reveals who liked the user unless the user also likes them back.
4. **Mutual Matches View:**
   - Dedicated list/grid of all mutual matches.
   - Displays avatar, name, age, college/city, mutual interests, and timestamp of match.
5. **Data Persistence:**
   - All swipes and matches must persist across page reloads using SQLite.
6. **Demo & Seeding Requirements:**
   - 30+ diverse, realistic mock profiles with names, ages, photos, short bios, college/city, and interests.
   - Approximately 8–10 seeded profiles must have already "liked" the logged-in user in the database so that matches trigger reliably during evaluation demos.
   - Admin/demo reset button to re-seed or clear swipe history for testing.

---

## 6. User Stories
| As a... | I want to... | So that... |
| --- | --- | --- |
| User | Drag profile cards left or right | I can intuitively decide whether I'm interested. |
| User | See dynamic feedback (LIKE/NOPE stamps) while dragging | I have clear confirmation of my action before releasing. |
| User | Use desktop action buttons | I can enjoy the experience even without a touchscreen. |
| User | Have my swipes remembered after refreshing | I never see profiles I already evaluated. |
| User | Be surprised by a match modal only upon mutual like | My privacy and the other user's privacy are protected. |
| User | View my Matches tab | I can review everyone I have mutually matched with. |
| Reviewer | Reset the feed and mock data | I can test different swipe combinations repeatedly. |

---

## 7. Success Metrics
- **Zero Card Duplication:** 0% occurrence of previously swiped cards in the active feed.
- **Zero Data Leakage:** 0% exposure of incoming likes in the network response payloads before mutual match.
- **Smooth Animation Performance:** 60 FPS transitions during drag and card exit.
- **Persistence:** 100% data retention across page refreshes and browser restarts.

---

## 8. MVP Scope & Version 1 Boundary
### Included in MVP (Version 1):
- Next.js App Router mobile-first interface.
- 30+ pre-seeded SQLite profiles with ~10 pre-liked profiles.
- Framer Motion touch drag + desktop buttons.
- Next.js API routes (`GET /api/feed`, `POST /api/swipe`, `GET /api/matches`).
- "It's a match!" modal celebration.
- Persistent Matches tab view.
- Demo Reset / Re-seed action.

### Excluded from Version 1 (Post-MVP):
- Real-time instant messaging / chat threads.
- OAuth / Multi-user login.
- GPS radius-based distance filtering.
- Profile picture uploads or multi-photo carousel.
