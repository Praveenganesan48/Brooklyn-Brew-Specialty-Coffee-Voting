import Database from 'better-sqlite3';
import fs from 'node:fs';
import path from 'node:path';
import { COFFEE_SEED_DATA } from '../data/coffeeSeed.ts';
import type { CoffeeItem, CoffeeStats } from '../types/coffee.ts';

interface CoffeeRow {
  id: number;
  slug: string;
  name: string;
  category: CoffeeItem['category'];
  origin: string;
  roast_level: CoffeeItem['roast_level'];
  tasting_notes: string;
  description: string;
  brew_method: string;
  vessel_type: CoffeeItem['vessel_type'];
  price_inr: number;
  is_signature: number;
  image_url: string | null;
  rating: number;
  total_votes: number;
  user_score: number | null;
}

const IS_VERCEL = process.env.VERCEL === '1' || Boolean(process.env.VERCEL_ENV);

function resolveDatabasePath(): string {
  const configured = process.env.DATABASE_PATH?.trim();
  if (configured) {
    return path.resolve(process.cwd(), configured);
  }
  if (IS_VERCEL) {
    return '/tmp/brooklyn_brew.db';
  }
  return path.resolve(process.cwd(), './data/brooklyn_brew.db');
}

const dbPath = resolveDatabasePath();
fs.mkdirSync(path.dirname(dbPath), { recursive: true });

export const db = new Database(dbPath);
db.pragma(IS_VERCEL ? 'journal_mode = DELETE' : 'journal_mode = WAL');
db.pragma('foreign_keys = ON');

let isInitialized = false;

export function initDatabase(): void {
  if (isInitialized) return;

  db.exec(`
    CREATE TABLE IF NOT EXISTS coffees (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      category TEXT NOT NULL CHECK(category IN ('Indian Coffee', 'American Coffee', 'Japanese Coffee')),
      origin TEXT NOT NULL,
      roast_level TEXT NOT NULL,
      tasting_notes TEXT NOT NULL,
      description TEXT NOT NULL,
      brew_method TEXT NOT NULL,
      vessel_type TEXT NOT NULL,
      price_inr INTEGER NOT NULL CHECK(price_inr > 0),
      is_signature INTEGER NOT NULL DEFAULT 0 CHECK(is_signature IN (0, 1)),
      image_url TEXT,
      rating REAL NOT NULL DEFAULT 5.0,
      total_votes INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS votes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      coffee_id INTEGER NOT NULL,
      voter_hash TEXT NOT NULL,
      score INTEGER NOT NULL CHECK(score >= 1 AND score <= 5),
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (coffee_id) REFERENCES coffees(id) ON DELETE CASCADE,
      UNIQUE(coffee_id, voter_hash)
    );

    CREATE INDEX IF NOT EXISTS idx_coffees_category ON coffees(category);
    CREATE INDEX IF NOT EXISTS idx_coffees_votes_rating ON coffees(total_votes DESC, rating DESC);
    CREATE INDEX IF NOT EXISTS idx_votes_coffee_id ON votes(coffee_id);
  `);

  const countRow = db.prepare('SELECT COUNT(*) AS count FROM coffees').get() as { count: number };

  if (countRow.count === 0) {
    const insertCoffee = db.prepare(`
      INSERT INTO coffees (
        slug, name, category, origin, roast_level, tasting_notes,
        description, brew_method, vessel_type, price_inr, is_signature,
        image_url, rating, total_votes
      ) VALUES (
        @slug, @name, @category, @origin, @roast_level, @tasting_notes,
        @description, @brew_method, @vessel_type, @price_inr, @is_signature,
        @image_url, @rating, @total_votes
      )
    `);

    const insertSeedVote = db.prepare(`
      INSERT INTO votes (coffee_id, voter_hash, score)
      VALUES (?, ?, ?)
    `);

    const updateCoffeeStats = db.prepare(`
      UPDATE coffees
      SET
        total_votes = (SELECT COUNT(*) FROM votes WHERE coffee_id = ?),
        rating = COALESCE((SELECT ROUND(AVG(score), 2) FROM votes WHERE coffee_id = ?), 5.0)
      WHERE id = ?
    `);

    const seedAll = db.transaction(() => {
      for (const item of COFFEE_SEED_DATA) {
        const result = insertCoffee.run({
          slug: item.slug,
          name: item.name,
          category: item.category,
          origin: item.origin,
          roast_level: item.roast_level,
          tasting_notes: item.tasting_notes,
          description: item.description,
          brew_method: item.brew_method,
          vessel_type: item.vessel_type,
          price_inr: item.price_inr,
          is_signature: item.is_signature ? 1 : 0,
          image_url: item.image_url,
          rating: 5.0,
          total_votes: 0,
        });

        const coffeeId = Number(result.lastInsertRowid);
        item.initial_scores.forEach((score, idx) => {
          insertSeedVote.run(coffeeId, `seed-guest-${item.slug}-${idx + 1}`, score);
        });
        updateCoffeeStats.run(coffeeId, coffeeId, coffeeId);
      }
    });

    seedAll();
  }

  isInitialized = true;
}

