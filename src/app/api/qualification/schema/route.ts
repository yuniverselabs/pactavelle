import { NextResponse } from 'next/server';
import { getFeatures } from '@/config/features';
import { acceptanceContractJsonSchema, providerManifestJsonSchema, qualificationResultJsonSchema } from '@/domain/qualification/schemas';
export const dynamic = 'force-dynamic';
export function GET() {
  if (!getFeatures().QUALIFICATION_ENABLED) return NextResponse.json({ error: 'Qualification is not currently available.' }, { status: 503, headers: { 'Cache-Control': 'no-store' } });
  return NextResponse.json({ status: 'implemented', synthetic: true, suite: 'screenshot-fit/1.0', schemas: { acceptanceContract: acceptanceContractJsonSchema, providerManifest: providerManifestJsonSchema, qualificationResult: qualificationResultJsonSchema }, limitations: ['Read-only endpoint.', 'The current provider catalog and execution environment are synthetic.', 'No agent transaction or MCP endpoint is enabled.'] }, { headers: { 'Cache-Control': 'no-store' } });
}
