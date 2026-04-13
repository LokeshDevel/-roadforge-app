ROADFORGE
Technical Requirements Document
"Your goal. Your path. Built by AI."
Version 1.0   ·   April 2026   ·   Author: Loki   ·   Stack: Vite + React + Firebase + Gemini


01  📊  Document Overview
This TRD is the single source of truth for building RoadForge with AI coding tools (Claude, Cursor, v0.dev, Bolt). Every field name, endpoint name, and library name is exact and should be used verbatim when prompting AI tools.

Constraints Summary
Google AI Studio account only (free tier, non-billing) — no Firebase console yet, no Vercel account yet
Timeline: 4 weeks, ~2–3 hrs/day (~60 hrs total)
Budget: $0/month hard cap for first 1,000 users
Offline: Firestore offline persistence for read-only roadmap viewing
Gemini called from React client (faster build; key must be in Vercel env var and proxied via serverless function — see §7)
Gantt chart: pure CSS/div bars (no chart library — full design control, AI generates reliably, zero bundle cost)


02  🏗️  System Architecture
Component Diagram
Text representation of the full data flow:


Data Flow — Roadmap Generation
User submits goal form in React SPA
React POSTs to /api/generate (Vercel serverless function)
Serverless function builds Gemini prompt, calls Gemini 1.5 Flash API with GEMINI_API_KEY env var
Gemini returns JSON → serverless validates schema → returns to client
React saves roadmap document to Firestore users/{uid}/roadmaps/{roadmapId}
React reads saved document and renders Gantt view

⚑  The Vercel serverless function is the ONLY place the Gemini API key lives. It is never sent to the browser. This is a thin proxy — the function has no database access.


03  🛠️  Technology Stack

Packages to Install (exact npm names)
react-router-dom
firebase
lucide-react
react-hot-toast
@google/generative-ai  ← serverless function only, not client bundle

⚠  Do NOT install @google/generative-ai in the React client bundle. It must stay inside the /api/generate Vercel function to keep the API key server-side.


04  🗄️  Database Schema
Firestore Collections
⚑  Firebase project: Spark (free) plan. Enable Firestore in Native mode. Region: us-central1 (lowest latency for global free tier).

Collection: users
Path: users/{uid}


Sub-collection: roadmaps
Path: users/{uid}/roadmaps/{roadmapId}


Phase Object Schema (inside phases array)

Resource Object Schema (inside resources array)

Firestore Security Rules
Paste these verbatim into Firestore console → Rules tab:

rules_version = '2';

service cloud.firestore {

  match /databases/{database}/documents {

    match /users/{uid} {

      allow read, write: if request.auth != null && request.auth.uid == uid;

      match /roadmaps/{roadmapId} {

        allow read: if true;  // public share links

        allow write: if request.auth != null && request.auth.uid == uid;

      }

    }

  }

}


05  🔌  API Design
RoadForge has one serverless endpoint. All Firestore operations are performed directly from the React client using the firebase SDK (no REST API needed).

Serverless Function: POST /api/generate

Request Body

Success Response (200)

Error Responses

Client-Side Firestore Operations

⚑  For getPublicRoadmap, the roadmapId URL param must encode the owner uid. Approach: store the public URL as /r/{uid}_{roadmapId} so the client can split on '_' to extract both values.


06  🔒  Security & Rate Limiting

⚠  The free Google AI Studio key has a quota of 15 requests/minute and 1,500 requests/day on Gemini 1.5 Flash. At 20 req/hr per IP limit, a single power user cannot exhaust the daily quota alone. Monitor usage in AI Studio console.


07  🤖  AI Integration
Model

Prompt Engineering
The prompt sent to Gemini from /api/generate.js must be deterministic and schema-locked. Use this exact structure:

SYSTEM ROLE: You are an expert learning path designer.


Create a structured learning roadmap for:

Goal: {goal}

Timeline: {timeline}

Hours per week available: {hoursPerWeek}


Return ONLY valid JSON matching this exact schema. No explanation.

4–6 phases. Each phase: 2–5 topics, 1 mini-project, 2–4 real resources.

Assign a distinct hex color per phase (use a professional palette, avoid red).

Resources must have real URLs (YouTube, MDN, docs.oracle.com, etc).

