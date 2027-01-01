import { searchCatalog } from '@/lib/search/catalog'

export const dynamic = 'force-static'
export const revalidate = 3600

export async function GET() {
  return Response.json(await searchCatalog(), {
    headers: {
      'X-Robots-Tag': 'noindex',
      'Cache-Control': 'public, max-age=300, stale-while-revalidate=3600',
    },
  })
}
