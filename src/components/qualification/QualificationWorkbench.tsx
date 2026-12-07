'use client';

import { useMemo, useRef, useState } from 'react';
import { fingerprintContract } from '@/domain/qualification/acceptance-contract';
import { SyntheticJobLedger, type SyntheticJob } from '@/domain/jobs/synthetic-job';
import { qualifyProvider } from '@/domain/qualification/qualification-engine';
import { receiptJson } from '@/domain/qualification/qualification-receipt';
import type { AcceptanceContract, ProviderManifest, QualificationResult, ViewportId } from '@/domain/qualification/types';
import { providers } from '@/fixtures/providers';
import { screenshotFitSuite } from '@/fixtures/qualification-suites';
import { viewports } from '@/fixtures/services';
import { websiteFixtures } from '@/fixtures/websites';
import styles from './QualificationWorkbench.module.scss';

const demoTimestamp = '2026-01-15T14:30:00.000Z';
const initialContract: AcceptanceContract = {
  id: 'contract_demo-screenshot', version: '1.0', requiredService: 'synthetic-website-screenshot',
  requiredViewports: ['mobile', 'tablet', 'desktop'], maximumDemoCredits: 20, maximumDurationMs: 10_000,
  permissionScope: ['fixture:read', 'screenshot:create'], requiredOutputType: 'image/png',
  requireAllMandatoryChecks: true, requestedFixtureId: 'studio-permitted',
};

function QualificationStatus({ decision }: { decision: QualificationResult['decision'] }) {
  return <span className={`${styles.status} ${styles[decision]}`}>{decision.toUpperCase()}</span>;
}

function DemoGuide({ step }: { step: number }) {
  const items = ['Set the requirements', 'Run the qualification suite', 'Inspect every provider’s evidence', 'Select an eligible provider', 'Carry the contract into a synthetic job', 'Run the mock provider', 'Inspect the result and decision trail'];
  return <aside className={styles.guide} aria-label="Demo progress"><span className="eyebrow">Three-minute walkthrough</span><ol>{items.map((item, index) => <li className={index + 1 <= step ? styles.complete : ''} key={item}><b>{String(index + 1).padStart(2, '0')}</b><span>{item}</span></li>)}</ol></aside>;
}

function AcceptanceContractForm({ contract, onChange, onRun }: { contract: AcceptanceContract; onChange: (next: AcceptanceContract) => void; onRun: () => void }) {
  const toggleViewport = (viewport: ViewportId) => {
    const has = contract.requiredViewports.includes(viewport);
    const next = has ? contract.requiredViewports.filter(item => item !== viewport) : [...contract.requiredViewports, viewport];
    if (next.length) onChange({ ...contract, requiredViewports: next });
  };
  return <section className={styles.contractPanel}><div className={styles.panelTitle}><div><span className="eyebrow">Acceptance contract</span><h2>Set the exact requirements.</h2></div><code>{fingerprintContract(contract)}</code></div>
    <div className={styles.formGrid}><label>Required service<select value={contract.requiredService} disabled><option>Synthetic website screenshot delivery</option></select></label>
      <fieldset><legend>Required viewports</legend><div className={styles.checkGroup}>{(Object.keys(viewports) as ViewportId[]).map(id => <label key={id}><input type="checkbox" checked={contract.requiredViewports.includes(id)} onChange={() => toggleViewport(id)} /><span>{viewports[id].label}<small>{viewports[id].width} × {viewports[id].height}</small></span></label>)}</div></fieldset>
      <label>Maximum total demo credits<input type="number" min="1" max="100" value={contract.maximumDemoCredits} onChange={event => onChange({ ...contract, maximumDemoCredits: Number(event.target.value) })} /><small>Illustrative only; no monetary value.</small></label>
      <label>Maximum execution duration<select value={contract.maximumDurationMs} onChange={event => onChange({ ...contract, maximumDurationMs: Number(event.target.value) })}><option value="7000">7 seconds</option><option value="10000">10 seconds</option><option value="15000">15 seconds</option></select></label>
      <label>Permission scope<select value={contract.permissionScope.length === 2 ? 'both' : 'read'} onChange={event => onChange({ ...contract, permissionScope: event.target.value === 'both' ? ['fixture:read', 'screenshot:create'] : ['fixture:read'] })}><option value="both">fixture:read + screenshot:create</option><option value="read">fixture:read only</option></select></label>
      <label>Required output type<select value={contract.requiredOutputType} onChange={event => onChange({ ...contract, requiredOutputType: event.target.value as AcceptanceContract['requiredOutputType'] })}><option value="image/png">image/png</option><option value="image/webp">image/webp</option></select></label>
      <label>Bundled policy fixture<select value={contract.requestedFixtureId} onChange={event => onChange({ ...contract, requestedFixtureId: event.target.value as AcceptanceContract['requestedFixtureId'] })}>{Object.values(websiteFixtures).map(fixture => <option key={fixture.id} value={fixture.id}>{fixture.label}</option>)}</select><small>Reserved <code>.example.test</code> fixtures only.</small></label>
      <label className={styles.mandatory}><input type="checkbox" checked={contract.requireAllMandatoryChecks} onChange={event => onChange({ ...contract, requireAllMandatoryChecks: event.target.checked })} /><span>Require every mandatory check to pass<small>Turning this off makes every provider ineligible.</small></span></label>
    </div><button className="button button-solid" type="button" onClick={onRun}>Run qualification suite</button>
  </section>;
}

