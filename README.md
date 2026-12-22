# The Impression Creator Platform (Proof of Concept)

**[Open the live demo: impression-creator-platform-poc.sjapathway.workers.dev](https://impression-creator-platform-poc.sjapathway.workers.dev)**

> **Proof of concept by SJA. Not affiliated with or endorsed by The Impression.**
> This is a job applicant's own work, not an official product. The code, text and artwork are original. Every creator, brand and number is invented and labelled as sample data.

[Watch the two-minute demo video](https://impression-creator-platform-poc.sjapathway.workers.dev/en/demo) (English voice, with subtitles).

![Home page with a coffee pot drawn as a constellation](docs/home.webp)

## The problem

Creator campaigns often live in spreadsheets, chats and slide decks. It gets hard to say why a creator was picked, risky captions slip through, and clients wait for updates. This project puts the whole campaign in one place: the agency plans it, creators work from their phone, and the client approves posts and sees results.

## What you can do

| Area | What it does |
| --- | --- |
| **Brief builder** | Fill in a brief by hand, or type one sentence and let Workers AI draft it. |
| **Creator matching** | Scores 24 sample creators out of 100 on eight factors and explains every score. |
| **Creator constellation** | Shows the matches as a sky you can drag. Closer to the centre means a better fit. |
| **Content checker** | Finds missing or hidden ad labels, claims the brief doesn't allow, and risky wording, in English and Arabic. Suggests a safer caption. |
| **Budget simulator** | Sliders for budget and creator sizes, with estimated reach, cost and audience overlap. |
| **War room** | A board from brief to published. Posts that fail the check or lack client approval can't move ahead. |
| **Client dashboard** | Approvals, views against plan, spend, and a report you can print or save as PDF. |
| **Creator app** | Installs on a phone and opens offline. Offers, caption checks and an assistant that knows the brief. |
| **English and Arabic** | Full right-to-left layout, including charts, dragging and caption checks. |

The parts share one workspace. A caption sent from the creator app appears in the client dashboard, and the client's approval unlocks the post in the war room.

## Screenshots

| Creator matching | Constellation |
| --- | --- |
| ![Creators ranked by score with reasons](docs/matches.webp) | ![Creators placed as stars around the brief](docs/constellation.webp) |
| **Content checker** | **War room** |
| ![A caption with risky words underlined](docs/checker.webp) | ![Campaign board with posts in stages](docs/war-room.webp) |
| **Client dashboard** | **Budget simulator, in Arabic** |
| ![Campaign totals and approvals](docs/client.webp) | ![Arabic budget simulator, right to left](docs/budget-ar.webp) |

<p><img src="docs/creator-phone.webp" width="260" alt="Creator app on a phone with campaign offers"> <img src="docs/home-phone-ar.webp" width="260" alt="Arabic home page on a phone"> <img src="docs/client-light.webp" width="480" alt="Client dashboard in the light theme"></p>

## Run it locally

You need Node 22 or newer.

```bash
git clone https://github.com/sja-thedude/impression-creator-platform-poc.git
cd impression-creator-platform-poc
npm install
npm run dev
```

Open http://localhost:3000. No account or key is needed. Without a Cloudflare login, AI features use sample answers and say so.

| Command | What it does |
| --- | --- |
| `npm run verify` | Lint, types, tests and a check for secrets |
| `npm test` | Tests only |
| `npm run preview` | Build and run in the Workers runtime on your machine |
| `npm run deploy` | Build and deploy to your Cloudflare account |

To deploy your own copy, run `npx wrangler login` first. If your login has more than one account, set `CLOUDFLARE_ACCOUNT_ID`.

### Settings

Both are optional. See [.env.example](.env.example).

| Name | Purpose |
| --- | --- |
| `AI_MODE` | Set to `off` to always use sample answers |
| `AI_MODEL` | Use a different Workers AI model |

Workers AI is reached through a binding, so there is no API key to store.

## Architecture

```mermaid
flowchart LR
  subgraph Browser
    UI["Console, client dashboard, creator app"]
    Rules["Matching, content checks, budget, report"]
    Store["Workspace saved in this browser"]
    SW["Service worker for the creator app"]
  end
  subgraph Worker["Cloudflare Worker (OpenNext)"]
    Pages["Prerendered pages, en and ar"]
    API["/api/ai: validate, limit, run, check"]
  end
  UI --> Rules
  UI <--> Store
  SW -.-> UI
  Pages --> UI
  UI --> API
  API --> Limits["Rate limits: per visitor and shared"]
  API --> AI["Workers AI"]
  API -.-> Sample["Labelled sample answer"]
```

- **Scores and checks are ordinary code.** They live in `src/lib`, give the same answer every time and are covered by tests. AI only writes drafts, and its captions must pass the same checks before they're shown.
- **AI requests are limited.** Each visitor gets about 8 requests a minute and everyone shares about 40; Cloudflare's limiter is approximate, so a short burst can go slightly over. Input length, history length and output size are capped. If the limits are reached or the model fails, the app shows a labelled sample answer.
- **Pages are prerendered** for both languages and served from Cloudflare's network.
- **Search engines are told not to index the site**, by header and meta tag.

```
src/app          routes, the AI endpoint and the video endpoint
src/components   screens and shared interface parts
src/i18n         English and Arabic text; a test keeps them in step
src/lib          matching, checks, budget, board and report logic
src/lib/ai       tasks, limits, validation and sample answers
src/store        the shared workspace
tests            unit tests
```

## What a real launch would need

This version has no accounts or server database: changes stay in your browser. A production version would add:

- Instagram, TikTok and Snapchat sign-in, with each platform's approval, to replace the sample audience data
- An API with PostgreSQL and a job queue for syncing analytics
- Creator payouts, e-signatures, video uploads and WhatsApp messages
- App Store and Play Store builds
- Consent, retention and data location rules for UAE and Saudi privacy law

## Stack

Next.js 16, React 19, TypeScript, Tailwind CSS 4, Framer Motion, Zustand, dnd-kit, Cloudflare Workers with OpenNext, Workers AI and Vitest.

## Licence

MIT. See [LICENSE](LICENSE). Fonts are open source and keep their own licences.
