# Product Feature Suggestions — Coy Discover

> **Context:** This document proposes two new product features for Coy Discover beyond the current MVP scope. Each feature is grounded in a real user problem observed in the dating/social-discovery space and is designed to extend Coy's core promise of confident, low-anxiety discovery.

---

## Feature 1: Interest-Based Ice-Breakers (Auto-Prompted First Message)

### Description
When a mutual match occurs, Coy automatically surfaces a contextually relevant **conversation starter** drawn from the two users' shared interest tags. Instead of a blank chat window (the most common source of post-match drop-off), users see a playful, AI-generated or template-driven prompt like _"You're both into bouldering 🧗 — who's the better climber?"_ alongside the standard match celebration screen.

### Why It Is Required
Post-match engagement is the single biggest drop-off point in social discovery apps. Users match, feel elated for 30 seconds, then stall because starting a conversation from zero is socially uncomfortable — especially for introverted users. The feature directly addresses this without requiring any new information from the user (it re-uses the existing `interests[]` array already on every profile).

### User Problem Addressed
> _"I matched with someone, but I didn't know what to say and ended up saying nothing."_

The current Coy MVP creates the moment of mutual discovery beautifully, then leaves users with a cold slate. Research from Hinge (2022 Dating Intelligence Report) shows that matches with a conversation prompt attached convert to actual conversations at **3× the rate** of blank matches.

### Expected Benefit
| Metric | Expected Impact |
|--------|----------------|
| Match → first message conversion | +50–70 % |
| Average session time post-match | +40 % |
| User-reported anxiety about messaging | Reduced significantly |
| Retention (Day 7) | +15–20 pp |

### Implementation Path (MVP+1)
1. Extend the `Match` model with a `iceBreaker: String?` field populated at match-creation time.
2. In `recordSwipeService`, when a match is created, compute `sharedInterests = intersect(user.interests, target.interests)`. Select one at random and render it through a small template bank (no LLM required for v1).
3. Return `iceBreaker` in the `POST /swipe` match payload and display it on the Match Celebration screen.
4. Zero new external dependencies; pure SQLite + existing Prisma schema extension.

---

## Feature 2: Invisible Mode / Coy Score (Engagement Timing Transparency)

### Description
Introduce an optional **"Coy Mode"** toggle in user settings. When enabled, the user's profile is shown to others but the user's own activity (how often they open the app, their last-seen signal) is **completely invisible** to anyone — including matches. In parallel, surface a lightweight internal **Coy Score** (visible only to the user) that reflects their recent activity and suggests the best times to browse for fresh profiles, powered by aggregated anonymised data about when other users on campus / in the city are most active.

### Why It Is Required
Two distinct pain points are solved here:

1. **Surveillance anxiety:** Many users — particularly women and introverted users — do not open dating apps because they fear being watched or judged for how "online" they are. Invisible Mode removes this friction entirely and aligns with Coy's core promise of privacy-first discovery.
2. **Feed freshness frustration:** A common complaint in niche/campus apps is that after a few days the feed feels stale. The Coy Score nudge ("High activity on campus right now 🔥 — good time to browse!") drives users back into the app at peak moments without spammy push notifications.

### User Problem Addressed
> _"I don't want to seem desperate by being 'always online', but I also miss good matches because I open the app at the wrong time."_

### Expected Benefit
| Metric | Expected Impact |
|--------|----------------|
| Female user sign-up conversion | +20–30 % |
| DAU/MAU ratio | +10–15 pp |
| "Stale feed" negative reviews | −60 % |
| Push notification opt-out rate | −25 % (replaced by in-app nudge) |

### Implementation Path (MVP+1)
1. Add `invisibleMode: Boolean @default(false)` to the `User` schema; strip `lastSeen` from all API responses when this flag is set.
2. Build a lightweight **activity histogram**: on each `GET /feed` call, record an anonymised hourly bucket count in a `ActivityHeat` table (`hour: Int`, `dayOfWeek: Int`, `count: Int`). No PII stored.
3. Surface the Coy Score as a simple badge on the Discover tab header: "🔥 Peak time" / "😴 Quiet now" derived from the current-hour bucket vs. the weekly average.
4. The activity-invisible guarantee is enforced server-side: `formatProfile()` already whitelist-strips fields; simply never add `lastSeen` to the whitelist.

---

## Summary

| | Feature 1: Ice-Breaker Prompts | Feature 2: Invisible Mode / Coy Score |
|---|---|---|
| **User Problem** | Post-match conversational paralysis | Surveillance anxiety + feed staleness |
| **Core Value Reinforced** | Effortless connection | Privacy-first, low-anxiety discovery |
| **Complexity** | Low — template bank + intersect | Medium — schema flag + heat table |
| **Privacy Risk** | None | Low (fully anonymised aggregates) |
| **Business Impact** | Retention, DAU | Sign-up conversion, engagement |
| **Dependencies Added** | None | None |
