import { execFileSync, spawnSync } from 'node:child_process'

const project = 'ramen-ikitai'
const filter = `label=com.supabase.cli.project=${project}`

function containers() {
  const output = execFileSync('docker', [
    'ps', '-a', '--filter', filter, '--format', '{{.ID}} {{.Names}} {{.State}}',
  ], { encoding: 'utf8' })
  return output.trim().split('\n').filter(Boolean).map(line => {
    const [id, name, state] = line.split(' ')
    return { id, name, state }
  })
}

function disableAutoRestart() {
  const ids = containers().map(container => container.id)
  if (ids.length) execFileSync('docker', ['update', '--restart=no', ...ids], { stdio: 'ignore' })
}

// Docker Desktop の再起動後は、既存の DB を先に起動してデータを引き継ぐ。
const existing = containers()
const db = existing.find(container => container.name === `supabase_db_${project}`)
if (db?.state === 'exited') {
  execFileSync('docker', ['start', db.id])
  const services = existing.filter(container => container !== db && container.state === 'exited')
  if (services.length) execFileSync('docker', ['start', ...services.map(service => service.id)])
}

// CLI が新しいコンテナを作った場合も、自動再起動を無効にする。
const result = spawnSync('supabase', ['start'], { stdio: 'inherit' })
disableAutoRestart()
if (result.error) throw result.error
process.exitCode = result.status ?? 1
