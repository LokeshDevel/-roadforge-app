# AI Roadmap Generator — Product Requirements Document

**Version:** 1.0  
**Date:** April 2026  
**Author:** Loki  
**Status:** Ready for Development

---

## 📊 Project Overview

| Field | Detail |
|---|---|
| App Name | RoadForge |
| Tagline | "Your goal. Your path. Built by AI." |
| Platform | Web app (desktop-first, responsive) |
| AI Engine | Google Gemini API (free tier) |
| Auth | Firebase Auth (Google login) |
| Target Launch | 4 weeks from kickoff |
| Primary Goal | Acquire real users; portfolio-quality product |

---

## 🎯 Product Vision

RoadForge takes a student's learning goal (e.g. "Become a Java Full Stack Developer") and generates a structured, Gantt-style weekly roadmap — complete with topics, mini-projects, deadlines, and curated learning resources — powered by Gemini. Students stop wasting time planning and start learning with a clear, visual path forward.

**Core problem it solves:** Students know *what* they want to learn but not *how* to structure the journey. Generic YouTube playlists and Google searches leave them lost, overwhelmed, or inconsistent. RoadForge gives them a personalised, actionable roadmap in under 30 seconds.

---

## 👤 Target User

**Primary persona: "The Ambitious Student"**

- Age: 18–24, college student or recent grad
- Goal: Land their first dev job or crack an internship
- Pain points:
  - Doesn't know where to start after choosing a tech stack
  - Loses motivation within 2 weeks without a structured plan
  - Can't afford paid courses or bootcamps
  - Gets overwhelmed by roadmap.sh (too much info, no personalisation)
- Device: Laptop (Chrome), occasionally mobile
- Technical level: Beginner to intermediate

---

## ✨ Core Features

### Feature 1 — Google Authentication
- Login via Firebase Auth (Google OAuth only)
- On first login: redirect to Goal Input screen
- On return login: redirect to Dashboard showing saved roadmaps
- Store: `uid`, `displayName`, `email`, `photoURL`, `createdAt`

### Feature 2 — Goal Input Form
Three fields, all required:
1. **Learning goal** — free-text input, max 120 chars. Placeholder: `e.g. Become a Java Full Stack Developer`
2. **Timeline** — dropdown: 4 weeks / 8 weeks / 12 weeks / 16 weeks / 6 months
3. **Hours per week** — dropdown: 5 hrs / 10 hrs / 15 hrs / 20 hrs / 30+ hrs

Submit button label: **"Generate Roadmap"**. Disabled until all 3 fields filled.

### Feature 3 — Gemini Roadmap Generation
On submit, send a structured prompt to Gemini 1.5 Flash (free tier) requesting JSON output with this schema:

```json
{
  "title": "string",
  "total_weeks": number,
  "phases": [
    {
      "phase_name": "string",
      "weeks": "string (e.g. Week 1–3)",
      "week_start": number,
      "week_end": number,
      "color": "string (hex)",
      "topics": ["string"],
      "project": "string",
      "resources": [
        { "title": "string", "url": "string", "type": "video|docs|article" }
      ]
    }
  ]
}
```

- Target: 4–6 phases per roadmap
- Each phase has 2–5 topics, 1 mini-project, 2–4 resources
- Generation time target: under 8 seconds
- Show animated loading state ("Forging your roadmap...") during generation
- On error: show inline error with "Try Again" button

### Feature 4 — Gantt Timeline View
The primary roadmap display:
- Horizontal bar chart, one row per phase
- X-axis: week numbers (Week 1 → Week N)
- Each bar labelled with phase name inside the bar
- Bar color: use `color` field from Gemini response (Gemini assigns distinct hex values per phase)
- Bar width proportional to duration
- Clicking a bar opens a Side Panel (Feature 5)
- Fixed header shows roadmap title and total duration

### Feature 5 — Phase Side Panel
Slides in from the right on bar click. Contains:
- Phase name + week range
- Topic list (bullet points)
- Mini-project card: project title with a small "build" icon
- Resources list: each resource shows title, type badge (video / docs / article), and a clickable external link
- Close button (X) top-right

