# Tadabbur — Daily Quran Reflection

> "Don't just read the Quran. Let it read you."

**Tadabbur** (تَدَبُّر) is the Islamic practice of deep, meditative pondering of the Quran. This app makes it a daily habit — using AI-powered Socratic prompting, community wisdom sharing, and streak tracking.

Built for the **Quran Foundation Hackathon 2026**.

---

## What it does

1. **Daily verse** — A curated verse is shown globally each day (same verse worldwide, creating a shared community experience)
2. **Socratic prompt** — Claude generates a personal, introspective question seeded from the verse's tafsir — not "what does this mean?" but "how does this speak to your life right now?"
3. **Reflection** — User writes their reflection (minimum 20 words)
4. **AI deepening** — Claude streams back a scholarly, warm response that affirms, deepens, and challenges the reflection
5. **Community feed** — Public reflections contribute to a global wisdom feed

---

## Architecture

```
Browser
  │
  ├── app/page.tsx           Landing (SSR)
  ├── app/reflect/page.tsx   Main reflection screen (CSR)
  ├── app/journal/page.tsx   Personal journal (CSR)
  └── app/community/page.tsx Community feed (CSR)
        │
        ▼
Next.js API Routes (app/api/)
  ├── /verse       → Quran Foundation Content API + Claude prompt generation
  ├── /reflect     → Claude streaming deepening + Prisma DB write + streak update
  ├── /community   → Prisma DB read (public reflections)
  ├── /streak      → Quran Foundation Streaks API (falls back to local DB)
  ├── /journal     → Prisma DB read (user's own reflections)
  └── /auth        → NextAuth email magic link
        │
        ├── Anthropic Claude API (claude-opus-4-5-20251101)
        ├── Quran Foundation API (api.qurancdn.com)
        └── SQLite via Prisma v7 + better-sqlite3 adapter
```

---

## Setup

### 1. Clone and install

```bash
git clone https://github.com/your-org/tadabbur
cd tadabbur
npm install
```

### 2. Configure environment variables

```bash
cp .env.local.example .env
```

Fill in `.env`:

| Variable | Description |
|---|---|
| `ANTHROPIC_API_KEY` | From console.anthropic.com |
| `QURAN_API_KEY` | From api-docs.quran.foundation |
| `NEXTAUTH_SECRET` | Run `openssl rand -base64 32` |
| `NEXTAUTH_URL` | `http://localhost:3000` for dev |
| `EMAIL_SERVER` | SMTP URL (e.g. Resend) |
| `EMAIL_FROM` | Sender address |
| `DATABASE_URL` | `file:./dev.db` for local SQLite |

### 3. Set up the database

```bash
npx prisma migrate dev --name init
npx prisma db seed
```

### 4. Run

```bash
npm run dev
```

---

## How the AI works

Claude (`claude-opus-4-5-20251101`) is used in two ways:

**Socratic prompt generation** — Receives Arabic text, translation, and Ibn Kathir tafsir excerpt. Returns one personal, introspective question. Prompt in `lib/prompts.ts`.

**Reflection deepening (streamed via SSE)** — Receives verse context + user reflection. Streams back: affirmation → scholarly angle → spiritual principle → follow-up question.

---

## Quran Foundation APIs used

| API | Usage |
|---|---|
| `/verses/by_key/{key}` | Daily verse Arabic + translation |
| `/tafsirs/169/by_ayah/{key}` | Ibn Kathir tafsir |
| `/recitations/7/by_ayah/{key}` | Mishary Al-Afasy audio |
| `/bookmarks` POST | Save to user's Quran.com account |
| `/streaks` GET | Fetch user streak |
| `/streaks/activity` POST | Record daily activity |
| `/posts` POST | Publish to Quran Foundation community |

---

## Submission checklist

- [x] Quran Content API (verses + tafsir + translation + audio)
- [x] Quran User API (bookmarks + streak + posts)
- [x] AI prompts seeded with tafsir content
- [x] Streak tracked via Quran Foundation Streaks API
- [x] Works without login (read) and with login (reflect)
- [x] Mobile responsive
- [ ] Demo video (2–3 min)