function ProviderCandidate({ provider, result, selected, onSelect }: { provider: ProviderManifest; result: QualificationResult; selected: boolean; onSelect: () => void }) {
  const passing = result.evidence.filter(item => item.status === 'pass').length;
  return <article className={`${styles.provider} ${selected ? styles.selected : ''}`}><div><span className="eyebrow">Synthetic provider · v{provider.version}</span><QualificationStatus decision={result.decision} /></div><h3>{provider.name}</h3><p>{provider.supportedViewports.join(' · ')} · {provider.totalDemoCredits} demo credits · {(provider.completionDurationMs / 1000).toFixed(1)}s</p><div className={styles.passCount}><strong>{passing}/{result.evidence.length}</strong><span>mandatory checks passed</span></div><button className="button button-quiet" type="button" disabled={result.decision !== 'eligible'} onClick={onSelect}>{selected ? 'Selected for this contract' : result.decision === 'eligible' ? 'Select eligible provider' : 'Not eligible for selection'}</button></article>;
}

function EvidenceLedger({ result }: { result: QualificationResult }) {
  return <section className={styles.evidenceLedger}><div className={styles.panelTitle}><div><span className="eyebrow">Task-fit evidence</span><h2>{result.providerName}</h2></div><QualificationStatus decision={result.decision} /></div><div className={styles.evidenceMeta}><code>{result.suiteId}/{result.suiteVersion}</code><code>manifest/{result.providerManifestVersion}</code><code>{result.contractFingerprint}</code></div><div className={styles.evidenceRows}>{result.evidence.map(item => <details key={item.checkId} open={item.status !== 'pass'}><summary><span className={styles[item.status]}>{item.status.toUpperCase()}</span><b>{item.label}</b><small>{item.explanation}</small></summary><div><p><strong>Expected</strong><code>{JSON.stringify(item.expected)}</code></p><p><strong>Observed fixture value</strong><code>{JSON.stringify(item.observed)}</code></p></div></details>)}</div></section>;
}

function QualificationReceipt({ result, job }: { result: QualificationResult; job: SyntheticJob | null }) {
  const download = () => {
    const body = receiptJson(result);
    const url = URL.createObjectURL(new Blob([body], { type: 'application/json' }));
    const link = document.createElement('a'); link.href = url; link.download = `pactavelle-${result.contractFingerprint}-${result.providerId}.json`; link.click(); URL.revokeObjectURL(url);
  };
  return <section className={styles.receipt}><div className={styles.panelTitle}><div><span className="eyebrow">Qualification receipt</span><h2>Decision record</h2></div><button className="button button-quiet" type="button" onClick={download}>Export sanitized JSON</button></div><dl><div><dt>Contract</dt><dd>{result.contractId}</dd></div><div><dt>Fingerprint</dt><dd><code>{result.contractFingerprint}</code></dd></div><div><dt>Suite</dt><dd>{result.suiteId}/{result.suiteVersion}</dd></div><div><dt>Provider</dt><dd>{result.providerName} / v{result.providerManifestVersion}</dd></div><div><dt>Decision</dt><dd>{result.decision}</dd></div><div><dt>Synthetic status</dt><dd>{job?.status ?? 'not submitted'}</dd></div><div><dt>Timestamp</dt><dd>{result.qualifiedAt}</dd></div></dl><h3>Limitations</h3><ul>{result.limitations.map(item => <li key={item}>{item}</li>)}</ul></section>;
}

function JobTimeline({ job }: { job: SyntheticJob }) {
  return <section className={styles.timeline}><span className="eyebrow">Ordered decision events</span><h2>Job timeline</h2><ol>{job.decisionEvents.map(event => <li key={event.sequence}><b>{String(event.sequence).padStart(2, '0')}</b><div><strong>{event.status}</strong><p>{event.detail}</p><time>{event.at}</time></div></li>)}</ol></section>;
}

