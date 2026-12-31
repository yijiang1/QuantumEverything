# Quantum Everything

A website for following quantum computing in one place: new research papers, the companies building quantum technology, their share prices, government policy, the facilities where the work happens, industry news, and research reports on where quantum computing could help.

It is a static site hosted on GitHub Pages. A scheduled GitHub Actions workflow refreshes the data every day.

## What's on the site

| Section | What it shows | Where the data comes from |
| --- | --- | --- |
| Overview | Counts, top papers, latest news, companies in the news | All of the below |
| Papers | Recent quantum papers, searchable, with relevance scores and topic tags | arXiv and OpenAlex, scored by Claude Haiku |
| Companies | 68 quantum companies with profiles, linked to the papers and news that mention them | `backend/app/companies/seed_companies.json` (curated) |
| Stocks | The publicly traded companies in the directory, each with a price-history chart and a link to its live quote | Company directory; charts from TradingView's free widget (delayed); quotes open on Yahoo Finance |
| Policy | National quantum programs and budgets, US bills and their status, US laws and executive orders, Federal Register rules and notices | `backend/app/policy/*.json` (curated), bill status from govinfo.gov, Federal Register API (both free, no key) |
| Facilities | National labs, testbeds open to outside researchers, university institutes and company sites, linked to companies and national programs, on a world map | `backend/app/facilities/facilities.json` (curated); map tiles from OpenStreetMap |
| Funding | Funding rounds, share offerings, IPOs, SPAC mergers and acquisitions, with a yearly total, linked to company profiles | `backend/app/funding/deals.json` (curated, each with a source) |
| Hardware | Quantum computers with qubit counts and two-qubit fidelities, a qubits-over-time chart, and companies' published roadmap targets | `backend/app/hardware/hardware.json` (curated, each with a source) |
| Applications | What quantum computers can do, on three horizons: real today (sorted into beat classical, pilot, or only claimed, with challenged claims flagged), coming soon (forecasts and what they wait on) and still hard to reach (published resource estimates) | `backend/app/applications/applications.json` (curated, each with a primary source) |
| Trends | The field's history in charts: record qubit counts, two-qubit gate error, coherence times and quantum volume over time (log scales), error-correction milestones, papers per year, companies founded, capital raised, facilities opened and national programs | `backend/app/trends/history.json` (curated, each point with a source) plus the site's own company, funding, facility and policy data |
| Quantum path | A Duolingo-style course of 281 ten-minute lessons, opening with an optional picture book of pictures and toys, (about 9 months at one a day), from a first qubit to current research, with the math and physics foundations built in. Practice questions, circuit puzzles, XP, streaks, badges, a course map and spaced review of mistakes, all kept in the visitor's browser | `frontend/src/course/` (plan in `docs/course-plan.md`); the picture book and two lessons of unit 1 written so far |
| Learn | Free courses, lecture videos, notes and tutorials from beginner to advanced, filterable by level, format and topic | `backend/app/learn/resources.json` (curated links to providers' own pages; nothing is re-hosted) |
| Events & jobs | Upcoming quantum conferences, and open roles at quantum companies | `backend/app/events/events.json` (curated); jobs from Greenhouse, Lever and Ashby public job-board APIs (free, no key), set up in `backend/app/jobs/job_boards.json` |
| News | Headlines from quantum industry and research feeds | RSS feeds listed in `backend/app/news/tracker.py` |
| Videos | YouTube videos from the past weeks about quantum computing and technology, each with a short summary of what is said in it | YouTube Data API search, then Google's Gemini API watches and summarizes each one (both free, each needs a key) |
| Analyses | Research reports on quantum opportunities in a field | The Claude research agent, run on request |
| Reading list | Hand-picked papers | `frontend/public/data/reading_list.json` (edit by hand) |

## How it works

```
backend/pipeline/update_data.py   fetch papers + news + prices, score, link companies
            │  writes JSON
            ▼
frontend/public/data/*.json       the site's only data source
            │  read by
            ▼
frontend/ (React + Vite)          built to static files, deployed to Pages
```

Two workflows in `.github/workflows/`:

- **Refresh data and deploy site** (`deploy.yml`) runs daily and on every push to `main`. On the daily run it fetches new papers, news, share prices, bill status and Federal Register documents, scores up to 60 new papers with Claude Haiku, summarizes up to 6 new YouTube videos with Gemini, commits the updated JSON, then builds and deploys the site.
- **Analyze a topic** (`analyze-topic.yml`) is started by hand from the Actions tab. Enter a topic and it runs the research agent, saves the report under `frontend/public/data/analyses/`, and redeploys.

### What changed from the local app

The site has no server, so features that needed one now work differently:

- **Analyzer:** no live analysis box on the site, since it would expose the API key. Reports are generated by the "Analyze a topic" workflow and shown on the Analyses page.
- **Paper curation:** no approve or skip buttons. Papers Claude scores below 4/10 are hidden automatically; everything else is listed with its score.
- **PDF library:** uploads aren't possible, and publishing paper PDFs on a public site could break copyright. It's now a reading list of links in `reading_list.json`.
- **Fetching:** happens on the daily schedule, or when you run the deploy workflow by hand with "Refresh data" ticked.

The FastAPI server in `backend/app` still runs, but the site no longer uses it. The pipeline reuses its fetchers, classifier and company matching.

### Stocks

The site doesn't host share prices. Yahoo Finance refuses requests from GitHub's servers, Stooq now needs an API key, and the free plans of other price feeds don't allow their data on a public website. The Stocks page lists every company in the directory that has a `ticker` and links each one to its live quote on Yahoo Finance. Opening a row loads TradingView's free Symbol Overview widget in the visitor's browser, so the site itself stores no prices. TradingView allows free embedding as long as its attribution stays as designed, so keep the credit line under each chart. Its free widgets carry delayed NYSE and NASDAQ prices but not the LSE, so LSE companies keep only the quote link. None of it is investment advice.

### Videos

`backend/pipeline/videos.py` runs inside the daily refresh. It makes four YouTube searches for the past week's videos, drops Shorts, live streams and anything over 40 minutes, and has Gemini watch up to six new ones. Only videos Gemini finds to be mainly about real quantum science or technology are shown, with its summary. It needs two repository secrets:

- `YOUTUBE_API_KEY`: a key from a Google Cloud project with the **YouTube Data API v3** enabled, restricted to that API. The default quota is 100 searches a day.
- `GEMINI_API_KEY`: a **Gemini API** key from Google AI Studio. Keys made there only work for Gemini, which is why there are two. The free tier takes up to 8 hours of YouTube video a day. Use a project with no billing account, so it can't cost anything.

If a key is missing, a quota runs out or Google is down, the rest of the refresh carries on and the reason appears under `last_run.videos` in `frontend/public/data/meta.json`. YouTube only allows its video details to be kept for 30 days without a refresh, so each run looks the listed videos up again and removes any that were deleted or made private. Gemini's reading of YouTube links is a preview feature, and Google says its price and limits may change.

### Look and theme

The site opens in a warm light theme (cream background, cyan and violet accents), with a dark "quantum" theme one tap away in the header; the choice is remembered in the browser. Every color class reads from CSS variables in `frontend/src/index.css`, wired up in `frontend/tailwind.config.js`, so both themes share the same markup. The logo and the home page's animated Bloch sphere (one qubit's state drawn as an arrow on a sphere) are in `frontend/src/components/Quantum.tsx`; the sphere holds still when the system asks for reduced motion.

