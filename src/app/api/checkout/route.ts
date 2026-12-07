import { NextRequest } from 'next/server';
import { z } from 'zod';
import { currentUser } from '@/lib/auth';
import { appUrl } from '@/lib/env';
import { privateJson, sameOrigin, smallJson } from '@/lib/http';
import { identityStore } from '@/lib/identity';
import { stripeClient, stripeConfig } from '@/lib/stripe';

const schema = z.object({ plan: z.enum(['starter', 'pro']) }).strict();
export async function POST(request: NextRequest) {
  if (!sameOrigin(request)) return privateJson({ error: 'Request denied.' }, 403);
  const { flags, ready, env } = stripeConfig();
  if (!flags.PURCHASING_ENABLED) return privateJson({ error: 'Purchasing is not currently available.' }, 403);
  if (!ready) return privateJson({ error: 'Purchasing is temporarily unavailable.' }, 503);
  const user = await currentUser();
  if (!user) return privateJson({ error: 'Sign-in required.' }, 401);
  try {
    const { plan } = schema.parse(await smallJson(request));
    const record = await identityStore.get(user.uid);
    if (!record?.termsAcceptedAt) return privateJson({ error: 'Terms acceptance required.' }, 403);
    const stripe = stripeClient();
    if (!stripe) return privateJson({ error: 'Purchasing is temporarily unavailable.' }, 503);
    const session = await stripe.checkout.sessions.create({
      mode: 'subscription',
      line_items: [{ price: plan === 'starter' ? env.STRIPE_PRICE_STARTER! : env.STRIPE_PRICE_PRO!, quantity: 1 }],
      ...(record.stripeCustomerId ? { customer: record.stripeCustomerId } : { customer_email: user.email }),
      client_reference_id: user.uid,
      metadata: { uid: user.uid },
      subscription_data: { metadata: { uid: user.uid } },
      success_url: `${appUrl()}/account?checkout=success`,
      cancel_url: `${appUrl()}/pricing`,
    });
    return privateJson({ url: session.url });
  } catch { return privateJson({ error: 'Checkout could not be started.' }, 400); }
}
