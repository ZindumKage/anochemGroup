import express from "express";
import helmet from "helmet";
import cors from "cors";
import cookieParser from "cookie-parser";
import rateLimit from "express-rate-limit";
import mongoose from "mongoose";
import { env } from "./config/env";
import redis from "./config/redis";
import { sanitizeMiddleware } from "./common/middleware/sanitize";
import { errorHandler, notFoundHandler } from "./common/errors/errorHandler";
import authRoutes from "./modules/auth/auth.routes";
import productRoutes from "./modules/products/products.routes";
import adminProductRoutes from "./modules/products/products.admin.routes";
import contactRoutes from "./modules/contact/contact.routes";
import catalogAdminRoutes from "./modules/catalog/catalog.routes";
import siteRoutes from "./modules/site/site.routes";
import siteAdminRoutes from "./modules/site/site.admin.routes";
import uploadsRoutes from "./modules/uploads/uploads.routes";
import contactAdminRoutes from "./modules/contact/contact.admin.routes";

// Builds the Express app. server.ts starts it, so tests can import this without opening a port.
const app = express();
app.set("trust proxy", 1);

app.use(express.json());
app.use(cookieParser());
app.use(helmet());
const allowedOrigins = [
  env.CORS_ORIGIN,
  "http://localhost:3000",
  "http://localhost:5173",
].filter(Boolean);

app.use(
  cors({
    origin: (origin, cb) => {
      if (!origin || allowedOrigins.includes(origin)) {
        return cb(null, true);
      }

      console.error("Blocked CORS origin:", origin);
      return cb(new Error("CORS not allowed for this origin"));
    },
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true,
  }),
);
app.use(sanitizeMiddleware);

// Health checks come before the rate limiters so monitors are never blocked.
app.get("/health", (_req, res) => res.json({ status: "ok" }));
app.get("/ready", (_req, res) => {
  const mongo = mongoose.connection.readyState === 1;
  const cache = redis.isOpen;
  res.status(mongo && cache ? 200 : 503).json({ mongo, redis: cache });
});

const limiter = (limit: number, windowMs: number, message: string) =>
  rateLimit({
    windowMs,
    limit,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: message },
  });

app.use(
  "/api/auth/login",
  limiter(10, 15 * 60 * 1000, "Too many login attempts. Try again later."),
);
app.use(
  "/api/contact",
  limiter(5, 60 * 60 * 1000, "Too many messages. Please try again later."),
);
app.use(
  limiter(100, 15 * 60 * 1000, "Too many requests, please try again later."),
);

app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);
app.use("/api/admin", adminProductRoutes);
app.use("/api/contact", contactRoutes);
app.use("/api/admin", catalogAdminRoutes);
app.use("/api", siteRoutes);
app.use("/api/admin", siteAdminRoutes);
app.use("/api/admin", uploadsRoutes);
app.use("/api/admin", contactAdminRoutes);

app.get("/", (_req, res) => res.send("API is running..."));

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