function mapCoffeeRow(row: CoffeeRow): CoffeeItem {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    category: row.category,
    origin: row.origin,
    roast_level: row.roast_level,
    tasting_notes: row.tasting_notes,
    description: row.description,
    brew_method: row.brew_method,
    vessel_type: row.vessel_type,
    price_inr: row.price_inr,
    is_signature: row.is_signature === 1,
    image_url: row.image_url,
    rating: Number(row.rating),
    total_votes: Number(row.total_votes),
    has_voted: row.user_score !== null && row.user_score !== undefined,
    user_score: row.user_score ?? null,
  };
}

export function getAllCoffees(voterHash: string | null): CoffeeItem[] {
  initDatabase();
  const rows = db
    .prepare(
      `
      SELECT
        c.*,
        v.score AS user_score
      FROM coffees c
      LEFT JOIN votes v
        ON v.coffee_id = c.id AND v.voter_hash = ?
      ORDER BY c.id ASC
    `
    )
    .all(voterHash ?? '') as CoffeeRow[];

  return rows.map(mapCoffeeRow);
}

export function getPopularCoffees(voterHash: string | null, limit = 5): CoffeeItem[] {
  initDatabase();
  const rows = db
    .prepare(
      `
      SELECT
        c.*,
        v.score AS user_score
      FROM coffees c
      LEFT JOIN votes v
        ON v.coffee_id = c.id AND v.voter_hash = ?
      ORDER BY c.total_votes DESC, c.rating DESC, c.id ASC
      LIMIT ?
    `
    )
    .all(voterHash ?? '', limit) as CoffeeRow[];

  return rows.map(mapCoffeeRow);
}

export function getCoffeeById(coffeeId: number, voterHash: string | null): CoffeeItem | null {
  initDatabase();
  const row = db
    .prepare(
      `
      SELECT
        c.*,
        v.score AS user_score
      FROM coffees c
      LEFT JOIN votes v
        ON v.coffee_id = c.id AND v.voter_hash = ?
      WHERE c.id = ?
    `
    )
    .get(voterHash ?? '', coffeeId) as CoffeeRow | undefined;

  return row ? mapCoffeeRow(row) : null;
}

export function getCoffeeStats(): CoffeeStats {
  initDatabase();
  const row = db
    .prepare(
      `
      SELECT
        COUNT(*) AS totalCoffees,
        COALESCE(SUM(total_votes), 0) AS totalVotes,
        COALESCE(ROUND((SELECT AVG(score) FROM votes), 2), 0) AS averageRating
      FROM coffees
    `
    )
    .get() as { totalCoffees: number; totalVotes: number; averageRating: number };

  return {
    totalCoffees: Number(row.totalCoffees),
    totalVotes: Number(row.totalVotes),
    averageRating: Number(row.averageRating),
  };
}

export type CastVoteResult =
  | { status: 'ok'; coffee: CoffeeItem }
  | { status: 'not_found' }
  | { status: 'duplicate'; coffee: CoffeeItem };

export function castCoffeeVote(
  coffeeId: number,
  voterHash: string,
  score: number
): CastVoteResult {
  initDatabase();
  const executeVote = db.transaction((): CastVoteResult => {
    const existingCoffee = db
      .prepare('SELECT id FROM coffees WHERE id = ?')
      .get(coffeeId) as { id: number } | undefined;

    if (!existingCoffee) {
      return { status: 'not_found' };
    }

    const existingVote = db
      .prepare('SELECT id FROM votes WHERE coffee_id = ? AND voter_hash = ?')
      .get(coffeeId, voterHash) as { id: number } | undefined;

    if (existingVote) {
      const current = getCoffeeById(coffeeId, voterHash);
      return { status: 'duplicate', coffee: current! };
    }

    db.prepare('INSERT INTO votes (coffee_id, voter_hash, score) VALUES (?, ?, ?)').run(
      coffeeId,
      voterHash,
      score
    );

    db.prepare(
      `
      UPDATE coffees
      SET
        total_votes = (SELECT COUNT(*) FROM votes WHERE coffee_id = ?),
        rating = COALESCE((SELECT ROUND(AVG(score), 2) FROM votes WHERE coffee_id = ?), 5.0)
      WHERE id = ?
    `
    ).run(coffeeId, coffeeId, coffeeId);

    const updated = getCoffeeById(coffeeId, voterHash);
    return { status: 'ok', coffee: updated! };
  });

  return executeVote();
}
