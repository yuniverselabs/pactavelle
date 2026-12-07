import { NextRequest, NextResponse } from 'next/server';
import Stripe from 'stripe';
import { identityStore } from '@/lib/identity';
import { stripeClient, stripeConfig } from '@/lib/stripe';

export async function POST(request: NextRequest) {
  const { ready, env } = stripeConfig();
  const stripe = stripeClient();
  if (!ready || !stripe || !env.STRIPE_WEBHOOK_SECRET) return new NextResponse(null, { status: 503 });
  const length = Number(request.headers.get('content-length') ?? 0);
  if (length > 256000) return new NextResponse(null, { status: 413 });
  const raw = await request.text();
  if (new TextEncoder().encode(raw).length > 256000) return new NextResponse(null, { status: 413 });
  const signature = request.headers.get('stripe-signature');
  if (!signature) return new NextResponse(null, { status: 400 });
  let event: Stripe.Event;
  try { event = stripe.webhooks.constructEvent(raw, signature, env.STRIPE_WEBHOOK_SECRET); }
  catch { return new NextResponse(null, { status: 400 }); }
  try {
    if (event.type === 'checkout.session.completed') {
      const session = event.data.object;
      if (session.mode === 'subscription' && session.client_reference_id && typeof session.customer === 'string') {
        const subscriptionId = typeof session.subscription === 'string' ? session.subscription : session.subscription?.id;
        if (subscriptionId) {
          const subscription = await stripe.subscriptions.retrieve(subscriptionId);
          if (subscription.metadata.uid === session.client_reference_id) await identityStore.updateBilling(session.client_reference_id, session.customer, subscription.status);
        }
      }
    }
    if (event.type === 'customer.subscription.updated' || event.type === 'customer.subscription.deleted' || event.type === 'customer.subscription.created') {
      const subscription = event.data.object;
      const uid = subscription.metadata.uid;
      const customer = typeof subscription.customer === 'string' ? subscription.customer : subscription.customer.id;
      if (uid && customer) {
        const latest = await stripe.subscriptions.retrieve(subscription.id);
        await identityStore.updateBilling(uid, customer, latest.status);
      }
    }
    return new NextResponse(null, { status: 200 });
  } catch {
    console.warn('Verified billing event processing failed.');
    return new NextResponse(null, { status: 500 });
  }
}
