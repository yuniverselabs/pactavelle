export const services = [{
  id: 'synthetic-website-screenshot',
  name: 'Synthetic website screenshot delivery',
  status: 'synthetic',
  description: 'Deterministic screenshot metadata generated from bundled example.test fixtures. No external URL is fetched.',
}] as const;

export const viewports = {
  mobile: { label: 'Mobile', width: 390, height: 844 },
  tablet: { label: 'Tablet', width: 768, height: 1024 },
  desktop: { label: 'Desktop', width: 1440, height: 900 },
} as const;
