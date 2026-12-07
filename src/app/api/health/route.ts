import { NextResponse } from 'next/server';
import { getFeatures } from '@/config/features';
export const dynamic = 'force-dynamic';
export function GET() {
  const flags = getFeatures();
  return NextResponse.json({ status: 'ok', product: 'Pactavelle', version: process.env.npm_package_version ?? '0.1.0', environment: process.env.VERCEL_ENV ?? process.env.APP_ENV ?? 'development', capabilities: { qualification: flags.QUALIFICATION_ENABLED ? 'enabled' : 'disabled', demo: flags.PACTAVELLE_DEMO_ENABLED ? 'enabled' : 'disabled', syntheticJobs: flags.SYNTHETIC_JOBS_ENABLED ? 'enabled' : 'disabled' } }, { headers: { 'Cache-Control': 'no-store' } });
}
