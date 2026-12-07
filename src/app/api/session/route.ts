import { NextRequest } from 'next/server';
import { z } from 'zod';
import { adminAuth, isOwner, sessionName } from '@/lib/auth';
import { getFeatures } from '@/config/features';
import { identityStore } from '@/lib/identity';
import { privateJson, sameOrigin, smallJson } from '@/lib/http';

const bodySchema = z.object({ idToken: z.string().min(20).max(10000), acceptTerms: z.literal(true) }).strict();

export async function POST(request: NextRequest) {
  if (!sameOrigin(request)) return privateJson({ error: 'Request denied.' }, 403);
  if (!getFeatures().GOOGLE_AUTH_ENABLED) return privateJson({ error: 'Sign-in is unavailable.' }, 503);
  try {
    const body = bodySchema.parse(await smallJson(request, 12000));
    const auth = adminAuth();
    if (!auth) return privateJson({ error: 'Sign-in is unavailable.' }, 503);
    const decoded = await auth.verifyIdToken(body.idToken, true);
    if (!decoded.email || !decoded.email_verified || decoded.firebase.sign_in_provider !== 'google.com') return privateJson({ error: 'Google sign-in is required.' }, 403);
    if (!getFeatures().PUBLIC_REGISTRATION_ENABLED && !(await isOwner(decoded))) return privateJson({ error: 'Registration is closed.' }, 403);
    await identityStore.acceptTerms(decoded.uid);
    const session = await auth.createSessionCookie(body.idToken, { expiresIn: 5 * 24 * 60 * 60 * 1000 });
    const response = privateJson({ ok: true });
    response.cookies.set(sessionName, session, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/', maxAge: 5 * 24 * 60 * 60 });
    return response;
  } catch { return privateJson({ error: 'Sign-in could not be completed.' }, 400); }
}

export async function DELETE(request: NextRequest) {
  if (!sameOrigin(request)) return privateJson({ error: 'Request denied.' }, 403);
  const response = privateJson({ ok: true });
  response.cookies.set(sessionName, '', { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/', maxAge: 0 });
  return response;
}
