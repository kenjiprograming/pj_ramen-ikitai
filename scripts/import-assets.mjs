import { readFile, writeFile, mkdir } from 'node:fs/promises'
import { join } from 'node:path'

const source = process.argv[2]
if (!source) throw new Error('Usage: npm run import:assets -- /path/to/backup/public')

const files = [
  { path: 'pdf/site-policy.pdf', signature: Buffer.from('%PDF-') },
  { path: 'pdf/privacy-policy.pdf', signature: Buffer.from('%PDF-') },
  { path: 'image/favicon.ico', signature: Buffer.from([0, 0, 1, 0]) },
]

const assets = []
for (const { path, signature } of files) {
  let data
  try {
    data = await readFile(join(source, path))
  } catch (error) {
    if (error.code !== 'ENOENT') throw error
    continue
  }
  if (!data.subarray(0, signature.length).equals(signature)) throw new Error(`Invalid file: ${path}`)
  assets.push({ path: path === 'image/favicon.ico' ? 'favicon.ico' : path, data })
}
if (!assets.length) throw new Error('No supported files found')
await mkdir('public/pdf', { recursive: true })
for (const { path, data } of assets) {
  await writeFile(join('public', path), data)
  console.log(`Imported public/${path}`)
}
