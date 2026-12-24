import { toast } from 'sonner'

export const IMAGE_ACCEPT = 'image/jpeg,image/png,image/webp'

export function validUpload(file, model = false) {
  const limit = model ? 60 : 15
  if (!file) return false
  if (!file.size || file.size > limit * 1024 * 1024) {
    toast.error(`Choose a non-empty file up to ${limit} MB.`)
    return false
  }
  const extension = model ? /\.(glb|gltf)$/i : /\.(jpe?g|png|webp)$/i
  if (!extension.test(file.name)) {
    toast.error(model ? 'Choose a GLB or glTF file.' : 'Choose a JPEG, PNG or WebP image.')
    return false
  }
  return true
}
