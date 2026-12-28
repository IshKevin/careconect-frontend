import type { MetadataRoute } from 'next';
import { PORTAL } from '@/lib/portal';
import { PORTAL_NAME } from '@/lib/portals';

// Web app manifest (install to home screen). Icons from isanomed-infra/brand, served from public/brand/.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: PORTAL_NAME[PORTAL],
    short_name: PORTAL_NAME[PORTAL],
    start_url: '/',
    display: 'standalone',
    background_color: '#ffffff',
    theme_color: '#048679',
    icons: [
      { src: '/brand/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/brand/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: '/brand/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  };
}
