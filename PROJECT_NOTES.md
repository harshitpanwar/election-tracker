# Election Tracker — Project Notes

## Goal
A custom election results website that scrapes the ECI website in real-time (via polling) and displays results on an interactive India map with constituency-level drill-down.

## Data Source
- Base URL: `https://results.eci.gov.in/ResultAcGenMay2026`
- Configured in `backend/.env` → `ELECTION_BASE_URL`

## URL Patterns Scraped
| Page | Pattern | Data |
|---|---|---|
| Landing | `index.htm` | Active states, top-5 party tallies |
| State detail | `partywiseresult-{stateCode}.htm` | Full party list, colors, party IDs |
| Party wins | `partywisewinresult-{partyId}{stateCode}.htm` | Constituency winner, votes, margin |

## Active States (May 2026)
| State | Code |
|---|---|
| Assam | S03 |
| Kerala | S11 |
| Puducherry | U07 |
| Tamil Nadu | S22 |
| West Bengal | S25 |

## Architecture

```
election-tracker/
├── backend/
│   ├── src/
│   │   ├── config/config.js        — env vars
│   │   ├── models/
│   │   │   ├── SyncMeta.js         — last scrape time, status
│   │   │   ├── StateResult.js      — party tallies per state
│   │   │   └── ConstituencyResult.js — constituency-level results
│   │   ├── scrapers/
│   │   │   ├── browser.js          — Playwright browser singleton
│   │   │   ├── landingPage.js      — scrape index.htm
│   │   │   ├── statePage.js        — scrape partywiseresult-*.htm
│   │   │   └── partyWinPage.js     — scrape partywisewinresult-*.htm
│   │   ├── jobs/pollJob.js         — node-cron orchestrator
│   │   ├── routes/api.js           — REST API
│   │   └── app.js                  — Express entry point
│   └── .env
└── frontend/
    └── src/
        ├── api/client.js           — axios API calls
        ├── hooks/useRefreshTimer.js — 30s countdown + auto-refresh
        ├── components/
        │   ├── IndiaMap.jsx        — react-simple-maps state map
        │   ├── StateCard.jsx       — state summary card
        │   └── RefreshBar.jsx      — bottom refresh timer bar
        └── pages/
            ├── LandingPage.jsx     — India map + state cards
            └── StateDetailPage.jsx — party tally + constituency table
```

## Tech Stack
- **Backend**: Node.js, Express, Mongoose, Playwright, node-cron, cheerio
- **Frontend**: React 19, Vite, Tailwind CSS v4, react-simple-maps, react-router-dom, axios
- **Database**: MongoDB (local)

## How to Run

### Prerequisites
- MongoDB running locally on port 27017
- Node.js v20+

### Backend
```bash
cd backend
npm start
# Server: http://localhost:5000
# Scraper runs immediately on startup, then every 2 minutes
```

### Frontend
```bash
cd frontend
npm run dev
# UI: http://localhost:5173
```

## API Endpoints
| Method | URL | Description |
|---|---|---|
| GET | `/api/meta` | Scrape status + last update time |
| GET | `/api/states` | All active states with party tallies |
| GET | `/api/states/:code` | Single state detail |
| GET | `/api/states/:code/constituencies?page=1&limit=20` | Paginated constituency results |

## Frontend Features
- **Landing page**: India SVG map (orange = active election state), state cards with party color bar
- **State detail page**: Party tally grid with colors, paginated constituency table with top-3 party columns
- **30-second auto-refresh**: Progress bar at bottom, manual "Refresh now" button
- **Dark theme**: #0f1117 background throughout

## Changing the Election
To point to a different election, update `ELECTION_BASE_URL` in `backend/.env` and restart the backend.

---
*Last updated: 2026-05-07*
