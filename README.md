# The Impression Creator Platform (Proof of Concept)

> **Proof of concept by SJA. Not affiliated with or endorsed by The Impression.**
> Every creator, brand and number in this project is made up and labelled as sample data.

A creator marketing workspace: write a campaign brief, find creators who fit it, check their content before it goes live, and show the client what happened.

This project is being built feature by feature. Each feature lands through its own pull request into `dev`.

## What's inside

- **Landing page.** Turn a ring of constellations by dragging, with the arrow keys or with buttons. The previews below it run the real matching, checking and budget code.
- **English and Arabic**, with a full right-to-left layout. Pages are served at `/en` and `/ar`.
- **AI with a safety net.** One endpoint calls Workers AI behind two rate limits and strict input limits. If the model is busy or offline, a clearly labelled sample answer is used instead.
- **Brief builder.** Fill in the brief by hand or start from one sentence. Each finished part lights a star on the brief sheet.
- **Creator matching.** Scores sample creators out of 100 on eight factors and explains each one in plain words. The scoring is ordinary tested code, not a model.
- **Creator constellation.** A draggable 3D sky with the brief in the centre. Distance is the match score and direction is the topic. It works by touch, mouse, arrow keys and buttons.
- **Content checker.** Finds missing, vague, buried or denied ad labels, banned claims from the brief, and risky health, superlative or price claims, in English and Arabic. It highlights the exact words and offers a rewrite, which must pass the same rules.
- **Budget simulator.** Move the budget and four creator-size sliders to compare estimated reach, engagement and cost, with audience overlap taken out.
- **Campaign war room.** A board from brief to published. A post can't move forward if it fails the content check or the client hasn't approved it.
- **Client dashboard.** Approve posts or ask for changes, follow reach against plan, and print or save a one-page report.
- **Demo video.** A narrated, subtitled tour, linked from the home page.
- **Creator app.** An installable web app where a creator accepts offers, checks and submits captions, and asks an assistant about the brief. What they submit shows up in the client dashboard.

## Run it locally

Needs Node 22 or newer.

```bash
npm install
npm run dev      # http://localhost:3000
npm run verify   # lint, types, tests and a secret scan
```

## Licence

MIT. See [LICENSE](LICENSE).
