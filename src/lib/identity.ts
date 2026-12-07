import 'server-only';
import { adminAuth } from './auth';

export interface IdentityRecord {
  uid: string;
  email: string | null;
  displayName: string | null;
  stripeCustomerId: string | null;
  planStatus: string;
  termsAcceptedAt: string | null;
  createdAt: string;
  lastAccessedAt: string | null;
}

export interface IdentityStore {
  get(uid: string): Promise<IdentityRecord | null>;
  updateBilling(uid: string, customerId: string, planStatus: string): Promise<void>;
  acceptTerms(uid: string): Promise<void>;
}

// Firebase Auth user metadata and custom claims are sufficient for this prototype.
// A database-backed adapter can implement the same interface later.
export const identityStore: IdentityStore = {
  async get(uid) {
    const auth = adminAuth();
    if (!auth) return null;
    const user = await auth.getUser(uid);
    return {
      uid: user.uid, email: user.email ?? null, displayName: user.displayName ?? null,
      stripeCustomerId: typeof user.customClaims?.stripeCustomerId === 'string' ? user.customClaims.stripeCustomerId : null,
      planStatus: typeof user.customClaims?.planStatus === 'string' ? user.customClaims.planStatus : 'none',
      termsAcceptedAt: typeof user.customClaims?.termsAcceptedAt === 'string' ? user.customClaims.termsAcceptedAt : null,
      createdAt: user.metadata.creationTime,
      lastAccessedAt: user.metadata.lastSignInTime ?? null,
    };
  },
  async updateBilling(uid, customerId, planStatus) {
    const auth = adminAuth();
    if (!auth) throw new Error('Authentication unavailable');
    const user = await auth.getUser(uid);
    await auth.setCustomUserClaims(uid, { ...user.customClaims, stripeCustomerId: customerId, planStatus });
  },
  async acceptTerms(uid) {
    const auth = adminAuth();
    if (!auth) throw new Error('Authentication unavailable');
    const user = await auth.getUser(uid);
    await auth.setCustomUserClaims(uid, { ...user.customClaims, termsAcceptedAt: new Date().toISOString() });
  },
};