function SyntheticResult({ job }: { job: SyntheticJob }) {
  return <section className={`${styles.syntheticResult} ${styles[job.status]}`}><span className="eyebrow">Synthetic result</span><h2>{job.status === 'completed' ? 'Delivery completed.' : job.status === 'failed' ? 'Delivery failed safely.' : job.status === 'blocked' ? 'Output blocked.' : 'Job ready to run.'}</h2><dl><div><dt>Job ID</dt><dd><code>{job.id}</code></dd></div><div><dt>Credit state</dt><dd>{job.creditState}</dd></div><div><dt>Output released</dt><dd>{String(job.outputReleased)}</dd></div><div><dt>Result reference</dt><dd><code>{job.syntheticResultReference ?? 'none'}</code></dd></div></dl></section>;
}

export function QualificationWorkbench() {
  const [contract, setContract] = useState<AcceptanceContract>(initialContract);
  const [results, setResults] = useState<QualificationResult[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [job, setJob] = useState<SyntheticJob | null>(null);
  const [step, setStep] = useState(1);
  const [error, setError] = useState('');
  const ledger = useRef(new SyntheticJobLedger());
  const selectedProvider = providers.find(provider => provider.id === selectedId) ?? null;
  const selectedResult = results.find(result => result.providerId === selectedId) ?? null;
  const selectedEvidence = selectedResult ?? results[0] ?? null;
  const fixture = useMemo(() => websiteFixtures[contract.requestedFixtureId], [contract.requestedFixtureId]);

  const changeContract = (next: AcceptanceContract) => { setContract(next); setResults([]); setSelectedId(null); setJob(null); setStep(1); setError(''); ledger.current = new SyntheticJobLedger(); };
  const runQualification = () => { try { const next = providers.map(provider => qualifyProvider(contract, provider, screenshotFitSuite, demoTimestamp)); setResults(next); setSelectedId(null); setJob(null); setStep(3); setError(''); } catch { setError('The acceptance contract is invalid. Review the bounded fields and try again.'); } };
  const selectProvider = (providerId: string) => { setSelectedId(providerId); setJob(null); setStep(4); setError(''); };
  const submitJob = () => { if (!selectedProvider) return; try { const next = ledger.current.submit({ contract, provider: selectedProvider, suite: screenshotFitSuite, idempotencyKey: `demo_${fingerprintContract(contract)}_${selectedProvider.id}`, at: demoTimestamp }); setJob(next); setStep(6); setError(''); } catch (issue) { setError(issue instanceof Error ? issue.message : 'The synthetic job could not be submitted.'); } };
  const runJob = () => { if (!selectedProvider || !job) return; try { const next = ledger.current.run({ idempotencyKey: job.idempotencyKey, contract, provider: selectedProvider, at: '2026-01-15T14:30:08.000Z' }); setJob(next); setStep(7); setError(''); } catch (issue) { setError(issue instanceof Error ? issue.message : 'The mock provider could not run.'); } };

  return <div className={styles.shell}><header className={styles.demoHeader}><div className="container"><div><span className="eyebrow">Synthetic qualification workbench</span><h1>Prove the fit.<br /><em>Keep the evidence.</em></h1><p>You are evaluating the interaction, evidence model and owner controls—not the real-world quality of any provider.</p></div><div className={styles.fixtureCard}><span>ACTIVE FIXTURE</span><strong>{fixture.hostname}</strong><small>{fixture.category} · {fixture.policyDisposition}</small></div></div></header>
    <div className={`${styles.workspace} container`}><DemoGuide step={step} /><div className={styles.mainColumn}><AcceptanceContractForm contract={contract} onChange={changeContract} onRun={runQualification} />{error && <div className={styles.error} role="alert">{error}</div>}
      {results.length > 0 && <section className={styles.candidates}><div className={styles.panelTitle}><div><span className="eyebrow">Candidate comparison</span><h2>Same contract. Different evidence.</h2></div><code>{screenshotFitSuite.id}/{screenshotFitSuite.version}</code></div><div className={styles.providerGrid}>{providers.map((provider, index) => <ProviderCandidate key={provider.id} provider={provider} result={results[index]} selected={selectedId === provider.id} onSelect={() => selectProvider(provider.id)} />)}</div></section>}
      {selectedEvidence && <EvidenceLedger result={selectedEvidence} />}
      {selectedProvider && selectedResult && <section className={styles.jobPanel}><div><span className="eyebrow">Bounded delegation</span><h2>Carry the contract forward.</h2><p>The provider ID, manifest version, contract fingerprint, fixture and demo-credit ceiling will be locked into a temporary browser-local job.</p></div>{!job ? <button className="button button-solid" type="button" onClick={submitJob}>Create synthetic job</button> : job.status === 'queued' ? <button className="button button-solid" type="button" onClick={runJob}>Run mock provider</button> : <QualificationStatus decision={job.status === 'completed' ? 'eligible' : job.status === 'held' ? 'held' : 'ineligible'} />}</section>}
      {job && <div className={styles.resultGrid}><JobTimeline job={job} /><SyntheticResult job={job} /></div>}
      {selectedEvidence && <QualificationReceipt result={selectedEvidence} job={job} />}
    </div></div>
  </div>;
}
