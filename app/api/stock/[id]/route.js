import { getStock } from '@/lib/data';
export const revalidate = 60;
export async function GET(_req, { params }) {
  const { id } = await params;
  return Response.json(await getStock(id), { headers: { 'Cache-Control': 's-maxage=30, stale-while-revalidate=60' } });
}
