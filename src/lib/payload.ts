import { getPayload } from 'payload'
import config from '@payload-config'

// Cached Payload local-API client for use in server actions / route handlers.
// getPayload memoizes internally, so this is safe to call per request.
export async function getPayloadClient() {
  // Local reviews deliberately exercise the checked-in snapshots without opening a database.
  if (process.env.CW_SNAPSHOT_PREVIEW === '1') throw new Error('Local snapshot preview')
  return getPayload({ config })
}
