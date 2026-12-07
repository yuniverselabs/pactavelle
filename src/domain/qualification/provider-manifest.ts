import type { ProviderManifest } from './types';
import { providerManifestSchema } from './schemas';

export function parseProviderManifest(input: unknown): ProviderManifest {
  const parsed = providerManifestSchema.parse(input);
  return { ...parsed, supportedViewports: [...new Set(parsed.supportedViewports)].sort(), permissionScope: [...new Set(parsed.permissionScope)].sort() };
}