### Feature 6 — Roadmap Dashboard
After login, users land here. Shows:
- Grid of roadmap cards (max 10 saved roadmaps per user)
- Each card: roadmap title, goal text, total weeks, date created, "View" button
- "New Roadmap" button top-right
- Empty state if no roadmaps: illustration + "Create your first roadmap" CTA

### Feature 7 — Regenerate
On the Gantt view, a "Regenerate" button in the top bar:
- Opens a modal confirming: "This will replace your current roadmap. Your goal and settings stay the same."
- Buttons: "Cancel" | "Regenerate"
- On confirm: re-runs Gemini generation with same inputs, overwrites saved data
- Does NOT allow editing individual weeks — full regeneration only

### Feature 8 — Share Link
- Each roadmap gets a unique public URL: `roadforge.app/r/{roadmapId}`
- Share button on Gantt view copies URL to clipboard, shows "Link copied!" toast
- Public view is read-only (no login required to view someone's shared roadmap)
- Shared view shows full Gantt + side panel but no edit/regen controls

---

## 📱 Screen Inventory

| # | Screen Name | Route | Auth Required |
|---|---|---|---|
| 1 | Landing Page | `/` | No |
| 2 | Google Login | `/login` | No |
| 3 | Dashboard | `/dashboard` | Yes |
| 4 | Goal Input | `/new` | Yes |
| 5 | Generating (loading) | `/new` (state) | Yes |
| 6 | Gantt View | `/roadmap/:id` | Yes |
| 7 | Public Share View | `/r/:id` | No |

---

## 🔄 Key User Flows

### Flow A — First-time user creates a roadmap
1. User visits `/`
2. Clicks "Get Started Free"
3. Redirected to `/login` → clicks "Continue with Google"
4. Firebase Auth completes → user created in Firestore
5. Redirected to `/new` (Goal Input screen)
6. Fills in goal, timeline, hours/week
7. Clicks "Generate Roadmap"
8. Loading screen shows ("Forging your roadmap...")
9. Gemini returns JSON → saved to Firestore under `users/{uid}/roadmaps/{id}`
10. Redirected to `/roadmap/{id}` — Gantt view renders
11. User clicks a phase bar → Side Panel opens
12. User views topics, project, resources

### Flow B — Returning user
1. User visits `/` or `/dashboard`
2. Firebase auto-login (session persists) → redirected to `/dashboard`
3. Sees their saved roadmaps
4. Clicks "View" on any card → Gantt view
5. Or clicks "New Roadmap" → Goal Input

### Flow C — Share a roadmap
1. On Gantt view, user clicks "Share"
2. Public URL copied to clipboard
3. Toast: "Link copied!"
4. Anyone with the link can open `/r/{id}` and view the roadmap read-only

### Flow D — Regenerate
1. On Gantt view, clicks "Regenerate"
2. Confirmation modal appears
3. User confirms → loading state
4. New roadmap replaces old one in Firestore
5. Gantt view re-renders with new data

---

## 📊 Success Metrics

| Metric | Target (Month 1) |
|---|---|
| Registered users | 100 |
| Roadmaps generated | 250 |
| Return visits (user opens app 2+ times) | 40% of registered users |
| Shared roadmap links clicked | 50 unique opens |
| Gemini API error rate | < 5% |
| Average generation time | < 8 seconds |
| Bounce rate on landing page | < 60% |

---

## 🚫 Out of Scope (MVP)

These are explicitly NOT being built in v1:

- AI chat / follow-up questions about the roadmap
- Progress tracking (marking topics complete)
- Email notifications or reminders
- Mobile app (iOS/Android)
- Custom manual editing of individual weeks
- Community features (likes, comments, public feed)
- Multiple roadmaps in parallel view
- Roadmap templates library
- Paid tier / subscription
- OAuth providers other than Google

---

## 🎯 Development Phases

### Phase 1 — Foundation (Days 1–5)
- Firebase project setup (Auth + Firestore)
- React app scaffold (Vite + React + React Router)
- Landing page
- Google login flow
- Firestore user creation on first login

### Phase 2 — Core Generation (Days 6–12)
- Goal Input form with validation
- Gemini API integration (prompt engineering + JSON parsing)
- Loading state UI
- Save roadmap to Firestore
- Basic Gantt chart render (plain bars, no interactions)

### Phase 3 — Gantt & Side Panel (Days 13–18)
- Full Gantt view with proportional bars + colors
- Clickable bars → Side Panel
- Side panel with topics, project, resources
- External resource links

### Phase 4 — Dashboard & Regenerate (Days 19–22)
- Dashboard with roadmap cards
- New Roadmap button
- Regenerate flow + confirmation modal

### Phase 5 — Share + Polish (Days 23–28)
- Public share URL + read-only view
- Copy-to-clipboard + toast
- Dark theme polish, responsive tweaks
- Error states, empty states
- Deploy to Vercel

### Buffer (Days 29–30)
- Bug fixes, user feedback from 2–3 test users

---

## 🔐 Privacy & Safety

- Google login only — no passwords stored
- Firestore security rules: users can only read/write their own roadmaps
- Public share roadmaps are read-only — no user data exposed in public view
- Gemini API key stored in `.env` server-side (Vercel env vars) — never in client bundle
- No analytics that track personally identifiable info in v1
- No data sold or shared with third parties

---

## ✅ Definition of Done

The MVP is complete when ALL of the following are true:

- [ ] A new user can sign in with Google and land on the dashboard
- [ ] A user can input a goal, timeline, and hours/week and receive a Gantt roadmap in under 10 seconds
- [ ] The Gantt view renders correctly with phase bars, labels, and correct proportions
- [ ] Clicking a bar opens a side panel with topics, project, and ≥2 working resource links
- [ ] Up to 10 roadmaps are saved per user and visible on the dashboard
- [ ] Regenerate replaces the current roadmap with a new Gemini generation
- [ ] Share link opens a read-only public view with no login required
- [ ] Gemini errors show a user-friendly message with a retry option
- [ ] App is deployed on Vercel and accessible via public URL
- [ ] Works on Chrome desktop at 1280px+ width without layout breakage

---

## 🎨 Design System

### Theme
Dark, terminal-inspired with neon accent lines. Think "VS Code meets mission control."

### Color Palette
| Token | Value | Usage |
|---|---|---|
| `--bg-base` | `#0d0f14` | Page background |
| `--bg-surface` | `#161921` | Cards, panels |
| `--bg-elevated` | `#1e2230` | Modals, dropdowns |
| `--border` | `#2a2f3d` | Borders, dividers |
| `--accent` | `#4fffb0` | Primary CTA, highlights |
| `--accent-dim` | `#1a4d38` | Accent backgrounds |
| `--text-primary` | `#e8eaf0` | Body text |
| `--text-secondary` | `#7a8099` | Muted labels |
| `--text-tertiary` | `#4a5068` | Placeholders |
| `--danger` | `#ff4f6b` | Errors |
| `--warning` | `#ffb347` | Warnings |

### Typography
- **Display / Headings:** `Space Mono` (Google Fonts) — monospace feel, techy
- **Body / UI:** `DM Sans` (Google Fonts) — clean, readable
- Heading sizes: h1 32px / h2 24px / h3 18px / h4 14px uppercase tracked
- Body: 15px, line-height 1.65

### Component Specs
- **Buttons (primary):** bg `--accent`, text `#0d0f14`, 8px radius, 12px 24px padding, font-weight 600
- **Buttons (ghost):** border 1px `--border`, text `--text-secondary`, same radius/padding
- **Input fields:** bg `--bg-elevated`, border `--border`, focus border `--accent`, 8px radius, 14px 16px padding
- **Cards:** bg `--bg-surface`, border `--border`, 12px radius, 20px padding
- **Toast notifications:** bottom-right, 320px wide, 4px left border in `--accent`
- **Gantt bars:** height 44px, 6px radius, text inside bars in `#0d0f14` font-weight 600, 13px
- **Side panel:** 400px wide, slides in 250ms ease, bg `--bg-surface`, full-height, border-left `--border`

### Iconography
Use `lucide-react` — consistent stroke weight, matches dark techy aesthetic.

### Motion
- Page transitions: 150ms fade
- Side panel: 250ms slide-in from right (`transform: translateX`)
- Loading bar on Gantt skeleton: CSS shimmer animation
- Toast: 300ms slide-up, auto-dismiss after 3 seconds

---

*PRD v1.0 — RoadForge — Built for real users, built to ship.*
