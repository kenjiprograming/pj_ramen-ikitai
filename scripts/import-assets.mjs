import { readFile, writeFile, mkdir } from 'node:fs/promises'
import { join } from 'node:path'

const source = process.argv[2]
if (!source) throw new Error('Usage: npm run import:assets -- /path/to/legacy/public')

const files = ['pdf/site-policy.pdf', 'pdf/privacy-policy.pdf', 'image/favicon.ico']
const assets = await Promise.all(files.map(file => readFile(join(source, file))))
for (const [index, asset] of assets.entries()) {
  const signature = index === 2 ? Buffer.from([0, 0, 1, 0]) : Buffer.from('%PDF-')
  if (!asset.subarray(0, signature.length).equals(signature)) {
    throw new Error(`Invalid file: ${files[index]}`)
  }
}
await mkdir('public/pdf', { recursive: true })
await writeFile('public/pdf/site-policy.pdf', assets[0])
await writeFile('public/pdf/privacy-policy.pdf', assets[1])
await writeFile('public/favicon.ico', assets[2])
