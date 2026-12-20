import { getStock } from '@/lib/data';
export const revalidate = 60;
export async function GET(_req, { params }) {
  const { id } = await params;
  const stock = await getStock(id);
  if (!stock) return Response.json({ error: `No tracked stock called "${id}"` }, { status: 404 });
  return Response.json(stock, { headers: { 'Cache-Control': 's-maxage=30, stale-while-revalidate=60' } });
}
