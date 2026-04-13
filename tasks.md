# RoadForge — Development Tasks

## Phase 1 — Foundation (Days 1–5)

- [x] **Task 1.1**: Scaffold Vite + React project. Install dependencies (react-router-dom, firebase, lucide-react, react-hot-toast). Set up /src folder structure.
- [x] **Task 1.2**: Create design system — global.css with all CSS custom properties (colors, typography, spacing) from PRD.
- [x] **Task 1.3**: Build Landing Page (`/`) — hero section, CTA button, animated design, premium dark theme.
- [x] **Task 1.4**: Set up Firebase config (`src/lib/firebase.js`) with placeholder env vars.
- [x] **Task 1.5**: Build Auth system — `src/lib/auth.js` helpers + `AuthContext`. Google sign-in.
- [x] **Task 1.6**: Build Login Page (`/login`) — Google sign-in button, redirect logic.
- [x] **Task 1.7**: Create `src/lib/firestore.js` — `createUserDocument()` on first login.
- [x] **Task 1.8**: Scaffold all route-level page components as stubs (Dashboard, NewRoadmap, GanttView, PublicView) + routing setup.

## Phase 2 — Core Generation (Days 6–12)

- [x] **Task 2.1**: Build Goal Input Form (`/new`) — three fields, validation, disabled submit state.
- [x] **Task 2.2**: Create `/api/generate.js` Vercel serverless function — Gemini integration with prompt engineering.
- [x] **Task 2.3**: Build `src/lib/api.js` — `generateRoadmap()` client function, error handling.
- [x] **Task 2.4**: Build Loading State UI — "Forging your roadmap..." animated text + shimmer skeleton.
- [x] **Task 2.5**: Wire form submit → API → save to Firestore → redirect to Gantt view.

## Phase 3 — Gantt View & Side Panel (Days 13–18)

- [x] **Task 3.1**: Build GanttView page — fetch roadmap from Firestore, render title + header.
- [x] **Task 3.2**: Build GanttBar component — pure CSS bars, proportional widths, phase colors.
- [x] **Task 3.3**: Build full Gantt grid — X-axis week numbers, rows per phase.
- [x] **Task 3.4**: Build PhasePanel (Side Panel) — slide-in from right, topics, project, resources.
- [x] **Task 3.5**: Add Share button — copy URL to clipboard, toast notification.

## Phase 4 — Dashboard & Regenerate (Days 19–22)

- [x] **Task 4.1**: Build Dashboard page (`/dashboard`) — roadmap cards grid, empty state.
- [x] **Task 4.2**: Build RoadmapCard component — title, goal, weeks, date, View button.
- [x] **Task 4.3**: Build Regenerate flow — button, confirmation modal, re-generation.

## Phase 5 — Share + Polish (Days 23–28)

- [x] **Task 5.1**: Build PublicView page (`/r/:id`) — read-only Gantt view, no auth required.
- [x] **Task 5.2**: Error state components — inline errors, retry buttons, 404 states.
- [x] **Task 5.3**: Responsive polish — tablet layout, horizontal scroll for Gantt on narrow screens.
- [x] **Task 5.4**: Final design pass — verify all tokens applied, typography, animations.
