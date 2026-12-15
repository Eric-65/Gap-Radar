import { getStats } from '@/lib/data';
export const revalidate = 60;
export async function GET() {
  return Response.json(await getStats(), { headers: { 'Cache-Control': 's-maxage=60, stale-while-revalidate=120' } });
}
