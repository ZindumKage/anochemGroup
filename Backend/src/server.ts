import type { Server } from "node:http";
import mongoose from "mongoose";
import { env } from "./config/env"; // first: validates the environment before anything connects
import app from "./app";
import { connectToDatabase } from "./config/db";
import redis, { connectRedis } from "./config/redis";

let server: Server | undefined;

async function start() {
  await connectToDatabase();
  console.log("MongoDB connected");
  await connectRedis();
  console.log("Redis connected");
  server = app.listen(env.PORT, () => console.log(`Server running on port ${env.PORT}`));
}

// Stop taking requests, let in-flight ones finish, then close the databases.
async function shutdown(signal: string) {
  console.log(`Received ${signal}. Shutting down...`);
  setTimeout(() => process.exit(1), 10_000).unref(); // give up after 10s
  try {
    await new Promise<void>((resolve) => (server ? server.close(() => resolve()) : resolve()));
    await mongoose.disconnect();
    if (redis.isOpen) await redis.quit();
    process.exit(0);
  } catch (err) {
    console.error("Error during shutdown:", err);
    process.exit(1);
  }
}

["SIGINT", "SIGTERM"].forEach((signal) => process.on(signal, () => void shutdown(signal)));

start().catch((err) => {
  console.error("Failed to start:", err);
  process.exit(1);
});
