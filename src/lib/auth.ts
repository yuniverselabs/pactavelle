import 'server-only';
import { cert, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth, type DecodedIdToken } from 'firebase-admin/auth';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { serverEnv } from './env';

export const sessionName = 'pactavelle_session';

export function adminAuth() {
  const env = serverEnv();
  if (!env.FIREBASE_PROJECT_ID || !env.FIREBASE_CLIENT_EMAIL || !env.FIREBASE_PRIVATE_KEY) return null;
  if (!getApps().length) initializeApp({ credential: cert({ projectId: env.FIREBASE_PROJECT_ID, clientEmail: env.FIREBASE_CLIENT_EMAIL, privateKey: env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n') }) });
  return getAuth();
}

export async function currentUser(): Promise<DecodedIdToken | null> {
  const token = (await cookies()).get(sessionName)?.value;
  const auth = adminAuth();
  if (!token || !auth) return null;
  try {
    const user = await auth.verifySessionCookie(token, true);
    if (!user.email || !user.email_verified || user.firebase?.sign_in_provider !== 'google.com') return null;
    return user;
  } catch { return null; }
}

export async function requireUser() {
  const user = await currentUser();
  if (!user) redirect('/sign-in');
  return user;
}

export async function isOwner(user: DecodedIdToken) {
  const email = serverEnv().OBSERVATORY_ADMIN_EMAIL;
  return Boolean(email && user.email?.toLowerCase() === email.toLowerCase());
}
