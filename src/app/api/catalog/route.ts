import { NextResponse } from 'next/server';
import { getFeatures } from '@/config/features';
import { services, viewports } from '@/fixtures/services';
import { providers } from '@/fixtures/providers';
import { screenshotFitSuite } from '@/fixtures/qualification-suites';
export const dynamic = 'force-dynamic';
export function GET() {
  const flags = getFeatures();
  return NextResponse.json({ product: { name: 'Pactavelle', category: 'AI agent qualification infrastructure', status: 'private-prototype' }, service: services[0], viewports, evidenceSuite: `${screenshotFitSuite.id}/${screenshotFitSuite.version}`, syntheticProviders: providers.map(({ id, name, version, service }) => ({ id, name, version, service, synthetic: true })), capabilities: { qualification: flags.QUALIFICATION_ENABLED ? 'implemented' : 'disabled', syntheticJobs: flags.SYNTHETIC_JOBS_ENABLED ? 'synthetic' : 'disabled', agentApi: 'disabled', mcp: 'disabled', externalProviders: 'disabled', externalUrls: 'disabled', uploads: 'disabled', purchasing: 'disabled', marketplace: 'disabled' } }, { headers: { 'Cache-Control': 'no-store' } });
}
