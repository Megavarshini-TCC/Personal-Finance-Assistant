import { Request, Response, NextFunction } from 'express';
import { env } from '../config/env';
import { db } from '../config/db';
import { users } from '../db/schema';
import { eq, sql } from 'drizzle-orm';

declare global {
  namespace Express {
    interface Request {
      userId: number;
    }
  }
}

let devUserInitialized = false;

/**
 * Phase 1: Injects a hardcoded dev userId into every request.
 * This middleware ensures the dev user exists in the DB (upserts on first request).
 * Replace this with real session/OIDC auth in Phase 2.
 */
export async function devUserMiddleware(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    // Ensure dev user exists in DB on first request
    if (!devUserInitialized) {
      const existing = await db
        .select()
        .from(users)
        .where(eq(users.id, env.DEV_USER_ID))
        .limit(1);

      if (existing.length === 0) {
        // Insert dev user — use upsert on email to be safe
        await db.execute(
          sql`INSERT INTO users (name, email, provider, time_zone)
              VALUES ('Dev User', 'dev@localhost', 'dev', 'Asia/Kolkata')
              ON CONFLICT (email) DO NOTHING`
        );
        // Re-fetch to get the actual ID
        const [created] = await db.select().from(users).where(eq(users.email, 'dev@localhost'));
        if (created) {
          // Update DEV_USER_ID in memory for this process
          (env as { DEV_USER_ID: number }).DEV_USER_ID = created.id;
        }
      }
      devUserInitialized = true;
    }

    req.userId = env.DEV_USER_ID;
    next();
  } catch (err) {
    next(err);
  }
}
