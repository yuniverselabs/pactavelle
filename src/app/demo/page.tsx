import type { Metadata } from 'next';
import { getFeatures } from '@/config/features';
import { Notice } from '@/components/Notice';
import { QualificationWorkbench } from '@/components/qualification/QualificationWorkbench';
export const metadata: Metadata = { title: 'Synthetic qualification demo', description: 'Walk through a deterministic, synthetic agent qualification and job decision trail.', alternates: { canonical: '/demo' } };
export const dynamic = 'force-dynamic';
export default function Demo() {
  const flags = getFeatures();
  if (!flags.PACTAVELLE_DEMO_ENABLED || !flags.QUALIFICATION_ENABLED || !flags.SYNTHETIC_JOBS_ENABLED) return <main id="main-content" className="container page"><span className="eyebrow">Synthetic demo</span><h1>Qualification is unavailable.</h1><Notice tone="warn">The owner has disabled one or more required prototype capabilities. No fallback execution is available.</Notice></main>;
  return <main id="main-content"><QualificationWorkbench /></main>;
}
