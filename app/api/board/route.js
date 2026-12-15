import { getBoard } from '@/lib/data';
export const revalidate = 60;
export async function GET() {
  return Response.json(await getBoard(), { headers: { 'Cache-Control': 's-maxage=30, stale-while-revalidate=60' } });
}
