import 'server-only';
import { getFeatures } from '@/config/features';
import { product } from '@/config/product';
import { serverEnv } from './env';
import { stripeConfig } from './stripe';

export type SetupState = 'configured' | 'enabled' | 'disabled' | 'incomplete' | 'test' | 'live' | 'unavailable';
export const placeholderFields = ['legalEntity', 'supportEmail', 'legalEmail', 'physicalAddress', 'productionDomain'] as const;
export function placeholderStatus() {
  return placeholderFields.map(field => product[field]).some(value => /\[|example\.com|your[- ]/i.test(value)) ? 'incomplete' as const : 'configured' as const;
}
export function getSetupStatus() {
  const flags = getFeatures(); const env = serverEnv(); const stripe = stripeConfig();
  const capability = (value: boolean) => value ? 'enabled' as const : 'disabled' as const;
  return {
    product: product.name, environment: process.env.APP_ENV ?? 'development', version: process.env.npm_package_version ?? '0.1.0',
    buildIdentifier: process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 12) ?? 'local-development', deployment: process.env.VERCEL_ENV ?? 'local',
    authentication: flags.GOOGLE_AUTH_ENABLED && env.FIREBASE_PROJECT_ID ? 'configured' as SetupState : flags.GOOGLE_AUTH_ENABLED ? 'incomplete' as SetupState : 'disabled' as SetupState,
    administrator: env.OBSERVATORY_ADMIN_EMAIL ? 'configured' as SetupState : 'incomplete' as SetupState,
    qualification: capability(flags.QUALIFICATION_ENABLED), demo: capability(flags.PACTAVELLE_DEMO_ENABLED), syntheticJobs: capability(flags.SYNTHETIC_JOBS_ENABLED),
    agentApi: capability(flags.AGENT_API_ENABLED), mcp: capability(flags.MCP_ENABLED), externalProviders: capability(flags.EXTERNAL_PROVIDERS_ENABLED),
    externalUrls: capability(flags.EXTERNAL_URLS_ENABLED), uploads: capability(flags.UPLOADS_ENABLED), marketplace: capability(flags.MARKETPLACE_ENABLED),
    purchasing: flags.PURCHASING_ENABLED ? (stripe.ready ? 'configured' as SetupState : 'incomplete' as SetupState) : 'disabled' as SetupState,
    stripe: flags.PURCHASING_ENABLED ? 'test' as SetupState : 'disabled' as SetupState,
    registration: capability(flags.PUBLIC_REGISTRATION_ENABLED), legal: placeholderStatus(), policyVersion: product.policyVersion,
    qualificationSuiteVersion: product.evidenceSuite,
  };
}
