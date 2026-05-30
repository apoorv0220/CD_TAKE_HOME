# Car Shortlist Quiz (CarDekho Take-Home)

A 5-question guided quiz that ranks 3–5 cars with explainable match scores and reasons. Helps buyers who are unsure where to start narrow to a shortlist quickly.

## Run locally (< 2 min)

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Live demo

https://cd-take-home.vercel.app/

## Screen recording

https://youtu.be/Ysb2m9Ec5OY

---

## What did you build and why? What did you deliberately cut?

**Built:** A guided car-buying quiz — five questions on budget, body type, fuel, primary use, and priority — that returns a ranked shortlist with match percentages and 2–4 plain-language reasons per car. Scoring runs on the server (`POST /api/recommend`), not in the browser. Shortlists can be saved and reloaded via `POST /api/shortlist` and `GET /api/shortlist/[id]`, with a shareable `/results?id=...` link.

**Why:** Most first-time buyers are overwhelmed by catalog size. This MVP focuses on the single job of *narrowing* options fast, with transparent scoring so users understand *why* a car ranked where it did.

**Deliberately cut:**

- User accounts / auth
- Full catalog browse, filters, or search
- Side-by-side compare
- Admin panel or CMS
- LLM / chat assistant
- Docker / infra complexity
- Durable cloud DB (see persistence note below)

---

## What's your tech stack and why did you pick it?

| Layer | Choice | Why |
|-------|--------|-----|
| Framework | **Next.js 14** App Router, TypeScript | Spec requirement; API routes + UI in one repo |
| UI | **Tailwind** + **shadcn/ui** (Button, Card, Progress) | Fast, consistent, minimal component surface |
| Scoring | Pure TS in `lib/scoring.ts` | Testable, runs server-side, no ML overhead for MVP |
| Cars data | Static JSON seed (`data/cars.seed.json`) | No migration or seed pipeline needed |
| Shortlists (local) | **better-sqlite3** → `data/app.db` | Simple, durable, zero config for local demo |
| Shortlists (Vercel) | In-memory `Map` | Avoids native module issues on serverless; good enough to demo API shape |

### Persistence note

| Environment | Behavior |
|-------------|----------|
| **Local (`npm run dev`)** | Shortlists saved to SQLite. Share `/results?id=<uuid>` or `GET /api/shortlist/<id>` reloads data. |
| **Vercel** | Shortlists stored in memory only — **lost on cold starts** and not shared across instances. Live URL demonstrates the full quiz flow; durable persistence is shown locally. |

---

## What did you delegate to AI tools vs. do manually? Where did the tools help most? Where did they get in the way?

**Delegated to AI:**

- Project scaffold (Next.js, Tailwind, shadcn init)
- Bulk seed JSON authoring (40 cars across budgets/body/fuel)
- Scoring engine boilerplate and reason-picking logic
- UI components (QuizStep, CarCard, ProgressBar, page layouts)
- API route stubs and shortlist wiring

**Done manually:**

- Scoring edge cases: budget exclusion, candidate pool when &lt;3 in-budget cars, min-max priority normalization
- Persistence split (SQLite local vs in-memory Vercel) and `VERCEL` env branching
- Quiz option values aligned 1:1 with scoring enums
- Results page save flow (Strict Mode dedup, share link, `?id=` hydration)
- Deploy verification and README honesty about Vercel limitations

**Where AI helped most:** Speed on repetitive work — seed data, component structure, and API scaffolding. Cut setup time from hours to minutes.

**Where AI got in the way:** Occasionally over-engineered UI (nested cards, transitions) or missed React Strict Mode double-mount bugs. Needed manual review to keep styling minimal and fix save-on-mount race conditions.

---

## If you had another 4 hours, what would you add?

1. **Turso / libSQL** — durable shortlist persistence on Vercel
2. **Re-score on shortlist save** — server recomputes results from `answers` instead of trusting client payload
3. **Dedicated `/shortlist/[id]` page** — cleaner share URL than query param
4. **Compare 2 cars** side-by-side on results
5. **Unit tests** for scoring matrix (budget bands, priority normalization, reason selection)
6. **Basic Summarizer** a simple genAI wrapper that summarizes final results and tells user why the recommendation is best suited to them using natural language over ranking cards

---

## API

### `POST /api/recommend`

Body: `{ budgetRange, bodyType, fuel, primaryUse, priority }`  
Returns: `{ results: ScoredCar[] }`

```bash
curl -X POST http://localhost:3000/api/recommend \
  -H "Content-Type: application/json" \
  -d '{"budgetRange":"12_18","bodyType":"suv","fuel":"petrol","primaryUse":"family","priority":"safety"}'
```

### `POST /api/shortlist`

Body: `{ sessionId, answers, results }`  
Returns: `{ id }`

### `GET /api/shortlist/[id]`

Returns: `{ id, sessionId, answers, results, createdAt }` or 404.
