import { readMedia } from '../../../../lib/server';

export const dynamic = 'force-dynamic';

export async function GET(_req, { params }) {
  const data = await readMedia(params.id).catch(() => null);
  const m = data && data.match(/^data:((?:image|model)\/[\w.+-]+);base64,(.+)$/);
  if (!m) return new Response('Not found', { status: 404 });
  return new Response(Buffer.from(m[2], 'base64'), {
    headers: {
      'Content-Type': m[1],
      'Cache-Control': 'public, max-age=31536000, immutable',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}
