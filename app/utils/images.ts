import type { SupabaseClient } from '@supabase/supabase-js'

export const imageBucket = 'ramen-images'
export const imageError = '5MB以内のJPEG・PNG・WebP画像を選択してください。'
const jpegQuality = 0.92
type Crop = { width: number, height: number }
type ImageSettings = { prefix: string, crop?: Crop }

export function isValidImageFile(file: File) {
  return ['image/jpeg', 'image/png', 'image/webp'].includes(file.type)
    && file.size > 0 && file.size <= 5 * 1024 * 1024
}

async function cropImage(file: File, crop: Crop) {
  const canvas = document.createElement('canvas')
  const image = await createImageBitmap(file)
  try {
    canvas.width = crop.width
    canvas.height = crop.height
    const context = canvas.getContext('2d')
    if (!context) throw new Error('画像を変換できませんでした。')
    const scale = Math.max(canvas.width / image.width, canvas.height / image.height)
    const width = image.width * scale
    const height = image.height * scale
    context.fillStyle = 'white'
    context.fillRect(0, 0, canvas.width, canvas.height)
    context.drawImage(image, (canvas.width - width) / 2, (canvas.height - height) / 2, width, height)
  } finally {
    image.close()
  }
  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error('画像を変換できませんでした。')), 'image/jpeg', jpegQuality)
  })
}

export async function uploadImage(client: SupabaseClient, file: File, settings: ImageSettings) {
  if (!isValidImageFile(file)) throw new Error(imageError)
  const image = settings.crop ? await cropImage(file, settings.crop) : file
  const path = `${settings.prefix}/${crypto.randomUUID()}.${image.type.split('/')[1]}`
  const { error } = await client.storage.from(imageBucket).upload(path, image)
  if (error) throw new Error('画像をアップロードできませんでした。')
  return path
}

export async function removeImage(client: SupabaseClient, path: string) {
  const { error } = await client.storage.from(imageBucket).remove([path])
  return !error
}
