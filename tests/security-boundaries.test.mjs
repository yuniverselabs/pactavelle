import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const checkout = fs.readFileSync(new URL('../src/app/api/checkout/route.ts', import.meta.url), 'utf8');
const portal = fs.readFileSync(new URL('../src/app/api/customer-portal/route.ts', import.meta.url), 'utf8');
const features = fs.readFileSync(new URL('../src/config/features.ts', import.meta.url), 'utf8');

test('purchasing defaults closed and server gated', () => {
  assert.match(features, /PURCHASING_ENABLED: bool\(false\)/);
  assert.match(checkout, /if \(!flags\.PURCHASING_ENABLED\)/);
  assert.match(portal, /if \(!flags\.PURCHASING_ENABLED\)/);
  assert.match(checkout, /stripeConfig\(\)/);
});

test('secrets are not returned by setup status', () => {
  const status = fs.readFileSync(new URL('../src/lib/setup-status.ts', import.meta.url), 'utf8');
  assert.doesNotMatch(status, /STRIPE_SECRET_KEY|FIREBASE_PRIVATE_KEY/);
  assert.match(status, /incomplete/);
});

test('protected pages use server authorization', () => {
  const auth = fs.readFileSync(new URL('../src/lib/auth.ts', import.meta.url), 'utf8');
  const observatory = fs.readFileSync(new URL('../src/app/observatory/page.tsx', import.meta.url), 'utf8');
  assert.match(auth, /verifySessionCookie/);
  assert.match(observatory, /isOwner\(user\)/);
});

test('consequential Pactavelle capabilities default closed', () => {
  for (const flag of ['AGENT_API_ENABLED','MCP_ENABLED','PUBLIC_REGISTRATION_ENABLED','EXTERNAL_PROVIDERS_ENABLED','EXTERNAL_URLS_ENABLED','UPLOADS_ENABLED','PURCHASING_ENABLED','MARKETPLACE_ENABLED']) {
    assert.match(features, new RegExp(`${flag}: bool\\(false\\)`));
  }
});

test('disabled agent and MCP interfaces are not exposed as routes', () => {
  assert.equal(fs.existsSync(new URL('../src/app/api/agent', import.meta.url)), false);
  assert.equal(fs.existsSync(new URL('../src/app/api/mcp', import.meta.url)), false);
});

test('Observatory remains server-authorized and has no activation controls', () => {
  const observatory = fs.readFileSync(new URL('../src/app/observatory/page.tsx', import.meta.url), 'utf8');
  assert.match(observatory, /requireUser\(\)/);
  assert.match(observatory, /isOwner\(user\)/);
  assert.doesNotMatch(observatory, /onClick|type=["']checkbox/);
});
