import type { Metadata } from 'next'
import { directorySchema } from '@/lib/schema'
import { JsonLd } from './JsonLd'

type Page = Parameters<typeof directorySchema>[0]

export function PageSchema({
  metadata,
  type = 'WebPage',
  items,
}: {
  metadata: Metadata
  type?: Page['type']
  items?: Page['items']
}) {
  const url = metadata.alternates?.canonical
  const name = metadata.openGraph?.title
  if (typeof url !== 'string' || typeof name !== 'string') return null
  return (
    <JsonLd
      data={directorySchema({
        url,
        name,
        description: metadata.description ?? undefined,
        type,
        items,
      })}
    />
  )
}
