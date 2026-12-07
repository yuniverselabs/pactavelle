export const viewportIds = ['mobile', 'tablet', 'desktop'] as const;
export type ViewportId = (typeof viewportIds)[number];

export const permissionScopes = ['fixture:read', 'screenshot:create'] as const;
export type PermissionScope = (typeof permissionScopes)[number];

export const outputTypes = ['image/png', 'image/webp'] as const;
export type OutputType = (typeof outputTypes)[number];

export const fixtureIds = [
  'studio-permitted',
  'policy-explicit',
  'policy-controlled-substance',
  'policy-uncertain',
  'screening-unavailable',
  'provider-failure',
  'blocked-output',
] as const;
export type FixtureId = (typeof fixtureIds)[number];

export interface AcceptanceContract {
  id: string;
  version: '1.0';
  requiredService: 'synthetic-website-screenshot';
  requiredViewports: ViewportId[];
  maximumDemoCredits: number;
  maximumDurationMs: number;
  permissionScope: PermissionScope[];
  requiredOutputType: OutputType;
  requireAllMandatoryChecks: boolean;
  requestedFixtureId: FixtureId;
}

export interface ProviderManifest {
  id: string;
  name: string;
  version: string;
  service: 'synthetic-website-screenshot';
  supportedViewports: ViewportId[];
  totalDemoCredits: number;
  completionDurationMs: number;
  outputType: OutputType;
  permissionScope: PermissionScope[];
  fixtureVersion: string;
}

export type CheckId =
  | 'service'
  | 'viewports'
  | 'budget'
  | 'duration'
  | 'permissions'
  | 'output'
  | 'mandatory-mode'
  | 'policy-screening'
  | 'fixture-version';

export interface QualificationCheck {
  id: CheckId;
  label: string;
  mandatory: boolean;
}

export interface QualificationSuite {
  id: string;
  version: string;
  fixtureVersion: string;
  checks: QualificationCheck[];
}

export type EvidenceStatus = 'pass' | 'fail' | 'held';

export interface CheckEvidence {
  checkId: CheckId;
  label: string;
  mandatory: boolean;
  expected: unknown;
  observed: unknown;
  status: EvidenceStatus;
  explanation: string;
}

export type QualificationDecision = 'eligible' | 'ineligible' | 'held';

export interface QualificationResult {
  providerId: string;
  providerName: string;
  suiteId: string;
  suiteVersion: string;
  contractId: string;
  contractFingerprint: string;
  providerManifestVersion: string;
  decision: QualificationDecision;
  evidence: CheckEvidence[];
  qualifiedAt: string;
  limitations: string[];
}

export interface QualificationReceipt extends QualificationResult {
  receiptVersion: '1.0';
  synthetic: true;
}
