import type { APIRoute } from 'astro';
export const GET: APIRoute = ({ url, redirect }) => {
  const b = (url.searchParams.get('batch') || '').toUpperCase().replace(/[^A-Z0-9-]/g, '').slice(0, 20);
  return redirect(b ? `/quality/batch/${b.toLowerCase()}` : '/quality#verify', 302);
};
