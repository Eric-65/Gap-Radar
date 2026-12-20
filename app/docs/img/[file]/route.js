import { readFileSync } from 'node:fs';
import { screenshotFiles, screenshotPath } from '@/lib/docs';

// Docs screenshots live in /docs/screenshots (shared with GitHub and GitBook); serve them at build time.
export const dynamic = 'force-static';
export const dynamicParams = false;
export const generateStaticParams = () => screenshotFiles().map((file) => ({ file }));

export async function GET(_req, { params }) {
  const { file } = await params;
  if (!screenshotFiles().includes(file)) return new Response('Not found', { status: 404 });
  const type = file.endsWith('.png') ? 'image/png' : 'image/jpeg';
  return new Response(readFileSync(screenshotPath(file)), {
    headers: { 'Content-Type': type, 'Cache-Control': 'public, max-age=86400' },
  });
}
