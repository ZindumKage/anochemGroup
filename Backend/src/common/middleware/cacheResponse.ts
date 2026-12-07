import type { NextFunction, Request, Response } from "express";
import redis from "../../config/redis";
import { jitter, productsVersion, TTL } from "../cache/cache";

// Caches a successful GET response for the product routes.
// The key uses the VALIDATED params and query (put this after validate()), so a visitor cannot
// fill the cache with endless made-up query strings, and it contains the products version.
export const cacheResponse = (prefix: string, ttl: number = TTL.DEFAULT) => async (req: Request, res: Response, next: NextFunction) => {
  if (!redis.isReady) return next();
  try {
    const key = `${prefix}:v${await productsVersion()}:${JSON.stringify([req.params, res.locals.query ?? null])}`;

    const hit = await redis.get(key);
    if (hit) {
      res.setHeader("X-Cache", "HIT");
      return res.json(JSON.parse(hit));
    }

    res.setHeader("X-Cache", "MISS");
    const send = res.json.bind(res);
    res.json = (body: unknown) => {
      if (res.statusCode === 200) {
        redis.setEx(key, jitter(ttl), JSON.stringify(body)).catch((err) => console.error("Cache write failed:", err.message));
      }
      return send(body);
    };
    next();
  } catch (err) {
    console.error("Cache middleware error:", (err as Error).message);
    next();
  }
};
