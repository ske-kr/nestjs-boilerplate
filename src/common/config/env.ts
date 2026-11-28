import { z } from "zod";

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().default(8080),
  CORS_ALLOWED_ORIGINS: z.string().default("http://localhost:3000"),
  DATABASE_URL: z
    .string()
    .optional()
    .transform((v) => (v && v.trim().length > 0 ? v.trim() : undefined)),
  JWT_SECRET: z
    .string()
    .min(16)
    .default("default-local-development-secret-key-at-least-32-bytes-long"),
  JWT_ACCESS_VALIDITY_SECONDS: z.coerce.number().default(3600),
});

export const env = envSchema.parse(process.env);
