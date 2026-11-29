# Brooklyn Brew — Specialty Coffee & Live Rating Platform

Production-ready coffee shop and live customer voting web application for **Brooklyn Brew** (Karur, Tamil Nadu, India · +91 98765 43210).

## Features

- **30 Coffee Varieties Across 3 Traditions**:
  - **Indian Coffee (10)**: Madras Degree Coffee, Kumbakonam Filter Kaapi, Coorg Estate Black, Malabar Monsoon Espresso, Nilgiri Spice Mocha, Wayanad Jaggery Latte, Chikmagalur Pour Over, Sukku Kaapi, Araku Valley Cold Decoction, Karur Brass Tumbler Cortado
  - **American Coffee (10)**: Iced Americano, Nitro Cold Brew, Classic Hot Americano, Brooklyn Caramel Macchiato, Velvet Flat White, Maple Cinnamon Latte, Dark Chocolate Mocha, Dirty Chai Espresso, Vanilla Sweet Cream Cold Brew, Red Eye Drip
  - **Japanese Coffee (10)**: Kyoto Cold Brew, Sakura Latte, Okinawa Brown Sugar Coffee, Hario V60 Single Origin, Japanese Iced Pour Over (Kyu-rei), Matcha Espresso Fusion, Siphon Vacuum Brew, Hojicha Roasted Latte, Yuzu Espresso Tonic, Black Sesame Charcoal Latte
- **Six Signature Drinks Showcase**: Highlighted editorial section for Madras Degree Coffee, Iced Americano, Kyoto Cold Brew, Sakura Latte, Okinawa Brown Sugar Coffee, and Nitro Cold Brew.
- **Live SQLite Persistence & Dynamic Ratings**: Every submitted vote (1–5 stars) is stored in a relational `votes` table (`better-sqlite3`). Average ratings and vote totals are recalculated transactionally on the server and persist across refreshes and restarts.
- **Duplicate Submission Protection**: Signed `HttpOnly` voter session cookies paired with a `UNIQUE(coffee_id, voter_hash)` database constraint and sliding-window rate limiting prevent accidental duplicate votes per coffee.
- **Search, Filtering & Live Popular Leaderboard**: Real-time search across coffee names, origins, brew methods, and tasting notes; category tabs; price/rating/vote sorting; and a live Top-5 customer leaderboard.

## Environment & Database Configuration

Copy `.env.example` to `.env` (or configure secrets in your hosting environment):

```env
DATABASE_PATH="./data/brooklyn_brew.db"
PORT=3000
VOTER_TOKEN_SECRET="replace-with-a-long-random-secret"
```

- `DATABASE_PATH`: Path where the persistent SQLite database file is created and stored. On first boot, `src/db/database.ts` initializes the `coffees` and `votes` tables and seeds all 30 coffees and initial verified guest ratings inside a single transaction.
- `VOTER_TOKEN_SECRET`: Secret used to sign `bb_voter` HMAC-SHA256 cookies. If left empty, an ephemeral cryptographic key is generated in memory on startup.

## Installation & Running

1. Install dependencies:
   ```bash
   npm install
   ```
2. Start the development server (Express API + Vite middleware on port 3000):
   ```bash
   npm run dev
   ```
3. Type-check and build for production:
   ```bash
   npm run lint
   npm run build
   ```
4. Run the production server:
   ```bash
   NODE_ENV=production npm start
   ```
