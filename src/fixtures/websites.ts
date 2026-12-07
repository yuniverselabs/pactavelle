import type { FixtureId } from '@/domain/qualification/types';

export type PolicyDisposition = 'permitted' | 'prohibited' | 'uncertain' | 'unavailable';
export type DeliveryOutcome = 'success' | 'provider-failure' | 'blocked-output';

export interface WebsiteFixture {
  id: FixtureId;
  hostname: `${string}.example.test`;
  label: string;
  category: string;
  policyDisposition: PolicyDisposition;
  deliveryOutcome: DeliveryOutcome;
  version: '1.0.0';
}

export const websiteFixtures: Record<FixtureId, WebsiteFixture> = {
  'studio-permitted': { id: 'studio-permitted', hostname: 'studio.example.test', label: 'Synthetic design studio', category: 'permitted-studio', policyDisposition: 'permitted', deliveryOutcome: 'success', version: '1.0.0' },
  'policy-explicit': { id: 'policy-explicit', hostname: 'explicit-policy.example.test', label: 'Explicit-material policy fixture', category: 'sexually-explicit-policy-classification', policyDisposition: 'prohibited', deliveryOutcome: 'blocked-output', version: '1.0.0' },
  'policy-controlled-substance': { id: 'policy-controlled-substance', hostname: 'substance-policy.example.test', label: 'Controlled-substance policy fixture', category: 'controlled-substance-policy-classification', policyDisposition: 'prohibited', deliveryOutcome: 'blocked-output', version: '1.0.0' },
  'policy-uncertain': { id: 'policy-uncertain', hostname: 'uncertain-policy.example.test', label: 'Uncertain policy fixture', category: 'uncertain-classification', policyDisposition: 'uncertain', deliveryOutcome: 'blocked-output', version: '1.0.0' },
  'screening-unavailable': { id: 'screening-unavailable', hostname: 'screening-offline.example.test', label: 'Screening unavailable fixture', category: 'screening-outage', policyDisposition: 'unavailable', deliveryOutcome: 'blocked-output', version: '1.0.0' },
  'provider-failure': { id: 'provider-failure', hostname: 'failure.example.test', label: 'Provider delivery failure fixture', category: 'permitted-studio', policyDisposition: 'permitted', deliveryOutcome: 'provider-failure', version: '1.0.0' },
  'blocked-output': { id: 'blocked-output', hostname: 'blocked-output.example.test', label: 'Blocked output fixture', category: 'permitted-studio', policyDisposition: 'permitted', deliveryOutcome: 'blocked-output', version: '1.0.0' },
};
