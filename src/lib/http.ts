import 'server-only';
import { NextRequest, NextResponse } from 'next/server';
import { appUrl } from './env';

export function sameOrigin(request: NextRequest) {
  const origin = request.headers.get('origin');
  return Boolean(origin && origin === new URL(appUrl()).origin);
}

export function privateJson(body: object, status = 200) {
  return NextResponse.json(body, { status, headers: { 'Cache-Control': 'private, no-store' } });
}

export async function smallJson(request: NextRequest, maxBytes = 4096): Promise<unknown> {
  const length = Number(request.headers.get('content-length') ?? 0);
  if (length > maxBytes) throw new Error('Request too large');
  const body = await request.text();
  if (new TextEncoder().encode(body).length > maxBytes) throw new Error('Request too large');
  return JSON.parse(body) as unknown;
}
