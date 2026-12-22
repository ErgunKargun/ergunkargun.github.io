import type { APIRoute } from 'astro';
import { profile } from '../data/facts.ts';

export const GET: APIRoute = () =>
  new Response(
    JSON.stringify(
      {
        name: profile.name,
        short_name: profile.name,
        start_url: '/',
        display: 'browser',
        background_color: '#f8f6f0',
        theme_color: '#f8f6f0',
        icons: [
          { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
        ],
      },
      null,
      2,
    ),
    { headers: { 'Content-Type': 'application/manifest+json; charset=utf-8' } },
  );
