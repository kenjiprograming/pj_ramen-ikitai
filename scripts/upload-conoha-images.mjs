import { createHash } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import { extname, join } from 'node:path'
import { createClient } from '@supabase/supabase-js'

const bucket = 'ramen-images'
const maxBytes = 5 * 1024 * 1024
const mimeTypes = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
}

function requireEnv(name) {
  const value = process.env[name]?.trim()
  if (!value) throw new Error(`Missing required environment variable: ${name}`)
  return value
}

async function listAllObjects(client, prefix) {
  const names = []
  const limit = 100
  for (let offset = 0; ; offset += limit) {
    const { data, error } = await client.storage.from(bucket).list(prefix, {
      limit,
      offset,
      sortBy: { column: 'name', order: 'asc' },
    })
    if (error) throw new Error(`Failed to list ${bucket}/${prefix}: ${error.message}`)
    if (!data?.length) break
    names.push(...data.map(item => `${prefix}/${item.name}`))
    if (data.length < limit) break
  }
  return names
}

async function main() {
  const outputDir = process.argv[2]
  if (!outputDir) throw new Error('Usage: SUPABASE_URL=... SUPABASE_KEY=... node scripts/upload-conoha-images.mjs <output-dir>')

  const url = requireEnv('SUPABASE_URL')
  const key = requireEnv('SUPABASE_KEY')
  const manifest = JSON.parse(await readFile(join(outputDir, 'manifest.json'), 'utf8'))
  const images = manifest.images ?? []
  if (!images.length) throw new Error('No images listed in manifest.json')

  const client = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  })

  for (const item of images) {
    const contentType = mimeTypes[extname(item.path).toLowerCase()]
    if (!contentType) throw new Error(`Unsupported image extension: ${item.path}`)
    const data = await readFile(join(outputDir, item.path))
    if (data.length === 0 || data.length > maxBytes) throw new Error(`Invalid image size: ${item.path}`)
    const sha256 = createHash('sha256').update(data).digest('hex')
    if (item.sha256 && sha256 !== item.sha256) throw new Error(`Checksum mismatch: ${item.path}`)

    const { error } = await client.storage.from(bucket).upload(item.path, data, {
      contentType,
      upsert: true,
    })
    if (error) throw new Error(`Upload failed for ${item.path}: ${error.message}`)
  }

  const uploaded = new Set(await listAllObjects(client, 'ramens'))
  const missing = images.map(item => item.path).filter(path => !uploaded.has(path))
  if (missing.length) throw new Error(`Uploaded objects missing in bucket: ${missing.join(', ')}`)

  console.log(`Uploaded and verified ${images.length} images in ${bucket}/ramens`)
}

await main()
