import { fingerprintContract, parseAcceptanceContract } from '@/domain/qualification/acceptance-contract';
import { qualifyProvider } from '@/domain/qualification/qualification-engine';
import { isEligible } from '@/domain/qualification/qualification-result';
import { parseProviderManifest } from '@/domain/qualification/provider-manifest';
import type { AcceptanceContract, ProviderManifest, QualificationResult, QualificationSuite } from '@/domain/qualification/types';
import { websiteFixtures } from '@/fixtures/websites';

export type JobStatus = 'draft' | 'qualified' | 'queued' | 'running' | 'completed' | 'held' | 'blocked' | 'failed' | 'cancelled';
export interface DecisionEvent { sequence: number; status: JobStatus; at: string; detail: string; }
export interface SyntheticJob {
  id: string; idempotencyKey: string; contractFingerprint: string; selectedProviderId: string;
  selectedProviderVersion: string; requestedFixtureId: string; requiredOutputs: string[];
  maximumPermittedDemoCredits: number; quotedDemoCredits: number; status: JobStatus;
  decisionEvents: DecisionEvent[]; syntheticResultReference: string | null; outputReleased: boolean;
  creditState: 'none' | 'reserved' | 'settled' | 'released'; createdAt: string; updatedAt: string;
  qualification: QualificationResult;
}

function identifier(prefix: string, source: string) {
  let hash = 0;
  for (let index = 0; index < source.length; index += 1) hash = Math.imul(31, hash) + source.charCodeAt(index) | 0;
  return `${prefix}_${(hash >>> 0).toString(16).padStart(8, '0')}`;
}

export class SyntheticJobLedger {
  private jobs = new Map<string, SyntheticJob>();

  list() { return [...this.jobs.values()].map(job => structuredClone(job)); }
  reservedCredits() { return this.list().filter(job => job.creditState === 'reserved').reduce((sum, job) => sum + job.quotedDemoCredits, 0); }
  settledCredits() { return this.list().filter(job => job.creditState === 'settled').reduce((sum, job) => sum + job.quotedDemoCredits, 0); }

  submit(input: { contract: unknown; provider: unknown; suite: QualificationSuite; idempotencyKey: string; at: string }): SyntheticJob {
    const existing = this.jobs.get(input.idempotencyKey);
    if (existing) return structuredClone(existing);
    if (!/^[a-zA-Z0-9_-]{8,80}$/.test(input.idempotencyKey)) throw new Error('Invalid idempotency key.');
    const contract = parseAcceptanceContract(input.contract);
    const provider = parseProviderManifest(input.provider);
    const qualification = qualifyProvider(contract, provider, input.suite, input.at);
    const timestamp = new Date(input.at).toISOString();
    const initialStatus: JobStatus = qualification.decision === 'held' ? 'held' : qualification.decision === 'ineligible' ? 'blocked' : 'qualified';
    const job: SyntheticJob = {
      id: identifier('job', `${input.idempotencyKey}:${fingerprintContract(contract)}`), idempotencyKey: input.idempotencyKey,
      contractFingerprint: fingerprintContract(contract), selectedProviderId: provider.id, selectedProviderVersion: provider.version,
      requestedFixtureId: contract.requestedFixtureId, requiredOutputs: contract.requiredViewports.map(viewport => `${viewport}:${contract.requiredOutputType}`),
      maximumPermittedDemoCredits: contract.maximumDemoCredits, quotedDemoCredits: provider.totalDemoCredits,
      status: initialStatus, decisionEvents: [{ sequence: 1, status: initialStatus, at: timestamp, detail: initialStatus === 'qualified' ? 'Qualification rechecked at submission.' : 'Submission stopped by qualification evidence.' }],
      syntheticResultReference: null, outputReleased: false, creditState: 'none', createdAt: timestamp, updatedAt: timestamp, qualification,
    };
    if (isEligible(qualification)) {
      const committed = this.reservedCredits() + this.settledCredits();
      if (committed + provider.totalDemoCredits > contract.maximumDemoCredits) {
        job.status = 'blocked';
        job.decisionEvents.push({ sequence: 2, status: 'blocked', at: timestamp, detail: 'Budget includes existing reservations and would be exceeded.' });
      } else {
        job.creditState = 'reserved';
        job.status = 'queued';
        job.decisionEvents.push({ sequence: 2, status: 'queued', at: timestamp, detail: 'Illustrative credits reserved once by idempotency key.' });
      }
    }
    this.jobs.set(input.idempotencyKey, job);
    return structuredClone(job);
  }

  run(input: { idempotencyKey: string; contract: AcceptanceContract; provider: ProviderManifest; at: string }): SyntheticJob {
    const job = this.jobs.get(input.idempotencyKey);
    if (!job) throw new Error('Synthetic job not found.');
    if (job.status === 'completed' || job.status === 'failed' || job.status === 'blocked') return structuredClone(job);
    const contract = parseAcceptanceContract(input.contract);
    const provider = parseProviderManifest(input.provider);
    if (fingerprintContract(contract) !== job.contractFingerprint) throw new Error('Material contract changes require qualification again.');
    if (provider.id !== job.selectedProviderId || provider.version !== job.selectedProviderVersion) throw new Error('Provider substitution is not allowed.');
    if (job.status !== 'queued' || job.creditState !== 'reserved') throw new Error('Job is not eligible to run.');
    const timestamp = new Date(input.at).toISOString();
    job.status = 'running';
    job.decisionEvents.push({ sequence: job.decisionEvents.length + 1, status: 'running', at: timestamp, detail: 'Mock provider started against a bundled example.test fixture.' });
    const fixture = websiteFixtures[contract.requestedFixtureId];
    if (fixture.deliveryOutcome === 'provider-failure') {
      job.status = 'failed'; job.creditState = 'released';
      job.decisionEvents.push({ sequence: job.decisionEvents.length + 1, status: 'failed', at: timestamp, detail: 'Synthetic provider failure; reserved demo credits released.' });
    } else if (fixture.deliveryOutcome === 'blocked-output') {
      job.status = 'blocked'; job.creditState = 'released'; job.outputReleased = false;
      job.decisionEvents.push({ sequence: job.decisionEvents.length + 1, status: 'blocked', at: timestamp, detail: 'Synthetic output quarantined and reserved demo credits released.' });
    } else {
      job.status = 'completed'; job.creditState = 'settled'; job.outputReleased = true;
      job.syntheticResultReference = `synthetic://${job.id}/${fixture.id}/result.json`;
      job.decisionEvents.push({ sequence: job.decisionEvents.length + 1, status: 'completed', at: timestamp, detail: 'Synthetic delivery completed; illustrative credits settled exactly once.' });
    }
    job.updatedAt = timestamp;
    this.jobs.set(input.idempotencyKey, job);
    return structuredClone(job);
  }
}
