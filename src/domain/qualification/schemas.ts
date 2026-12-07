import { z } from 'zod';
import { fixtureIds, outputTypes, permissionScopes, viewportIds } from './types';

export const acceptanceContractSchema = z.object({
  id: z.string().regex(/^contract_[a-z0-9-]{3,64}$/),
  version: z.literal('1.0'),
  requiredService: z.literal('synthetic-website-screenshot'),
  requiredViewports: z.array(z.enum(viewportIds)).min(1).max(3),
  maximumDemoCredits: z.number().int().min(1).max(100),
  maximumDurationMs: z.number().int().min(100).max(120_000),
  permissionScope: z.array(z.enum(permissionScopes)).min(1).max(2),
  requiredOutputType: z.enum(outputTypes),
  requireAllMandatoryChecks: z.boolean(),
  requestedFixtureId: z.enum(fixtureIds),
}).strict();

export const providerManifestSchema = z.object({
  id: z.string().regex(/^provider_[a-z0-9-]{3,64}$/),
  name: z.string().min(1).max(80),
  version: z.string().regex(/^\d+\.\d+\.\d+$/),
  service: z.literal('synthetic-website-screenshot'),
  supportedViewports: z.array(z.enum(viewportIds)).min(1).max(3),
  totalDemoCredits: z.number().int().min(1).max(100),
  completionDurationMs: z.number().int().min(100).max(120_000),
  outputType: z.enum(outputTypes),
  permissionScope: z.array(z.enum(permissionScopes)).min(1).max(2),
  fixtureVersion: z.string().regex(/^\d+\.\d+\.\d+$/),
}).strict();

const qualificationCheckSchema = z.object({
  id: z.enum(['service', 'viewports', 'budget', 'duration', 'permissions', 'output', 'mandatory-mode', 'policy-screening', 'fixture-version']),
  label: z.string().min(1).max(100),
  mandatory: z.boolean(),
}).strict();

export const qualificationSuiteSchema = z.object({
  id: z.string().regex(/^suite_[a-z0-9-]{3,64}$/),
  version: z.string().regex(/^\d+\.\d+\.\d+$/),
  fixtureVersion: z.string().regex(/^\d+\.\d+\.\d+$/),
  checks: z.array(qualificationCheckSchema).min(1),
}).strict();

export const acceptanceContractJsonSchema = {
  $schema: 'https://json-schema.org/draft/2020-12/schema',
  title: 'Pactavelle Acceptance Contract',
  type: 'object',
  additionalProperties: false,
  required: ['id', 'version', 'requiredService', 'requiredViewports', 'maximumDemoCredits', 'maximumDurationMs', 'permissionScope', 'requiredOutputType', 'requireAllMandatoryChecks', 'requestedFixtureId'],
  properties: {
    id: { type: 'string', pattern: '^contract_[a-z0-9-]{3,64}$' },
    version: { const: '1.0' },
    requiredService: { const: 'synthetic-website-screenshot' },
    requiredViewports: { type: 'array', minItems: 1, uniqueItems: true, items: { enum: viewportIds } },
    maximumDemoCredits: { type: 'integer', minimum: 1, maximum: 100, description: 'Illustrative units with no monetary value.' },
    maximumDurationMs: { type: 'integer', minimum: 100, maximum: 120000 },
    permissionScope: { type: 'array', minItems: 1, uniqueItems: true, items: { enum: permissionScopes } },
    requiredOutputType: { enum: outputTypes },
    requireAllMandatoryChecks: { type: 'boolean' },
    requestedFixtureId: { enum: fixtureIds },
  },
} as const;

export const providerManifestJsonSchema = {
  $schema: 'https://json-schema.org/draft/2020-12/schema',
  title: 'Pactavelle Synthetic Provider Manifest',
  type: 'object',
  additionalProperties: false,
  required: ['id', 'name', 'version', 'service', 'supportedViewports', 'totalDemoCredits', 'completionDurationMs', 'outputType', 'permissionScope', 'fixtureVersion'],
  properties: {
    id: { type: 'string' }, name: { type: 'string' }, version: { type: 'string' },
    service: { const: 'synthetic-website-screenshot' },
    supportedViewports: { type: 'array', items: { enum: viewportIds } },
    totalDemoCredits: { type: 'integer' }, completionDurationMs: { type: 'integer' },
    outputType: { enum: outputTypes }, permissionScope: { type: 'array', items: { enum: permissionScopes } },
    fixtureVersion: { type: 'string' },
  },
} as const;

export const qualificationResultJsonSchema = {
  $schema: 'https://json-schema.org/draft/2020-12/schema',
  title: 'Pactavelle Qualification Result',
  type: 'object',
  additionalProperties: false,
  required: ['providerId', 'suiteId', 'suiteVersion', 'contractFingerprint', 'providerManifestVersion', 'decision', 'evidence', 'qualifiedAt', 'limitations'],
  properties: {
    providerId: { type: 'string' }, suiteId: { type: 'string' }, suiteVersion: { type: 'string' },
    contractFingerprint: { type: 'string' }, providerManifestVersion: { type: 'string' },
    decision: { enum: ['eligible', 'ineligible', 'held'] },
    evidence: { type: 'array', items: { type: 'object', additionalProperties: false } },
    qualifiedAt: { type: 'string', format: 'date-time' }, limitations: { type: 'array', items: { type: 'string' } },
  },
} as const;
