# LendLog
Tracks shared office equipment: who has each item, when it is due and what is overdue.

## Features
- Add equipment with a unique asset tag
- Check out with borrower and due date; mark returned
- Search by name, tag or borrower; filter by status
- Loan history per item
- Server-side validation; checked-out items cannot be deleted or lent twice

## Technologies
MongoDB, Mongoose, Express 5, Node.js, React 18, Vite

## Architecture
`React (client) → /api → Express routes → Mongoose model → MongoDB`

- `server/src`: `routes`, `models`, `middleware`, app and startup
- `client/src`: `api.js` (HTTP), `App.jsx` (list state), `components`

The current loan is embedded in the item, so checkout is a single atomic update.

| Method | Path | Purpose |
|---|---|---|
| GET | /api/items?status=&q= | List, filter, search |
| POST | /api/items | Add `{name, tag}` |
| POST | /api/items/:id/checkout | Lend `{borrower, dueDate}` |
| POST | /api/items/:id/return | Return |
| DELETE | /api/items/:id | Delete an available item |

## Setup and run
Needs Node.js 20+ and MongoDB (local or Atlas).

    cd server && npm install && cp .env.example .env && npm run dev
    cd client && npm install && npm run dev     # second terminal

Open http://localhost:5173. Run API tests with `cd server && npm test` (the first run downloads a MongoDB binary).

## Screenshots
_Add: list view, checked-out and overdue items, a validation error._

## Known limitations
- No login or roles
- No pagination; history grows inside the item document
- Dates use UTC, so "today" changes at 05:30 in India
- No editing of items; no frontend tests

## AI development experience
_Write this from your own Code0 sessions. For each of 3–5 tasks:_

| Task | What Code0 did | What I verified | Outcome |
|---|---|---|---|
| | | | |
