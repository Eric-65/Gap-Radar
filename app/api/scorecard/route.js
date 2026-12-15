import { getScorecard } from '@/lib/data';
export const revalidate = 1800;
export async function GET() {
  return Response.json(await getScorecard(), { headers: { 'Cache-Control': 's-maxage=600, stale-while-revalidate=1800' } });
}
