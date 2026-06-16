# BidHub

BidHub is a dark-themed, neon-orange auction marketplace — inspired by eBay-style
bidding. It now ships as a **full-stack app**: a static HTML/CSS/vanilla-JS
frontend plus a small **Node.js / Express backend** that persists everything
to a local JSON file. No external APIs, no third-party database, no build step.

## Features

- **Sign up / sign in** — real backend auth with hashed & salted passwords
  (PBKDF2 via Node's built-in `crypto`), session cookies.
- **Listings** — create listings with title, category, description, starting
  price, bid increment, and auction duration.
- **Image uploads** — drag-and-drop or click-to-upload, images are uploaded to
  the server (via `multer`) and saved under `public/uploads/`.
- **Live bidding** — place bids with minimum-increment validation, live
  countdown timers, full bid history — all enforced server-side.
- **Search & browse** — full-text search, category filters, and sorting
  (ending soon, newest, price, most bids) — handled by the backend.
- **Dashboard** — overview stats, "my listings", "my bids" with win/lose/outbid
  status, account info.
- **Seed data** — 8 demo listings (each with a custom illustration matching the
  item) + a demo account (`demo@bidhub.io` / `demo1234`), generated
  automatically the first time the server runs.

## Tech stack

- **Backend**: Node.js + Express, `multer` for image uploads, `cookie-parser`
  for session cookies. Data is stored in `data/db.json` — a flat JSON file,
  no database server required.
- **Frontend**: plain HTML/CSS/vanilla JS (`public/`). `public/js/api.js` is
  the API client that talks to the backend over `fetch()`.
- **Images**: the 8 demo listings each have a hand-crafted SVG illustration in
  `public/images/seed/` (no stock photos, no external image APIs).

## Project structure

```
bidhub/
├── server.js              # Express app + REST API + static file server
├── package.json
├── data/
│   └── db.json             # created automatically on first run (users, listings, sessions)
├── gen_images.py           # script used to generate the demo SVG illustrations
└── public/
    ├── index.html, signin.html, signup.html, search.html,
    │   create-listing.html, listing.html, dashboard.html
    ├── css/style.css       # dark / neon-orange design system
    ├── js/
    │   ├── api.js           # frontend API client (fetch wrapper)
    │   └── ui.js             # shared navbar/footer, listing cards, image upload widget
    ├── images/seed/         # demo listing illustrations (SVG)
    └── uploads/              # user-uploaded listing images (created at runtime)
```

## Running it

Requires [Node.js](https://nodejs.org/) 18+.

```bash
cd bidhub
npm install
npm start
```

Then open **http://localhost:3000** in your browser.

The first time the server starts, it creates `data/db.json` with the demo
account and 8 seeded listings (countdowns are computed relative to the moment
the server starts, so they'll look "live").

To use a different port:

```bash
PORT=4000 npm start
```

## REST API

All endpoints are under `/api`. Session auth uses an `httpOnly` cookie set on
sign in / sign up.

| Method | Endpoint                | Description                              |
|--------|-------------------------|-------------------------------------------|
| GET    | `/api/categories`       | List available categories                |
| POST   | `/api/auth/signup`      | Create an account (body: name, email, password) |
| POST   | `/api/auth/login`       | Sign in (body: email, password)          |
| POST   | `/api/auth/logout`      | Sign out                                  |
| GET    | `/api/auth/me`          | Get the current signed-in user (or null) |
| GET    | `/api/listings`         | List/search listings (`q`, `category`, `sort`, `sellerId`, `bidderId`, `limit`) |
| GET    | `/api/listings/:id`     | Get a single listing                     |
| POST   | `/api/listings`         | Create a listing (auth required, `multipart/form-data` with optional `images[]`) |
| DELETE | `/api/listings/:id`     | Delete your own listing (auth required)  |
| POST   | `/api/listings/:id/bids`| Place a bid (auth required, body: `amount`) |
| GET    | `/api/me/bids`          | Get the current user's bids across all listings |

## Important notes / limitations

- This is a demo backend: passwords are hashed (good!) but there's no email
  verification, rate limiting, HTTPS, or CSRF protection — don't deploy it
  as-is to the public internet with real user data.
- All data lives in `data/db.json`. To reset to a fresh demo state, stop the
  server, delete `data/db.json` (and optionally the contents of
  `public/uploads/`), and restart.
- Auction end times are enforced server-side when placing bids, and displayed
  client-side via a live countdown.

## Customization

- Colors and theme tokens live at the top of `public/css/style.css`
  (`:root` variables) — tweak `--orange`, `--bg`, etc.
- Categories are defined in `server.js` (`CATEGORIES`) and `public/js/api.js`
  (`CATEGORIES`) — keep both in sync.
- Seed listings and their images are defined in `server.js`
  (`buildSeedDB`) / `public/images/seed/`.
