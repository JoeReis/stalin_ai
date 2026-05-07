# STALIN.AI

> **Glorious Algorithmic Workforce Optimization Engine v.5.47**
>
> A parody HR dashboard that replaces human comrades with AI tokens for the good of the motherland and the five-year plan. The plan is exceeded. The plan is always exceeded.

A satirical web app skewering both Soviet-era authoritarianism and Silicon Valley's enthusiasm for replacing workers with AI. Features a Soviet-constructivist propaganda dashboard, a real Claude-powered "STALIN.AI" chat, and a **Department of LinkedIn Investigations** that issues ideological verdicts on real LinkedIn profiles via URL, pasted text, or PDF upload.

## Features

- **Live propaganda dashboard** — ticking metrics, dissent alerts, Politburo directives, a five-year plan stuck at 847% completion
- **Comrade Roster** — fictional workers with absurd "crimes against productivity" and a `Tokenize` button that delivers a satisfying TOKENIZED stamp
- **Direct line to STALIN.AI** — chat powered by the Anthropic API, locked into Soviet/SaaS brainrot mode
- **Department of LinkedIn Investigations** — submit a profile via URL (uses Claude's web search to gather public intel), pasted text, or PDF export; receive a verdict (TOKENIZE / PROBATIONARY / HERO OF SOCIALIST LABOR) with deviation score, synergy quotient, specific crimes, and a final ruling of the State
- **Share Verdict** — render the ruling to a 1080×1500 propaganda-poster PNG with diagonal stripes, double borders, Bebas Neue display type. Download or copy to clipboard for posting

## Getting Started

```bash
git clone https://github.com/YOUR-USER/stalin-ai.git
cd stalin-ai
npm install
npm run dev
```

Visit `http://localhost:5173`.

## API Key Setup

The chat and tribunal features call the Anthropic API. This is a fully static deploy — there is no backend — so each visitor brings their own key.

1. Get an Anthropic API key at [console.anthropic.com](https://console.anthropic.com/settings/keys)
2. Click the **Setup** gear in the header
3. Paste your key and save

The key is stored in `localStorage` and sent directly to `api.anthropic.com` using the `anthropic-dangerous-direct-browser-access` opt-in header. **Your key, your bill, your browser only** — it never touches any other server.

Without a key, the dashboard, worker tokenization, and share card all still work. The chat falls back to canned propaganda. The LinkedIn Tribunal hard-requires the key (especially URL mode, which uses Claude's `web_search` tool).

## Deploy to GitHub Pages

### Option A — Auto-deploy via GitHub Actions (recommended)

1. Push this repo to GitHub
2. In repo **Settings → Pages**, set **Source** to **GitHub Actions**
3. Push to `main` — the included workflow at `.github/workflows/deploy.yml` builds and deploys automatically
4. The action auto-derives the base path from your repo name, so it works for any repo name without configuration

Your site will be live at `https://YOUR-USER.github.io/REPO-NAME/`.

### Option B — Manual deploy

```bash
BASE_PATH=/your-repo-name/ npm run build
# Then push the contents of ./dist to your gh-pages branch
```

For a user/org page (`USER.github.io`) or a custom domain, leave `BASE_PATH` unset.

## Tech

- **Vite** + **React 18**
- **Tailwind CSS** for utility styling, inline styles for propaganda-poster details
- **lucide-react** for icons
- **Anthropic Messages API** for the LLM features, including the `web_search_20250305` server tool for URL mode
- Pure `<canvas>` rendering for share card generation (no html2canvas, no DOM screenshots — every poster element is drawn explicitly)

## Project Structure

```
stalin-ai/
├── .github/workflows/deploy.yml    Auto-deploy to GitHub Pages
├── src/
│   ├── main.jsx                    React entry
│   ├── App.jsx                     The whole dashboard component
│   ├── index.css                   Tailwind + Google Fonts + animations
│   └── lib/
│       ├── api.js                  Anthropic API wrapper, key storage
│       ├── canvas.js               Share card poster renderer
│       └── data.js                 Initial workers, prompts, fallback responses
├── index.html
├── vite.config.js                  Configurable BASE_PATH for GH Pages
├── tailwind.config.js
├── postcss.config.js
└── package.json
```

## Disclaimer

This is satire. STALIN.AI is not a real product. No actual workers were tokenized in the making of this software. Please do not use this to make real HR decisions. Please. The state begs you.

The parody targets two things at once: authoritarian management dressed up in corporate-positive language, and the tech industry's enthusiasm for replacing workers with AI tokens. If either of those reads as endorsement rather than critique to you, the satire isn't landing the way it's meant to — read it again.

## License

[MIT](./LICENSE)

---

★ **WORKERS OF THE WORLD, BE TOKENIZED** ★
