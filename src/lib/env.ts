import 'server-only';
import { z } from 'zod';

const envSchema = z.object({
  APP_URL: z.url().optional(),
  OBSERVATORY_ADMIN_EMAIL: z.email().optional(),
  FIREBASE_PROJECT_ID: z.string().min(1).optional(),
  FIREBASE_CLIENT_EMAIL: z.email().optional(),
  FIREBASE_PRIVATE_KEY: z.string().min(1).optional(),
  STRIPE_SECRET_KEY: z.string().optional(),
  STRIPE_WEBHOOK_SECRET: z.string().optional(),
  STRIPE_PRICE_STARTER: z.string().optional(),
  STRIPE_PRICE_PRO: z.string().optional(),
});

export function serverEnv() {
  const parsed = envSchema.safeParse(process.env);
  if (!parsed.success) {
    console.warn('Server configuration contains invalid values.');
    return {} as z.infer<typeof envSchema>;
  }
  return parsed.data;
}

export function appUrl() {
  return serverEnv().APP_URL ?? (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : 'http://localhost:5446');
}
