import "dotenv/config";
import { z } from "zod";

// Every environment variable the backend reads, validated once at startup.
// A missing or invalid value stops the server with a readable list instead of failing later.
const schema = z
  .object({
    NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
    PORT: z.coerce.number().int().positive().default(2000),
    CORS_ORIGIN: z.string().url(),

    MONGO_URI: z.string().min(1),

    REDIS_HOST: z.string().default("localhost"),
    REDIS_PORT: z.coerce.number().int().positive().default(6379),
    REDIS_USERNAME: z.string().optional(),
    REDIS_PASSWORD: z.string().optional(),

    JWT_SECRET: z.string().min(32, "use at least 32 characters"),
    JWT_REFRESH_SECRET: z.string().min(32, "use at least 32 characters"),

    CLOUDINARY_CLOUD_NAME: z.string().min(1),
    CLOUDINARY_API_KEY: z.string().min(1),
    CLOUDINARY_API_SECRET: z.string().min(1),

    EMAIL_HOST: z.string().min(1),
    EMAIL_PORT: z.coerce.number().int().positive(),
    EMAIL_USER: z.string().min(1),
    EMAIL_PASS: z.string().min(1),
    ADMIN_EMAIL: z.string().email().optional(),

    NEW_LAUNCH_DAYS: z.coerce.number().int().positive().default(120),
    NEXT_REVALIDATE_URL: z.string().url().optional(),
    REVALIDATE_SECRET: z.string().min(16).optional(),
  })
  .refine((e) => e.JWT_SECRET !== e.JWT_REFRESH_SECRET, {
    message: "JWT_SECRET and JWT_REFRESH_SECRET must be different",
    path: ["JWT_REFRESH_SECRET"],
  });

// A blank line like `REDIS_USERNAME=` counts as "not set".
const raw = Object.fromEntries(Object.entries(process.env).filter(([, v]) => v !== ""));
const parsed = schema.safeParse(raw);

if (!parsed.success) {
  console.error("Invalid environment:\n" + parsed.error.issues.map((i) => `  - ${i.path.join(".")}: ${i.message}`).join("\n"));
  process.exit(1);
}

export const env = parsed.data;
