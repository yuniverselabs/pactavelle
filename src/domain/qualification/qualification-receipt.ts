import type { QualificationReceipt, QualificationResult } from './types';

export function createQualificationReceipt(result: QualificationResult): QualificationReceipt {
  return {
    receiptVersion: '1.0', synthetic: true,
    providerId: result.providerId, providerName: result.providerName,
    suiteId: result.suiteId, suiteVersion: result.suiteVersion,
    contractId: result.contractId, contractFingerprint: result.contractFingerprint,
    providerManifestVersion: result.providerManifestVersion, decision: result.decision,
    evidence: result.evidence.map(item => ({ ...item })),
    qualifiedAt: result.qualifiedAt, limitations: [...result.limitations],
  };
}

export function receiptJson(result: QualificationResult) {
  return JSON.stringify(createQualificationReceipt(result), null, 2);
}
