import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'RTI Online — unofficial concept',
    short_name: 'RTI concept',
    description: 'Unofficial concept for a Central Government Right to Information request. Synthetic data only.',
    start_url: '/',
    display: 'standalone',
    background_color: '#f5f3ed',
    theme_color: '#0b2f52',
  };
}
