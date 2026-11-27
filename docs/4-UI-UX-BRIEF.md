# UI/UX Design Brief — Coy Discover

## 1. Design Direction & Aesthetic
Coy Discover adopts a **mobile-first, premium, modern dating & discovery aesthetic** inspired by Tinder, Bumble, and Hinge, combined with Coy's private, thoughtful brand persona.

- **Look & Feel:** Clean, elevated, playful yet refined. Minimalist chrome with high-emphasis imagery and soft glassmorphism overlays.
- **Form Factor:** Optimized for 390px–430px mobile screens, framed elegantly inside a centered desktop container (`max-w-md mx-auto`) with a subtle mobile-device border on desktop monitors.

---

## 2. Color Palette & Tokens

| Token | Light Mode Value | Dark Mode Value | Usage |
| --- | --- | --- | --- |
| `--background` | `#ffffff` | `#090d16` | App background |
| `--card` | `#ffffff` | `#0f172a` | Card surface |
| `--primary` | `#0f172a` | `#f8fafc` | Primary buttons & text |
| `--like-brand` | `#10b981` (Emerald) | `#34d399` | Swipe Right / Match / Positive feedback |
| `--pass-brand` | `#f43f5e` (Rose) | `#fb7185` | Swipe Left / Pass / Negative feedback |
| `--accent-gold` | `#f59e0b` (Amber) | `#fbbf24` | Match stars & celebrations |
| `--muted` | `#f1f5f9` | `#1e293b` | Secondary pills & borders |
| `--text-muted` | `#64748b` | `#94a3b8` | Subtitles, location & timestamps |

---

## 3. Typography Hierarchy
- **Heading 1 (Card Names):** 24px–28px, Bold, tracking tight (`font-bold tracking-tight text-white`).
- **Subheading (Age, College):** 15px–17px, Medium (`font-medium text-white/90`).
- **Body (Bios):** 13px–14px, Regular, leading relaxed (`text-sm leading-relaxed text-zinc-200`).
- **Tags & Pills (Interests):** 11px–12px, Semibold, uppercase/capitalized (`text-xs font-medium rounded-full bg-white/20 backdrop-blur-sm text-white`).
- **Action Stamps (LIKE / NOPE):** 28px–32px, Black, uppercase, heavy border, rotated 12deg.

---

## 4. Component Styles & Physics

### 4.1 Profile Card
- **Aspect Ratio:** `3/4` or `4/5` with `h-[520px] sm:h-[560px]` fixed or flex height.
- **Corner Radius:** `rounded-3xl` (`24px`).
- **Imagery:** High quality cover image with double gradient overlay:
  - Top: Subtle dark vignette for status bar readability.
  - Bottom: Deep dark-gradient overlay (`from-black/90 via-black/40 to-transparent`) for text legibility.
- **Tags:** Horizontal wrap of semi-transparent interest badges (e.g. `🎬 Cinema`, `☕ Specialty Coffee`, `🌿 Hiking`).

### 4.2 Framer Motion Swipe Physics
- **Drag Axis:** `drag="x"`.
- **Drag Elasticity:** `0.7`.
- **Rotation Formula:** `rotate = (dragX / 300) * 18` deg.
- **Spring Transition:**
  ```typescript
  {
    type: "spring",
    stiffness: 350,
    damping: 25
  }
  ```
- **Exit Animation:**
  - Swipe Right: `{ x: 500, opacity: 0, rotate: 20 }`
  - Swipe Left: `{ x: -500, opacity: 0, rotate: -20 }`

### 4.3 Desktop Floating Action Bar
Centered floating cluster below card:
- **Pass Button:** Circular 56px, white/dark surface, rose shadow, `X` icon, scale down on tap `0.92`.
- **Details Toggle Button:** Circular 44px, subtle gray surface, `Info` icon.
- **Like Button:** Circular 64px, emerald accent or gradient, heart icon, scale down on tap `0.92`.

### 4.4 "It's a Match!" Celebration Screen
- Full-screen modal overlay with radial gradient glow.
- Overlapping glowing circular profile images with heart ping effect.
- Animated staggered text entrance with spring bounce.
- Primary CTA button: Vibrant gradient background with shine effect.

---

## 5. Responsive Behavior
- **Mobile (< 640px):** Full viewport width, bottom navigation fixed with safe-area padding (`pb-safe`). Native touch drag feels identical to an iOS/Android native app.
- **Desktop (>= 640px):** Framed inside a sleek iPhone-proportioned chassis (`max-w-[420px]`) centered on page with soft outer shadow, providing a realistic native preview. Desktop buttons allow 1-click liking/passing.
