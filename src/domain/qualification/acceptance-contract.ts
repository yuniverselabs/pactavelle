import type { AcceptanceContract } from './types';
import { acceptanceContractSchema } from './schemas';

function canonicalize(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(canonicalize).join(',')}]`;
  if (value && typeof value === 'object') {
    return `{${Object.entries(value as Record<string, unknown>).sort(([a], [b]) => a.localeCompare(b)).map(([key, item]) => `${JSON.stringify(key)}:${canonicalize(item)}`).join(',')}}`;
  }
  return JSON.stringify(value);
}

export function parseAcceptanceContract(input: unknown): AcceptanceContract {
  const parsed = acceptanceContractSchema.parse(input);
  return { ...parsed, requiredViewports: [...new Set(parsed.requiredViewports)].sort(), permissionScope: [...new Set(parsed.permissionScope)].sort() };
}

export function fingerprintContract(input: unknown): string {
  const contract = parseAcceptanceContract(input);
  const canonical = canonicalize(contract);
  let hash = 2166136261;
  for (let index = 0; index < canonical.length; index += 1) {
    hash ^= canonical.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return `pact_${(hash >>> 0).toString(16).padStart(8, '0')}`;
}
