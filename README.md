# LendLog

A small MERN application that tracks shared office equipment: who has each item, when it is due and what is overdue.

## Problem
Teams often lend out laptops, chargers and adapters with no reliable record, so items go missing or are promised to two people. LendLog keeps one record per item and prevents an item from being lent twice.

## Features
- Add equipment with a unique asset tag
- Check out an item with borrower name and due date
- Mark an item as returned and view its past loans
- Search by name, tag or borrower
- Filter by All, Available, Checked out or Overdue
- Delete items that are not checked out
- Input validation and clear error messages

## User workflow
1. Add an item (name and asset tag).
2. Check it out to a person with a due date.
3. Find checked-out or overdue items using the filters or search.
4. Mark it returned; the loan moves to the item's history.

## Technologies
- MongoDB Atlas and Mongoose 9
- Express 5 on Node.js
- React 18 with Vite
- Node test runner, Supertest and mongodb-memory-server

## Architecture
`React → /api → Express routes → Mongoose model → MongoDB`

```
client/src
  api.js            HTTP requests and error messages
  App.jsx           list, search, filter state
  components/       ItemForm, ItemRow
server/src
  server.js         database connection and startup
  app.js            Express app and middleware
  routes/items.js   API endpoints
  models/Item.js    schema and validation
  middleware/       central error handling
server/test         API tests
```

The current loan is stored inside the item document, so checking out is a single atomic update and two requests cannot both lend the same item.

### API
| Method | Path | Purpose |
|---|---|---|
| GET | `/api/items?status=&q=` | List, filter, search |
| POST | `/api/items` | Add `{ name, tag }` |
| POST | `/api/items/:id/checkout` | Lend `{ borrower, dueDate }` |
| POST | `/api/items/:id/return` | Return an item |
| DELETE | `/api/items/:id` | Delete an available item |

## Setup
Requirements: Node.js 20.19 or later, and a MongoDB database (Atlas or local).

```bash
git clone https://github.com/Manya170470/lendlog.git
cd lendlog/server
npm install
cp .env.example .env      # Windows: copy .env.example .env
```
Set `MONGODB_URI` in `server/.env` to your connection string.

```bash
cd ../client
npm install
```

## Run
Use two terminals.

```bash
cd server
npm run dev     # API on http://localhost:5000
```
```bash
cd client
npm run dev     # app on http://localhost:5173
```

## Testing
`cd server && npm test` (the first run downloads a MongoDB binary).

The API tests cover input validation, duplicate tags, invalid IDs, past due dates, double checkout, return history and delete rules. Adding, checking out, returning and loan history were also checked in the browser.
Tests also cover tags with spaces, search and the overdue filter.

## Issue found and fixed
`npm audit` reported 4 critical vulnerabilities linked to the MongoDB driver. Upgrading Mongoose and mongodb-memory-server brought this to 0, and the tests passed afterwards.

## Screenshots
![Item list](screenshots/home.png)
![Checked-out item](screenshots/checkout.png)
![Loan history](screenshots/history.png)
![Passing tests](screenshots/tests.png)

## Known limitations
- No login or user roles
- No pagination; loan history grows inside the item document
- Dates use UTC, so "today" changes at 05:30 IST
- Items cannot be edited
- No frontend tests
- Tags saved with spaces before the validation fix are not cleaned up

## AI development experience
I used the CodeZero (Code0) VS Code extension, with Copilot as its AI provider. The starting code was generated with Claude (Anthropic); I ran, tested and debugged it locally.

| Task | How Code0 helped | What I verified | Outcome |
|---|---|---|---|
| Fix Mongoose deprecation | Replaced `new: true` with `returnDocument: 'after'` | Reviewed the change and ran the tests | Warning removed, behaviour unchanged |
| Add API tests | Wrote tests for search and the overdue filter | Reviewed the tests and ran `npm test` | Both pass |
| Review checkout logic | Explained the atomic update and listed weaknesses such as no authorization | Compared it with `routes/items.js` | I understand how double checkout is prevented |
| Fix tag validation bug | Added a rule rejecting spaces in asset tags, with a test | Ran `npm test` | All 5 tests pass |
