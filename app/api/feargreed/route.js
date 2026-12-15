import { getFearGreed } from '@/lib/data';
export const revalidate = 300;
export async function GET() {
  return Response.json(await getFearGreed(), { headers: { 'Cache-Control': 's-maxage=300' } });
}
