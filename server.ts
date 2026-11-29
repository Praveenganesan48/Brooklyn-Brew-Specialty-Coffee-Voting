import crypto from 'node:crypto';
import path from 'node:path';
import dotenv from 'dotenv';
import express from 'express';
import type { Request, Response } from 'express';
import {
  castCoffeeVote,
  getAllCoffees,
  getCoffeeStats,
  getPopularCoffees,
  initDatabase,
} from './src/db/database.ts';

dotenv.config();

const PORT = Number(process.env.PORT) || 3000;
const IS_PRODUCTION = process.env.NODE_ENV === 'production';
const VOTER_COOKIE_NAME = 'bb_voter';
const SIGNING_SECRET =
  process.env.VOTER_TOKEN_SECRET?.trim() || crypto.randomBytes(32).toString('hex');

initDatabase();

const app = express();
app.set('trust proxy', true);
app.disable('x-powered-by');
app.use(express.json({ limit: '16kb' }));

app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

function parseCookies(cookieHeader: string | undefined): Record<string, string> {
  const cookies: Record<string, string> = {};
  if (!cookieHeader) {
    return cookies;
  }
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (key) {
      try {
        cookies[key] = decodeURIComponent(val);
      } catch {
        cookies[key] = val;
      }
    }
  }
  return cookies;
}

function signToken(rawId: string): string {
  const sig = crypto.createHmac('sha256', SIGNING_SECRET).update(rawId).digest('hex');
  return `${rawId}.${sig}`;
}

function verifyToken(token: string | undefined): string | null {
  if (!token) return null;
  const dotIdx = token.lastIndexOf('.');
  if (dotIdx <= 0) return null;
  const rawId = token.slice(0, dotIdx);
  const providedSig = token.slice(dotIdx + 1);
  if (!/^[a-f0-9-]{16,64}$/i.test(rawId) || !/^[a-f0-9]{64}$/i.test(providedSig)) {
    return null;
  }
  const expectedSig = crypto.createHmac('sha256', SIGNING_SECRET).update(rawId).digest('hex');
  const a = Buffer.from(providedSig, 'hex');
  const b = Buffer.from(expectedSig, 'hex');
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return null;
  }
  return rawId;
}

function hashVoterId(rawId: string): string {
  return crypto.createHmac('sha256', SIGNING_SECRET).update(`voter:${rawId}`).digest('hex');
}

function isHttpsRequest(req: Request): boolean {
  if (req.secure) return true;
  const forwarded = req.headers['x-forwarded-proto'];
  if (typeof forwarded === 'string') {
    return forwarded.split(',')[0].trim().toLowerCase() === 'https';
  }
  return false;
}

function setVoterCookie(req: Request, res: Response, signedToken: string): void {
  const maxAgeSeconds = 60 * 60 * 24 * 180;
  const parts = [
    `${VOTER_COOKIE_NAME}=${encodeURIComponent(signedToken)}`,
    'Path=/',
    `Max-Age=${maxAgeSeconds}`,
    'HttpOnly',
  ];

  if (isHttpsRequest(req)) {
    parts.push('SameSite=None', 'Secure', 'Partitioned');
  } else {
    parts.push('SameSite=Lax');
  }

  res.setHeader('Set-Cookie', parts.join('; '));
}

function resolveOrIssueVoterHash(req: Request, res: Response, issueIfMissing: boolean): string | null {
  const cookies = parseCookies(req.headers.cookie);
  const existingId = verifyToken(cookies[VOTER_COOKIE_NAME]);
  if (existingId) {
    return hashVoterId(existingId);
  }

  if (!issueIfMissing) {
    return null;
  }

  const newId = crypto.randomUUID();
  const signed = signToken(newId);
  setVoterCookie(req, res, signed);
  return hashVoterId(newId);
}

// Simple in-memory sliding window rate limiter per voter/IP for vote endpoint
const recentVoteTimestamps = new Map<string, number[]>();

function isRateLimited(key: string): boolean {
  const now = Date.now();
  const windowMs = 60_000;
  const maxRequests = 35;
  const timestamps = (recentVoteTimestamps.get(key) ?? []).filter((ts) => now - ts < windowMs);
  if (timestamps.length >= maxRequests) {
    recentVoteTimestamps.set(key, timestamps);
    return true;
  }
  timestamps.push(now);
  recentVoteTimestamps.set(key, timestamps);
  return false;
}

app.get('/api/health', (_req, res) => {
  try {
    const stats = getCoffeeStats();
    res.json({ ok: true, stats });
  } catch (err) {
    console.error('Health check failed:', err);
    res.status(500).json({ ok: false, error: 'Database unavailable' });
  }
});

app.get('/api/coffees', (req, res) => {
  try {
    const voterHash = resolveOrIssueVoterHash(req, res, true);
    const coffees = getAllCoffees(voterHash);
    const popular = getPopularCoffees(voterHash, 5);
    const stats = getCoffeeStats();
    res.json({ coffees, popular, stats });
  } catch (err) {
    console.error('Failed to fetch coffees:', err);
    res.status(500).json({ error: 'Unable to load the coffee menu right now.' });
  }
});

app.post('/api/coffees/:id/vote', (req, res) => {
  try {
    const rawId = req.params.id;
    if (!/^\d+$/.test(rawId)) {
      res.status(400).json({ error: 'Invalid coffee identifier.' });
      return;
    }

    const coffeeId = Number.parseInt(rawId, 10);
    if (!Number.isSafeInteger(coffeeId) || coffeeId <= 0) {
      res.status(400).json({ error: 'Invalid coffee identifier.' });
      return;
    }

    const rawScore = req.body?.score ?? 5;
    const score = typeof rawScore === 'number' ? rawScore : Number(rawScore);
    if (!Number.isInteger(score) || score < 1 || score > 5) {
      res.status(400).json({ error: 'Rating score must be a whole number between 1 and 5.' });
      return;
    }

    const voterHash = resolveOrIssueVoterHash(req, res, true)!;
    const rateKey = `${voterHash}:${req.ip ?? 'unknown'}`;
    if (isRateLimited(rateKey)) {
      res.status(429).json({ error: 'Too many votes submitted quickly. Please wait a moment.' });
      return;
    }

    const result = castCoffeeVote(coffeeId, voterHash, score);

    if (result.status === 'not_found') {
      res.status(404).json({ error: 'Coffee variety not found.' });
      return;
    }

    if (result.status === 'duplicate') {
      res.status(409).json({
        error: `You have already voted for ${result.coffee.name}.`,
        alreadyVoted: true,
        coffee: result.coffee,
        popular: getPopularCoffees(voterHash, 5),
        stats: getCoffeeStats(),
      });
      return;
    }

    res.status(201).json({
      message: `Thank you for rating ${result.coffee.name} (${score}/5).`,
      coffee: result.coffee,
      popular: getPopularCoffees(voterHash, 5),
      stats: getCoffeeStats(),
    });
  } catch (err) {
    console.error('Failed to cast vote:', err);
    res.status(500).json({ error: 'Could not save your vote. Please try again.' });
  }
});

async function startServer() {
  if (!IS_PRODUCTION) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Brooklyn Brew server running at http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Server startup error:', err);
  process.exit(1);
});
