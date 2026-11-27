# App Flow & User Journey Document — Coy Discover

## 1. High-Level Navigation Structure
Coy Discover provides a persistent navigation bar with three primary states:
1. **Home Tab:** Placeholder tab (blank / Coy home placeholder per assignment guidelines).
2. **Discover Tab:** Primary swipe-based profile discovery feed.
3. **Matches View:** Accessible via header icon/counter or navigation switcher showing mutual connections.

```
                      ┌──────────────────────┐
                      │    Main App Shell    │
                      └──────────┬───────────┘
                                 │
         ┌───────────────────────┼────────────────────────┐
         ▼                       ▼                        ▼
┌──────────────────┐   ┌───────────────────┐    ┌──────────────────┐
│     Home Tab     │   │   Discover Tab    │    │   Matches View   │
│  (Coy Placeholder│   │  (Active Swipe)   │    │ (Mutual Connects)│
└──────────────────┘   └─────────┬─────────┘    └──────────────────┘
                                 │
           ┌─────────────────────┴─────────────────────┐
           ▼                                           ▼
┌───────────────────────┐                   ┌───────────────────────┐
│     Profile Card      │                   │      Empty State      │
│ (Swipe Right: LIKE)   │                   │ ("All Caught Up")     │
│ (Swipe Left:  PASS)   │                   │ (Reset / View Matches)│
└──────────┬────────────┘                   └───────────────────────┘
           │
           │ If Mutual Like Triggered
           ▼
┌───────────────────────┐
│ "It's a Match!" Modal │
│ (Photos, CTA Buttons) │
└───────────────────────┘
```

---

## 2. Detailed Screen States & Interactions

### Screen A: Discover Tab (Active Feed)
- **Top Bar:** Coy Discover branding + Match count badge (e.g. `🔥 4 Matches`) with click action to switch to Matches view.
- **Card Deck:**
  - Front Card: High-resolution portrait photo, subtle gradient overlay, Name, Age, College/City, Interests badges, Short Bio, expandable details toggle.
  - Peek Card: Slightly scaled-down card behind the front card (`scale: 0.95`, `y: 8px`) giving physical depth.
- **Visual Feedback on Drag:**
  - When dragged right: Green floating badge with checkmark and `"LIKE"` text fades in proportionally.
  - When dragged left: Rose floating badge with cross and `"NOPE"` text fades in proportionally.
- **Desktop Action Controls:**
  - Floating round buttons below card:
    - Pass Button (Cross icon, rose hover ring).
    - Info / Expand Button (Chevron or info icon to expand bio/interests).
    - Like Button (Heart / Sparkle icon, emerald hover ring).

### Screen B: Swipe Transition & Feedback
1. **Swipe Right (Like):**
   - Card slides off screen to the right with spring physics.
   - Client sends `POST /api/swipe` with `{ direction: "LIKE" }`.
   - Card removed from local deck; peek card animates to active position.
   - If response `isMatch === true`, trigger **Screen C**.
2. **Swipe Left (Pass):**
   - Card slides off screen to the left.
   - Client sends `POST /api/swipe` with `{ direction: "PASS" }`.
   - Card removed from local deck; next card smoothly promotes.

### Screen C: "It's a Match!" Celebration Modal
- **Trigger:** Immediate upon receiving `isMatch: true` from `/api/swipe`.
- **Visual Presentation:**
  - Darkened backdrop blur (`backdrop-blur-md bg-black/70`).
  - Animated celebration header: *"It's a Match!"* with confetti / sparkles.
  - Dual Avatar Overlap: The user's photo on the left, matched profile photo on the right with a glowing mutual badge in center.
  - Copy: *"You and [Name] have liked each other. The secret is out!"*
- **Actions:**
  - Primary Button: *"View in Matches"* (Navigates directly to Matches view).
  - Secondary Button: *"Keep Swiping"* (Dismisses modal and returns to Discover feed).

### Screen D: Feed Empty State
- **Trigger:** When all available profiles in `/api/feed` have been swiped.
- **UI Elements:**
  - Friendly illustration / icon (`Compass` or `InboxCheck`).
  - Heading: *"You've caught up with everyone!"*
  - Subtext: *"No more profiles in your area right now. Check back later or view your mutual matches."*
  - CTA 1: *"View Matches"* (shows list of current connections).
  - CTA 2: *"Reset Demo Feed"* (re-seeds or clears swipes so reviewers can test again).

### Screen E: Matches View
- **Header:** *"Mutual Matches"* with total count.
- **Grid / List:**
  - Each item shows circular avatar, name, age, city/college, mutual interests pills, and relative match time (e.g. *"Just now"* or *"Today"*).
  - Clicking any match card opens a full profile drawer with bio and details.
  - Empty State for Matches: *"No matches yet. Keep discovering to find mutual likes!"*

### Screen F: Home Tab (Placeholder)
- **UI Elements:**
  - Centered clean card: *"Home Tab (Coy Placeholder)"*.
  - Explanatory note: *"As per assignment specification, Coy's existing home experience is kept as a placeholder. All discovery features reside in the Discover tab."*
  - Button: *"Go to Discover"*.
