// Consumes the pinned rice-contracts api-standard/v1 profile for this host-native product: the manifest must pin
// the profile, record no served route, and agree with the picker's page bounds and the source tree.
import { readFileSync, readdirSync } from 'node:fs'
import { strict as assert } from 'node:assert'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('..', import.meta.url))
const manifest = JSON.parse(readFileSync(join(root, 'api-standard/manifest.json'), 'utf8'))

assert.equal(manifest.profile.id, 'api-standard/v1')
assert.equal(manifest.profile.version, '1.0.0')
assert.equal(manifest.profile.tag, 'v1.7.0')
assert.match(manifest.profile.digest, /^[0-9a-f]{64}$/)
assert.deepEqual(manifest.inventory.httpRoutes, [])
assert.deepEqual(manifest.inventory.mcpOperations, [])

const served = /createServer|\.listen\(|new Hono|express\(|McpServer/
for (const file of readdirSync(join(root, 'hooks'), { recursive: true }).filter(name => /\.(ts|tsx|mjs)$/.test(name))) {
  assert.equal(served.test(readFileSync(join(root, 'hooks', file), 'utf8')), false, `hooks/${file} must not serve a route`)
}

const picker = readFileSync(join(root, 'hooks/picker.tsx'), 'utf8')
for (const [key, value] of [['pageSizeDefault', 50], ['pageSizeMaximum', 200]]) {
  assert.ok(picker.includes(String(value)), `picker.tsx carries ${key} ${value}`)
  assert.equal(manifest.picker[key], value)
}
process.stdout.write('check-api-standard: ok\n')
