import { NextRequest } from 'next/server';
import { currentUser } from '@/lib/auth';
import { appUrl } from '@/lib/env';
import { privateJson, sameOrigin } from '@/lib/http';
import { identityStore } from '@/lib/identity';
import { stripeClient, stripeConfig } from '@/lib/stripe';

export async function POST(request: NextRequest) {
  if (!sameOrigin(request)) return privateJson({ error: 'Request denied.' }, 403);
  const { flags, ready } = stripeConfig();
  if (!flags.PURCHASING_ENABLED) return privateJson({ error: 'Purchasing is not currently available.' }, 403);
  if (!ready) return privateJson({ error: 'Purchasing is temporarily unavailable.' }, 503);
  const user = await currentUser();
  if (!user) return privateJson({ error: 'Sign-in required.' }, 401);
  try {
    const record = await identityStore.get(user.uid);
    if (!record?.stripeCustomerId) return privateJson({ error: 'No billing account is available.' }, 404);
    const stripe = stripeClient();
    if (!stripe) return privateJson({ error: 'Purchasing is temporarily unavailable.' }, 503);
    const session = await stripe.billingPortal.sessions.create({ customer: record.stripeCustomerId, return_url: `${appUrl()}/account` });
    return privateJson({ url: session.url });
  } catch { return privateJson({ error: 'Billing portal is temporarily unavailable.' }, 503); }
}