JSON Validation on Server
Verify response is parseable JSON (wrap in try/catch)
Verify phases is an array with length 4–6
Verify each phase has: phase_name (string), week_start (number), week_end (number), color (string starting with #), topics (array), project (string), resources (array)
If validation fails: throw PARSE_ERROR — client shows retry UI

Fallback Strategy


08  🚀  Deployment Strategy
One-time Setup Steps
Complete in order before first deploy:

Create Firebase project: console.firebase.google.com → 'Add project' → disable Google Analytics (not needed)
Enable Firestore: Firebase console → Firestore Database → Create → Native mode → us-central1
Enable Auth: Firebase console → Authentication → Sign-in method → Google → Enable → add your email as support email
Get Firebase config: Project settings → Your apps → Add web app → copy firebaseConfig object → paste into src/lib/firebase.js
Get Gemini key: aistudio.google.com → 'Get API key' → copy key
Create GitHub repo → push scaffolded Vite project
Create Vercel account (vercel.com/signup) → 'Import Git Repository' → select your repo → Framework: Vite → deploy
Add env var: Vercel dashboard → your project → Settings → Environment Variables → add GEMINI_API_KEY = (your key) for all environments
Add Vercel domain to Firebase Auth: Firebase console → Authentication → Settings → Authorised domains → add your-project.vercel.app

Ongoing Deploy Process
Every git push to main triggers automatic Vercel redeploy (zero extra steps)
Vercel preview deploys on feature branches — safe to test before merging
Firestore security rules updated separately via Firebase console → Firestore → Rules

Project File Structure


09  📊  Performance Requirements


10  💰  Cost Estimate
Free Tier Limits (as of April 2026)

Scale Triggers (when to upgrade)
Firestore reads > 40,000/day → upgrade to Blaze pay-as-you-go (~$0.06/100k reads)
Gemini quota hit repeatedly → upgrade to Google AI Studio paid tier or switch to Gemini API billing account
Vercel function invocations > 80,000/month → upgrade to Vercel Pro ($20/month)
Estimated cost at 10,000 users/month: ~$5–$15/month (mostly Firestore + Gemini API overage)


11  📋  Development Checklist
⚑  Total: 28 days · 2–3 hrs/day. Each task is sized for a single AI-assisted session.

Phase 1 — Foundation  (Days 1–5)
Day 1: Scaffold Vite + React + TypeScript project. Install react-router-dom, firebase, lucide-react, react-hot-toast. Set up /src folder structure as per §8.
Day 1: Create .env.local with all VITE_FIREBASE_* variables. Set up src/lib/firebase.js with initializeApp + enableIndexedDbPersistence.
Day 2: Build Landing page (/) — hero section, CTA button, design system tokens from PRD §design applied as CSS custom properties in global.css.
Day 2: Wire up Google Auth — src/lib/auth.js helpers + AuthContext. Protected route wrapper component.
Day 3: Login page (/login) — Google sign-in button, redirect logic (new user → /new, returning → /dashboard).
Day 3: createUserDocument() in src/lib/firestore.js — called on first login, uses merge:true to be idempotent.
Day 4: Scaffold all route-level page components as stubs (Dashboard, NewRoadmap, GanttView, PublicView).
Day 5: Deploy to Vercel. Verify auth works on production domain. Add Vercel domain to Firebase Auth authorised domains.

Phase 2 — Core Generation  (Days 6–12)
Day 6: Build Goal Input form (/new) — three fields, validation, disabled submit state. No API call yet — just the UI.
Day 7: Create /api/generate.js Vercel serverless function. Install @google/generative-ai in /api. Hardcode test prompt. Verify it returns JSON from Gemini.
Day 8: Wire up auth token verification in /api/generate.js. Add IP rate limiting logic. Add input validation.
Day 9: Build src/lib/api.js generateRoadmap() client function — POST to /api/generate, pass idToken, handle all error codes from §5.
Day 9: Add JSON schema validation on server-side (verify phases array structure).
Day 10: Build loading state UI — 'Forging your roadmap...' animated text + shimmer skeleton bars.
Day 11: Wire form submit → api.generateRoadmap() → save to Firestore (saveRoadmap()) → redirect to /roadmap/:id.
Day 12: Test full generation flow end-to-end. Verify saved Firestore document matches schema exactly.

Phase 3 — Gantt View & Side Panel  (Days 13–18)
Day 13: Build GanttView page skeleton — fetch roadmap from Firestore, render title + total weeks header.
Day 14: Build GanttBar component — pure CSS flexbox bar, width % calculated as (week_end - week_start + 1) / totalWeeks * 100, colored from phase.color, label inside bar.
Day 14: Build full Gantt grid — X-axis week numbers, one GanttBar row per phase, proportional widths.
Day 15: Add click handler on GanttBar — opens PhasePanel side panel with phase data passed as props.
Day 16: Build PhasePanel component — slides in from right (CSS transform transition 250ms), displays phase name, week range, topics list, project card, resources list.
Day 16: Resource links open in new tab with rel='noopener noreferrer'. Type badges styled per PRD (video/docs/article).
Day 17: Add Share button — copies /r/{uid}_{roadmapId} to clipboard, shows react-hot-toast 'Link copied!'
Day 18: Test GanttView at 1280px, 1440px, 1920px. Fix any overflow or proportioning issues.

Phase 4 — Dashboard & Regenerate  (Days 19–22)
Day 19: Build Dashboard page — getRoadmaps() from Firestore, render grid of RoadmapCard components.
Day 19: RoadmapCard shows: title, goal (truncated to 60 chars), total weeks, createdAt formatted as 'Apr 12 2026', View button.
Day 20: Empty state on Dashboard — SVG illustration + 'Create your first roadmap' CTA button.
Day 20: New Roadmap button top-right → navigates to /new.
Day 21: Regenerate button on GanttView → confirmation modal (use a simple state-driven modal, not a library).
Day 22: Wire Regenerate confirm → re-call generateRoadmap() with same inputs → updateRoadmap() in Firestore → re-render GanttView.

Phase 5 — Share + Polish  (Days 23–28)
Day 23: Build PublicView page (/r/:id) — parse uid + roadmapId from param, call getPublicRoadmap(), render full GanttView read-only (no Share/Regenerate buttons).
Day 24: Test offline — disable network in DevTools, verify cached roadmaps still load from Firestore IndexedDB.
Day 24: Error state components — inline error + retry button for generation failure, 404 state for missing roadmaps.
Day 25: Responsive polish — ensure layout works at 768px (tablet). Gantt bars should scroll horizontally on narrow screens.
Day 26: Final design pass — verify all CSS custom property tokens are applied consistently. Check Space Mono headings + DM Sans body.
Day 27: Test with 2–3 real users. Fix top bugs.
Day 28: Final Vercel deploy. Verify all Definition of Done criteria from PRD.

Buffer (Days 29–30)
Bug fixes from test user feedback
Performance audit — Lighthouse score, bundle size check
Write README with setup instructions


12  🎯  Technical Success Criteria
The build is done when ALL of the following pass:



RoadForge TRD v1.0  ·  Generated April 2026  ·  Built for vibe coding with Claude, Cursor, v0.dev

--- TABLE ---
Field | Detail
App Name | RoadForge
Platform | Web — desktop-first, responsive (Chrome 1280px+)
Frontend | Vite + React 18 + React Router v6
Backend | Firebase (Auth + Firestore) + Vercel serverless function
AI Engine | Google Gemini 1.5 Flash (Google AI Studio free tier)
Auth | Firebase Auth — Google OAuth only
Hosting | Vercel free tier
Offline | Firestore offline persistence for saved roadmap reads
Timeline | 4 weeks · 2–3 hrs/day (~60 hrs total)
Cost Target | $0/month for first 1,000 users

--- TABLE ---
Layer | Component | Responsibility
Client | Vite + React 18 SPA | UI rendering, routing, state, Firestore reads, calls to /api/generate
Auth | Firebase Auth (Google OAuth) | Session management, uid generation, Google login popup
Database | Cloud Firestore (Firebase Spark) | Users collection, roadmaps sub-collection, offline cache
Serverless | Vercel Function  /api/generate | Holds Gemini API key, calls Gemini 1.5 Flash, returns JSON
AI | Google Gemini 1.5 Flash | Generates structured roadmap JSON from prompt
Hosting | Vercel free tier | Serves SPA + serverless function
Public URLs | Vercel edge + Firestore | Public /r/:id routes read Firestore directly (no auth)

--- TABLE ---
Component | Technology / Package | Why This Choice
Scaffold | vite@5 (create-vite, react-ts template) | Fastest dev server, zero-config, AI tools know it well
UI Framework | react@18 + react-dom@18 | Industry standard, best AI code gen support
Routing | react-router-dom@6 | File-system-style routes, simple protected route pattern
State | React useState + useContext (no Redux) | Sufficient for this scope; AI generates it cleanly
Styling | Plain CSS Modules + CSS custom properties | Design system tokens from PRD map directly, no build step
Icons | lucide-react@latest | PRD-specified; consistent stroke, tree-shakeable
Auth | firebase@10 (Auth module) | Free tier, Google OAuth in 3 lines, session persistence
Database | firebase@10 (Firestore module) | Free Spark tier, offline persistence, real-time optional
Offline cache | Firestore enableIndexedDbPersistence() | Allows read-only roadmap view when offline
AI Proxy | Vercel serverless function (Node 18) | Free, co-deployed with SPA, hides API key
Gemini client | @google/generative-ai@latest (in serverless fn only) | Official SDK, handles streaming + JSON mode
Toast | react-hot-toast@2 | Lightweight, zero-config, matches PRD spec
Clipboard | navigator.clipboard (native browser API) | No library needed for copy-to-clipboard
Gantt bars | Pure CSS flexbox + CSS custom properties | Full control over bar design; AI generates reliably
Fonts | Google Fonts: Space Mono + DM Sans (CSS @import) | PRD-specified; free, no npm required
Deployment | Vercel CLI + GitHub auto-deploy | Free tier, env vars UI, zero-config for Vite
Linting | eslint@8 + eslint-plugin-react-hooks | Catches stale closures early; vite template includes it

--- TABLE ---
Field Name | Type | Source | Notes
uid | string | Firebase Auth | Document ID — same as Firebase uid
displayName | string | Firebase Auth | From Google profile
email | string | Firebase Auth | From Google profile
photoURL | string | Firebase Auth | Google avatar URL
createdAt | Timestamp | Client (serverTimestamp) | Set on first login only — never overwritten

--- TABLE ---
Field Name | Type | Notes
roadmapId | string | Document ID — auto-generated by Firestore addDoc()
uid | string | Owner's Firebase uid — for security rule validation
goal | string | Raw user input, max 120 chars
timeline | string | One of: '4 weeks' | '8 weeks' | '12 weeks' | '16 weeks' | '6 months'
hoursPerWeek | string | One of: '5' | '10' | '15' | '20' | '30+'
title | string | From Gemini response — roadmap title
totalWeeks | number | From Gemini response — integer
phases | array<Phase> | From Gemini response — see Phase schema below
createdAt | Timestamp | serverTimestamp() — set on creation
updatedAt | Timestamp | serverTimestamp() — updated on regenerate
isPublic | boolean | Always true — all roadmaps are publicly shareable via /r/:id

--- TABLE ---
Field Name | Type | Notes
phase_name | string | e.g. 'Phase 1: Foundations'
weeks | string | Human-readable range e.g. 'Week 1–3'
week_start | number | Integer — 1-indexed
week_end | number | Integer — 1-indexed
color | string | Hex color string e.g. '#4fffb0' — assigned by Gemini
topics | array<string> | 2–5 topic strings
project | string | Mini-project title
resources | array<Resource> | 2–4 resource objects

--- TABLE ---
Field Name | Type | Notes
title | string | Display name of resource
url | string | Full URL including https://
type | string | One of: 'video' | 'docs' | 'article'

--- TABLE ---
Attribute | Value
Method | POST
Path | /api/generate
File location | /api/generate.js  (Vercel auto-detects this as a serverless function)
Runtime | Node.js 18
Auth check | Verify Firebase ID token in Authorization header (Bearer {idToken})
Rate limit | 20 requests per IP per hour (use vercel-rate-limit or simple in-memory Map)
Timeout | 30 seconds (Gemini can take up to 8s; leave margin)
Env var required | GEMINI_API_KEY

--- TABLE ---
Field | Type | Required | Notes
goal | string | Yes | Max 120 chars
timeline | string | Yes | One of the 5 enum values
hoursPerWeek | string | Yes | One of the 5 enum values
idToken | string | Yes | Firebase ID token for server-side auth verification

--- TABLE ---
Field | Type | Notes
title | string | Roadmap title from Gemini
total_weeks | number | Parsed integer
phases | array | Array of Phase objects matching schema in §4

--- TABLE ---
Status | Code | Trigger
400 | INVALID_INPUT | Missing or invalid fields in request body
401 | UNAUTHORIZED | Firebase ID token missing or invalid
429 | RATE_LIMITED | IP exceeded 20 requests/hour
502 | GEMINI_ERROR | Gemini API returned an error or timed out
422 | PARSE_ERROR | Gemini returned non-JSON or schema mismatch
500 | INTERNAL_ERROR | Unexpected server error

--- TABLE ---
Operation Name | Purpose | Firestore Call
createUserDocument | Create user doc on first login | setDoc(doc(db, 'users', uid), userData, { merge: true })
saveRoadmap | Save new roadmap after generation | addDoc(collection(db, 'users', uid, 'roadmaps'), roadmapData)
getRoadmaps | Load dashboard roadmap list | getDocs(collection(db, 'users', uid, 'roadmaps'))
getRoadmapById | Load single roadmap for Gantt view | getDoc(doc(db, 'users', uid, 'roadmaps', roadmapId))
getPublicRoadmap | Load roadmap for public /r/:id view | getDoc(doc(db, 'users', ownerId, 'roadmaps', roadmapId)) — no auth
updateRoadmap | Overwrite roadmap on regenerate | updateDoc(doc(db, 'users', uid, 'roadmaps', roadmapId), newData)
deleteRoadmap (future) | Delete a saved roadmap | deleteDoc(doc(db, 'users', uid, 'roadmaps', roadmapId))

--- TABLE ---
Surface | Protection | Detail
Gemini API key | Server-side env var only | Stored in Vercel env var GEMINI_API_KEY. Never imported into React client bundle. Only accessed in /api/generate.js.
Firestore writes | Firebase security rules | Write allowed only if request.auth.uid == document uid field. Prevents users editing others' roadmaps.
Firestore reads | Security rules: read=true for roadmaps | Sub-collection reads are public (for share links). Root users collection is auth-gated.
/api/generate auth | Firebase ID token verification | Client sends idToken in request body. Server calls admin.auth().verifyIdToken() before calling Gemini.
Rate limiting | IP-based, 20 req/hr on /api/generate | Prevents Gemini quota exhaustion. Use a simple in-memory Map<ip, {count, resetAt}> in the serverless function.
Input sanitisation | Trim + length check on goal field | Reject if goal > 120 chars or empty. Reject if timeline/hoursPerWeek not in enum list.
XSS | React's default JSX escaping | Never use dangerouslySetInnerHTML. Resource URLs opened in target='_blank' with rel='noopener noreferrer'.
Env vars | Vercel project settings | Set GEMINI_API_KEY in Vercel dashboard → Settings → Environment Variables. Never commit to git.

--- TABLE ---
Attribute | Value
Provider | Google AI Studio
Model | gemini-1.5-flash (free tier, non-billing account)
SDK | @google/generative-ai (installed in /api directory only)
Output mode | application/json (use responseMimeType: 'application/json')
Max output tokens | 2048 (sufficient for 4–6 phases with resources)
Temperature | 0.7 (balanced creativity vs structure)
Timeout | 25 seconds (client waits up to 30s before showing error)

--- TABLE ---
Failure Type | What Happens | User Experience
Gemini timeout (>25s) | Function returns 502 GEMINI_ERROR | Toast: 'Generation timed out. Please try again.' + retry button
Gemini quota exceeded | Gemini returns 429 | Toast: 'Our AI is busy right now. Try again in a minute.'
JSON parse failure | Function returns 422 PARSE_ERROR | Toast: 'Roadmap format error. Retrying...' — auto-retry once
Network offline | fetch() throws NetworkError | Toast: 'No internet connection. Please reconnect and try again.'
Rate limit hit (IP) | Function returns 429 RATE_LIMITED | Toast: 'Too many requests. Please wait an hour.'

--- TABLE ---
Path | Purpose
/src/lib/firebase.js | Firebase initialisation + Firestore offline persistence enablement
/src/lib/auth.js | signInWithGoogle(), signOut(), onAuthStateChanged() helpers
/src/lib/firestore.js | All Firestore CRUD functions (createUserDocument, saveRoadmap, etc.)
/src/lib/api.js | generateRoadmap() — POSTs to /api/generate, handles errors
/src/contexts/AuthContext.jsx | React context: provides { user, loading } app-wide
/src/components/ | Reusable components: GanttBar, PhasePanel, RoadmapCard, etc.
/src/pages/ | Route-level pages: Landing, Login, Dashboard, NewRoadmap, GanttView, PublicView
/src/styles/ | global.css (CSS custom properties) + per-component CSS modules
/api/generate.js | Vercel serverless function — the ONLY file with Gemini SDK import
/.env.local | Local dev: VITE_FIREBASE_API_KEY, VITE_FIREBASE_... (never committed)
/vercel.json | Optional: configure function timeout to 30s

--- TABLE ---
Metric | Target | How to Achieve
Initial page load (LCP) | < 2.5 seconds on 4G | Vite code-splitting by route, lazy-load GanttView, Google Fonts preconnect
Roadmap generation time | < 8 seconds (p90) | Gemini 1.5 Flash is fastest free model. Show animated loading state immediately.
Dashboard load (Firestore) | < 1.5 seconds | Limit getDocs() to 10 roadmaps (matches 10-roadmap cap). Firestore offline cache serves instant on repeat visits.
Gantt render time | < 100ms after data load | Pure CSS bars render synchronously. No canvas or SVG parsing.
Side panel open animation | 250ms ease (PRD spec) | CSS transform: translateX(100%) → translateX(0) — GPU-composited, no layout thrash
Bundle size | < 200kb gzipped | Only 4 npm deps in client bundle (react, react-router-dom, firebase, lucide-react, react-hot-toast)
Target device | MacBook/Windows laptop, Chrome | Desktop-first 1280px. Mobile responsive but not optimised.
Offline (saved roadmaps) | Full read access | Firestore enableIndexedDbPersistence() caches last-read data in IndexedDB automatically

--- TABLE ---
Service | Free Allowance | Expected Usage (1,000 users)
Firebase Auth | Unlimited auth operations | Well within free tier
Firestore reads | 50,000 reads/day | ~10,000/day at 1,000 users — safe
Firestore writes | 20,000 writes/day | ~2,500/day (roadmap saves) — safe
Firestore storage | 1 GB | ~10MB for 1,000 roadmaps — negligible
Vercel hosting | 100GB bandwidth/month, 100k function invocations/month | Well within free for 1,000 users
Gemini 1.5 Flash (free) | 15 RPM, 1,500 RPD | 1,500 roadmaps/day max — fine for MVP
Total monthly cost | $0.00 | Entire stack is free up to ~3,000 active users/month

--- TABLE ---
# | Criterion | How to Verify
1 | New user can sign in with Google | Open incognito → click 'Get Started Free' → Google popup → lands on /new
2 | Goal form validates correctly | Submit with empty fields — button stays disabled. Fill all → button enables.
3 | Gemini generates roadmap in < 10s | Submit valid goal → loading state → Gantt renders. Time it.
4 | Gantt bars render proportionally | 4-week phase in 12-week roadmap = ~33% bar width. Check visually.
5 | Phase side panel opens correctly | Click any bar → panel slides in → shows topics, project, ≥2 resource links
6 | Resources open correctly | Click resource link → opens in new tab at correct URL
7 | Dashboard shows ≤ 10 roadmaps | Create 3 roadmaps → all appear on dashboard with correct metadata
8 | Regenerate replaces roadmap | Click Regenerate → confirm → loading → new Gantt renders with different content
9 | Share link works without login | Copy share URL → open in incognito → full Gantt loads, no edit controls visible
10 | Offline view works | Load dashboard → disable network → reload → saved roadmaps still visible
11 | Gemini errors handled gracefully | Temporarily use invalid API key → generation fails → toast + retry button appear
12 | No API key in browser network tab | DevTools → Network → check /api/generate request → key not in request payload
13 | Deployed and publicly accessible | App loads at https://your-project.vercel.app from a different device
14 | Works at 1280px width | Chrome DevTools → set viewport to 1280px → no horizontal overflow, no broken layout
