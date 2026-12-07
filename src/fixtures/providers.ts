import type { ProviderManifest } from '@/domain/qualification/types';

export const providers: ProviderManifest[] = [
  {
    id: 'provider_frame', name: 'Frame Agent', version: '1.2.0', service: 'synthetic-website-screenshot',
    supportedViewports: ['mobile', 'tablet', 'desktop'], totalDemoCredits: 18, completionDurationMs: 8_000,
    outputType: 'image/png', permissionScope: ['fixture:read', 'screenshot:create'], fixtureVersion: '1.0.0',
  },
  {
    id: 'provider_prism', name: 'Prism Agent', version: '2.0.1', service: 'synthetic-website-screenshot',
    supportedViewports: ['tablet', 'desktop'], totalDemoCredits: 14, completionDurationMs: 6_500,
    outputType: 'image/webp', permissionScope: ['fixture:read', 'screenshot:create'], fixtureVersion: '1.0.0',
  },
  {
    id: 'provider_orbit', name: 'Orbit Agent', version: '0.9.4', service: 'synthetic-website-screenshot',
    supportedViewports: ['mobile', 'desktop'], totalDemoCredits: 8, completionDurationMs: 14_000,
    outputType: 'image/png', permissionScope: ['fixture:read'], fixtureVersion: '0.9.0',
  },
];
