import type { QualificationSuite } from '@/domain/qualification/types';

export const screenshotFitSuite: QualificationSuite = {
  id: 'suite_screenshot-fit', version: '1.0.0', fixtureVersion: '1.0.0',
  checks: [
    { id: 'service', label: 'Required service', mandatory: true },
    { id: 'viewports', label: 'Viewport coverage', mandatory: true },
    { id: 'budget', label: 'Demo credit ceiling', mandatory: true },
    { id: 'duration', label: 'Execution duration', mandatory: true },
    { id: 'permissions', label: 'Permission boundary', mandatory: true },
    { id: 'output', label: 'Output type', mandatory: true },
    { id: 'mandatory-mode', label: 'All mandatory checks required', mandatory: true },
    { id: 'policy-screening', label: 'Fixture policy screening', mandatory: true },
    { id: 'fixture-version', label: 'Fixture version', mandatory: true },
  ],
};
