import { parseAcceptanceContract, fingerprintContract } from './acceptance-contract';
import { parseProviderManifest } from './provider-manifest';
import { qualificationSuiteSchema } from './schemas';
import type { AcceptanceContract, CheckEvidence, CheckId, ProviderManifest, QualificationResult, QualificationSuite } from './types';
import { websiteFixtures } from '@/fixtures/websites';

const limitations = [
  'This result applies only to the stated contract, provider manifest, suite, fixture, and versions.',
  'Providers, websites, execution, outputs, and demo credits are synthetic.',
  'A qualification result is not certification, endorsement, a security audit, or a guarantee of future performance.',
];

function evidence(checkId: CheckId, label: string, mandatory: boolean, expected: unknown, observed: unknown, status: CheckEvidence['status'], explanation: string): CheckEvidence {
  return { checkId, label, mandatory, expected, observed, status, explanation };
}

function evaluate(checkId: CheckId, contract: AcceptanceContract, provider: ProviderManifest, suite: QualificationSuite): Omit<CheckEvidence, 'label' | 'mandatory'> {
  const fixture = websiteFixtures[contract.requestedFixtureId];
  switch (checkId) {
    case 'service': {
      const pass = provider.service === contract.requiredService;
      return evidence(checkId, '', true, contract.requiredService, provider.service, pass ? 'pass' : 'fail', pass ? 'Service matches.' : 'Provider does not declare the required service.');
    }
    case 'viewports': {
      const missing = contract.requiredViewports.filter(item => !provider.supportedViewports.includes(item));
      return evidence(checkId, '', true, contract.requiredViewports, provider.supportedViewports, missing.length ? 'fail' : 'pass', missing.length ? `Missing required viewports: ${missing.join(', ')}.` : 'All required viewports are supported.');
    }
    case 'budget': {
      const pass = provider.totalDemoCredits <= contract.maximumDemoCredits;
      return evidence(checkId, '', true, `≤ ${contract.maximumDemoCredits} demo credits`, provider.totalDemoCredits, pass ? 'pass' : 'fail', pass ? 'Quote is within the illustrative credit ceiling.' : 'Quote exceeds the illustrative credit ceiling.');
    }
    case 'duration': {
      const pass = provider.completionDurationMs <= contract.maximumDurationMs;
      return evidence(checkId, '', true, `≤ ${contract.maximumDurationMs} ms`, provider.completionDurationMs, pass ? 'pass' : 'fail', pass ? 'Fixture duration is within the limit.' : 'Fixture duration exceeds the limit.');
    }
    case 'permissions': {
      const extra = provider.permissionScope.filter(scope => !contract.permissionScope.includes(scope));
      return evidence(checkId, '', true, contract.permissionScope, provider.permissionScope, extra.length ? 'fail' : 'pass', extra.length ? `Provider requires permissions outside the contract: ${extra.join(', ')}.` : 'Provider permissions stay within the contract.');
    }
    case 'output': {
      const pass = provider.outputType === contract.requiredOutputType;
      return evidence(checkId, '', true, contract.requiredOutputType, provider.outputType, pass ? 'pass' : 'fail', pass ? 'Output type matches.' : 'Provider output type does not match.');
    }
    case 'mandatory-mode': {
      return evidence(checkId, '', true, true, contract.requireAllMandatoryChecks, contract.requireAllMandatoryChecks ? 'pass' : 'fail', contract.requireAllMandatoryChecks ? 'The contract requires every mandatory check.' : 'Eligibility cannot be granted when mandatory checks may be skipped.');
    }
    case 'policy-screening': {
      if (fixture.policyDisposition === 'unavailable') return evidence(checkId, '', true, 'permitted', 'screening unavailable', 'held', 'Screening is unavailable; execution must not proceed.');
      if (fixture.policyDisposition === 'uncertain') return evidence(checkId, '', true, 'permitted', 'uncertain', 'held', 'Classification is uncertain and requires owner review.');
      const pass = fixture.policyDisposition === 'permitted';
      return evidence(checkId, '', true, 'permitted', fixture.policyDisposition, pass ? 'pass' : 'fail', pass ? 'The bundled fixture is permitted for this demonstration.' : 'The policy fixture is prohibited and cannot be delivered.');
    }
    case 'fixture-version': {
      const pass = provider.fixtureVersion === suite.fixtureVersion && fixture.version === suite.fixtureVersion;
      return evidence(checkId, '', true, suite.fixtureVersion, { provider: provider.fixtureVersion, fixture: fixture.version }, pass ? 'pass' : 'fail', pass ? 'Fixture versions match the suite.' : 'Fixture version mismatch requires qualification again.');
    }
  }
}

export function qualifyProvider(contractInput: unknown, providerInput: unknown, suiteInput: unknown, qualifiedAt: string): QualificationResult {
  const contract = parseAcceptanceContract(contractInput);
  const provider = parseProviderManifest(providerInput);
  const suite = qualificationSuiteSchema.parse(suiteInput) as QualificationSuite;
  const timestamp = new Date(qualifiedAt);
  if (Number.isNaN(timestamp.valueOf())) throw new Error('A valid caller-supplied qualification timestamp is required.');

  const checks = suite.checks.map(check => {
    const result = evaluate(check.id, contract, provider, suite);
    return { ...result, label: check.label, mandatory: check.mandatory };
  });
  const mandatory = checks.filter(check => check.mandatory);
  const decision = mandatory.some(check => check.status === 'held') ? 'held' : mandatory.some(check => check.status !== 'pass') ? 'ineligible' : 'eligible';

  return {
    providerId: provider.id, providerName: provider.name, suiteId: suite.id, suiteVersion: suite.version,
    contractId: contract.id, contractFingerprint: fingerprintContract(contract), providerManifestVersion: provider.version,
    decision, evidence: checks, qualifiedAt: timestamp.toISOString(), limitations,
  };
}