## Setting up GitHub Pages

1. Pages needs a public repository on a free GitHub plan (private repositories need GitHub Pro or a paid organization plan).
2. In **Settings → Pages**, set **Source** to **GitHub Actions**.
3. Optional: in **Settings → Secrets and variables → Actions**, add an `ANTHROPIC_API_KEY` secret. Without it, papers are fetched but not scored, and the Analyze workflow won't run.
4. Optional: for the Videos page, add two more secrets there, `YOUTUBE_API_KEY` and `GEMINI_API_KEY` (see [Videos](#videos)). Without both, no videos are added.
5. Run **Refresh data and deploy site** from the Actions tab. The site appears at `https://<user>.github.io/QuantumEverything/`.

## Running locally

Site only (uses the JSON already in the repo):

```
cd frontend
npm install
npm run dev
```

Open http://localhost:5173.

Refresh the data yourself:

```
cd backend
python -m venv .venv && source .venv/bin/activate
pip install -r pipeline/requirements.txt
export ANTHROPIC_API_KEY=...   # optional, enables scoring
python -m pipeline.update_data
```

Write an analysis:

```
python -m pipeline.analyze_topic "drug molecule simulation"
```

## Editing content

- **Companies:** edit `backend/app/companies/seed_companies.json`. `aliases` are the exact, case-sensitive names used to link papers and news to a company. Set `ticker` and `exchange` (NYSE, NASDAQ or LSE) to list a company on the Stocks page with a link to its live quote (and a price chart for NYSE and NASDAQ).
- **Policy:** edit `backend/app/policy/programs.json` (national programs) and `backend/app/policy/us_actions.json` (laws, executive orders, standards and tracked bills). For a bill, set `congress`, `bill_type` and `number`; the daily run fills in its latest action. For a country with no official total (China, Japan), give the reported figure or range and set `funding_basis` to `estimate`; use `proposed` for a recommended figure not yet allocated. A `note` shows under the card.
- **Facilities:** edit `backend/app/facilities/facilities.json`. `companies` holds company slugs and `program` a slug from `programs.json`. `lat` and `lon` place the pin on the map (town or campus level is fine). Set `confirmed` to false for an entry you haven't checked against a source.
- **Funding:** edit `backend/app/funding/deals.json`. `company` is the slug of the company that raised money or was bought; `amount` is in millions of `currency` (leave it null to keep a deal out of the yearly total).
- **Hardware:** edit `backend/app/hardware/hardware.json`. Each entry is a `machine` (qubits, fidelity as stated) or a roadmap `milestone` (target year and goal).
- **Applications:** edit `backend/app/applications/applications.json`. `horizon` is `today`, `soon` or `hard`. On `today`, `stage` is `advantage` (peer-reviewed, classical couldn't match it when published), `pilot` (a named company ran a real problem, no proven edge) or `claimed` (announced but unconfirmed, disputed or since matched classically); `soon` entries are `forecast` with `forecast_by` and `waiting_on`; `hard` entries are `estimate` with `resources` as the paper states them. Fill `challenge` and `challenge_url` when someone disputed a result. Entries without an https source are dropped.
- **Events:** edit `backend/app/events/events.json`. Events drop off the site after their end date.
- **Trends:** edit `backend/app/trends/history.json`. Each point has a `series` (`qubits`, `two_qubit_fidelity` in percent, `coherence` in microseconds, `quantum_volume`, `qec_milestones` or `arxiv_quant_ph`), a `date` (`YYYY` or `YYYY-MM`), a `value`, and a source. Facility years come from `opened` in `backend/app/facilities/facilities.json`.
- **Learn:** edit `backend/app/learn/resources.json`. Link only to free resources on the provider's own site or official channel; `level` is `beginner`, `intermediate` or `advanced`.
- **Jobs:** add a company to `backend/app/jobs/job_boards.json` with `ats` set to `greenhouse`, `lever` or `ashby` and its board `token` (for Lever's EU host, add `"region": "eu"`). Companies on other systems are listed with a link to their careers page.
- **Quantum path:** the outline is `frontend/src/course/outline.ts`; each written lesson is a file in `frontend/src/course/lessons/` added to `lessons/index.ts`. Tag every question with the concepts it uses, so review and later lessons can reuse it. The design is in `docs/course-plan.md`.
- **Reading list:** edit `frontend/public/data/reading_list.json`.
- **News feeds:** edit `RSS_FEEDS` in `backend/app/news/tracker.py`.
- **Videos:** edit `QUERIES` and the limits at the top of `backend/pipeline/videos.py`. To take a video off the site, delete it from `videos` in `frontend/public/data/videos.json` and add its id under `skipped` as `{"reason": "removed", "attempts": 3, "date": "YYYY-MM-DD"}`.
- **Paper searches:** edit `QUANTUM_QUERIES` in `backend/app/knowledge_base/arxiv_fetcher.py` and `QUANTUM_KEYWORDS` in `backend/app/knowledge_base/openalex_fetcher.py`.
