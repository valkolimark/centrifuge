import { getMesh, models } from './mechanics'

// Transfer the actual buffers back so the geometry is built only once.
self.onmessage = ({ data: index }) => {
  const mesh = getMesh(models[index])
  self.postMessage(mesh, [mesh.vertices.buffer, mesh.indices.buffer])
}
