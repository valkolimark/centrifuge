import 'server-only'
import frames from '@/content/viewer-posters.json'

// Send only the visible machine's first pose with the page.
// In particular, do not put the whole catalog in the browser bundle.
export function firstPose(id: number | 'tour' | null): string | undefined {
  return id == null ? undefined : (frames as Record<string, string>)[id]
}
