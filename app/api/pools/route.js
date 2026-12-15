import { getRwaPools, getTrendingSolana } from '@/lib/data';
export const revalidate = 60;
export async function GET() {
  const [rwa, trending] = await Promise.all([getRwaPools(), getTrendingSolana()]);
  return Response.json({ rwa, trending }, { headers: { 'Cache-Control': 's-maxage=60, stale-while-revalidate=120' } });
}
