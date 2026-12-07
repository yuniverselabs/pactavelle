import 'server-only';
import { z } from 'zod';

const bool = (defaultValue: boolean) => z.enum(['true', 'false']).default(String(defaultValue) as 'true' | 'false').transform(value => value === 'true');
const schema = z.object({
  PACTAVELLE_DEMO_ENABLED: bool(true), QUALIFICATION_ENABLED: bool(true), SYNTHETIC_JOBS_ENABLED: bool(true),
  AGENT_API_ENABLED: bool(false), MCP_ENABLED: bool(false), PUBLIC_REGISTRATION_ENABLED: bool(false),
  EXTERNAL_PROVIDERS_ENABLED: bool(false), EXTERNAL_URLS_ENABLED: bool(false), UPLOADS_ENABLED: bool(false),
  PURCHASING_ENABLED: bool(false), MARKETPLACE_ENABLED: bool(false), GOOGLE_AUTH_ENABLED: bool(true),
  OBSERVATORY_ENABLED: bool(true), STRIPE_MODE: z.enum(['test', 'live']).default('test'),
});

export type FeatureFlags = z.infer<typeof schema>;
const failClosed: FeatureFlags = {
  PACTAVELLE_DEMO_ENABLED: false, QUALIFICATION_ENABLED: false, SYNTHETIC_JOBS_ENABLED: false,
  AGENT_API_ENABLED: false, MCP_ENABLED: false, PUBLIC_REGISTRATION_ENABLED: false,
  EXTERNAL_PROVIDERS_ENABLED: false, EXTERNAL_URLS_ENABLED: false, UPLOADS_ENABLED: false,
  PURCHASING_ENABLED: false, MARKETPLACE_ENABLED: false, GOOGLE_AUTH_ENABLED: false,
  OBSERVATORY_ENABLED: false, STRIPE_MODE: 'test',
};

export function getFeatures(): FeatureFlags {
  const parsed = schema.safeParse(process.env);
  if (!parsed.success) {
    console.warn('Feature configuration invalid; protected capabilities disabled.');
    return failClosed;
  }
  const flags = parsed.data;
  if (flags.PURCHASING_ENABLED && flags.STRIPE_MODE !== 'test') {
    console.warn('Purchasing cannot run outside Stripe test mode in this prototype.');
    return { ...flags, PURCHASING_ENABLED: false };
  }
  return flags;
}
