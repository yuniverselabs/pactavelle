import 'server-only';
import Stripe from 'stripe';
import { getFeatures } from '@/config/features';
import { serverEnv } from './env';

export function stripeConfig() {
  const flags = getFeatures();
  const env = serverEnv();
  const key = env.STRIPE_SECRET_KEY;
  const ready = Boolean(flags.PURCHASING_ENABLED && flags.STRIPE_MODE === 'test' && key?.startsWith('sk_test_') && env.STRIPE_WEBHOOK_SECRET?.startsWith('whsec_') && env.STRIPE_PRICE_STARTER?.startsWith('price_') && env.STRIPE_PRICE_PRO?.startsWith('price_'));
  return { ready, env, flags };
}

export function stripeClient() {
  const { ready, env } = stripeConfig();
  return ready && env.STRIPE_SECRET_KEY ? new Stripe(env.STRIPE_SECRET_KEY) : null;
}
