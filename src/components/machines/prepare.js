import { models } from './mechanics.js'

// The largest assembly has over 300k vertices. Build it off the UI thread.
// On unsupported browsers the viewer falls back to its normal synchronous getMesh.
const pending = new Map()
export function prepare(index) {
  if (!models[index] || models[index].mesh || typeof Worker === 'undefined') return
  if (!pending.has(index)) {
    const job = new Promise((resolve) => {
      const worker = new Worker(new URL('./mesh.worker.js', import.meta.url))
      const done = () => {
        worker.terminate()
        resolve(undefined)
      }
      worker.onmessage = ({ data }) => {
        models[index].mesh ??= data
        done()
      }
      worker.onerror = done
      worker.onmessageerror = done
      worker.postMessage(index)
    })
    pending.set(
      index,
      job.catch(() => {}).finally(() => pending.delete(index)),
    )
  }
  return pending.get(index)
}
