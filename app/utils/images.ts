import type { SupabaseClient } from '@supabase/supabase-js'

const bucket = 'ramen-images'

async function shopImage(file: File) {
  const image = await createImageBitmap(file)
  const canvas = document.createElement('canvas')
  canvas.width = 465
  canvas.height = 315
  const scale = Math.max(canvas.width / image.width, canvas.height / image.height)
  const width = image.width * scale
  const height = image.height * scale
  const context = canvas.getContext('2d')!
  context.fillStyle = 'white'
  context.fillRect(0, 0, canvas.width, canvas.height)
  context.drawImage(image, (canvas.width - width) / 2, (canvas.height - height) / 2, width, height)
  image.close()
  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error('画像を変換できませんでした。')), 'image/jpeg', 0.92)
  })
}

export async function uploadImage(client: SupabaseClient, file: File, table: string) {
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 5 * 1024 * 1024) {
    throw new Error('5MB以内のJPEG・PNG・WebP画像を選択してください。')
  }
  const image = table === 'shops' ? await shopImage(file) : file
  const path = `${table}/${crypto.randomUUID()}.${image.type.split('/')[1]}`
  const { error } = await client.storage.from(bucket).upload(path, image)
  if (error) throw new Error('画像をアップロードできませんでした。')
  return path
}

export async function removeImage(client: SupabaseClient, path: string) {
  const { error } = await client.storage.from(bucket).remove([path])
  if (error) alert(`画像の削除に失敗しました。Storage を確認してください。\n${path}`)
}
