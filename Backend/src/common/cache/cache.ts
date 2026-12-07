import redis from "../../config/redis";

export const TTL = { SHORT: 300, DEFAULT: 3600, LONG: 86400 }; // seconds

// +-10% so many keys do not all expire in the same second
export const jitter = (ttl: number) => Math.round(ttl * (0.9 + Math.random() * 0.2));

// If Redis is down every helper quietly does nothing: the site gets slower, never broken.
// (redis.isReady is checked first so a request never waits in the client's offline queue.)

export async function remember<T>(key: string, ttl: number, load: () => Promise<T>): Promise<T> {
  if (redis.isReady) {
    try {
      const hit = await redis.get(key);
      if (hit) return JSON.parse(hit) as T;
    } catch (err) {
      console.error("Cache read failed:", (err as Error).message);
    }
  }
  const value = await load();
  if (redis.isReady) {
    redis.setEx(key, jitter(ttl), JSON.stringify(value)).catch((err) => console.error("Cache write failed:", err.message));
  }
  return value;
}

export async function forget(...keys: string[]) {
  if (!redis.isReady || keys.length === 0) return;
  try {
    await redis.del(keys);
  } catch (err) {
    console.error("Cache delete failed:", (err as Error).message);
  }
}

// One counter versions every product key (lists, details, related, search, new launches).
// Bumping it makes all the old keys unreachable at once, and they expire by themselves.
// No KEYS or SCAN needed.
const VERSION_KEY = "products:ver";

export async function productsVersion(): Promise<string> {
  if (!redis.isReady) return "0";
  try {
    return (await redis.get(VERSION_KEY)) ?? "0";
  } catch {
    return "0";
  }
}

export async function bumpProductsVersion() {
  if (!redis.isReady) return;
  try {
    await redis.incr(VERSION_KEY);
  } catch (err) {
    console.error("Version bump failed:", (err as Error).message);
  }
}
