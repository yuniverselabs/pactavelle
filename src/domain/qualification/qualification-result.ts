import type { QualificationResult } from './types';

export function isEligible(result: QualificationResult) {
  return result.decision === 'eligible' && result.evidence.filter(item => item.mandatory).every(item => item.status === 'pass');
}

export function resultMatches(result: QualificationResult, contractFingerprint: string, providerVersion: string) {
  return result.contractFingerprint === contractFingerprint && result.providerManifestVersion === providerVersion;
}
