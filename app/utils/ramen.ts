import { imageBucket } from './images'

export const types = [
  '濃厚細麺（博多・熊本等）', 'あっさり細麺（旭川・函館等）',
  '濃厚太麺（横浜家系・札幌等）', 'あっさり太麺（喜多方・牛骨等）',
]
export const tastes = ['醤油', '塩', '味噌', '豚骨', '牛骨', '煮干し', '白湯', '魚介']
export const weekdays = ['日', '月', '火', '水', '木', '金', '土']
export const times = Array.from({ length: 48 }, (_, i) =>
  `${(6 + Math.floor(i / 2)) % 24}:${i % 2 ? '30' : '00'}`,
)

export function displayTime(time: string) {
  return time.slice(0, 5).replace(/^0/, '')
}

export function imageUrl(path: string, baseUrl?: string) {
  const supabaseUrl = baseUrl ?? useRuntimeConfig().public.supabaseUrl
  return `${supabaseUrl.replace(/\/+$/, '')}/storage/v1/object/public/${imageBucket}/${path.split('/').map(encodeURIComponent).join('/')}`
}
