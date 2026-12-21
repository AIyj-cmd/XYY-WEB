import { execFile } from 'node:child_process'
import { readFile } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { promisify } from 'node:util'

const execFileAsync = promisify(execFile)
const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..')

export const LOCAL_SECURITY_PATCHES = [
  {
    name: 'http-cache-semantics',
    workspace: 'web',
    packageJsonPath: 'package.json',
    lockfilePath: 'package-lock.json',
    vendorDir: 'scripts/vendor/http-cache-semantics',
    expectedLocalVersion: '4.2.0-xyy.1',
    advisory: 'GHSA-ch52-4w7c-c8xp / CVE-2026-93748',
    lastReviewedUpstreamVersion: '4.3.0',
    lastReviewedAt: '2026-12-21',
    status: 'upstream_still_vulnerable',
  },
  {
    name: 'picomatch',
    workspace: 'web',
    packageJsonPath: 'package.json',
    lockfilePath: 'package-lock.json',
    vendorDir: 'scripts/vendor/picomatch',
    expectedLocalVersion: '4.0.7-xyy.1',
    advisory: 'GHSA-fc5q-39xc-vjpf / CVE-2026-112366',
    lastReviewedUpstreamVersion: '4.0.7',
    lastReviewedAt: '2026-12-21',
    status: 'no_upstream_fix',
  },
  {
    name: 'deepmerge',
    workspace: 'word-import',
    packageJsonPath: 'cms/extensions/word-import/package.json',
    lockfilePath: 'cms/extensions/word-import/package-lock.json',
    vendorDir: 'cms/extensions/word-import/vendor/deepmerge',
    expectedLocalVersion: '4.3.2-xyy.0',
    advisory: 'GHSA-gcqx-w48m-w2h4 / CVE-2026-93753',
    lastReviewedUpstreamVersion: '4.3.1',
    lastReviewedAt: '2026-12-21',
    status: 'no_upstream_fix',
  },
]

export async function inspectLocalPatches({ checkUpstream = false, root = projectRoot } = {}) {
  const results = []
  for (const patch of LOCAL_SECURITY_PATCHES) {
    const [vendorManifestText, workspacePkgText, lockText] = await Promise.all([
      readFile(resolve(root, patch.vendorDir, 'package.json'), 'utf8'),
      readFile(resolve(root, patch.packageJsonPath), 'utf8'),
      readFile(resolve(root, patch.lockfilePath), 'utf8'),
    ])
    const vendorManifest = JSON.parse(vendorManifestText)
    const workspacePkg = JSON.parse(workspacePkgText)
    const lock = JSON.parse(lockText)
    const overrideValue = workspacePkg.overrides?.[patch.name] ?? ''
    const depValue = workspacePkg.dependencies?.[patch.name] ?? ''
    const lockEntry = lock.packages?.[`node_modules/${patch.name}`]
    const lockMatchesLocal =
      typeof lockEntry?.resolved === 'string' &&
      (lockEntry.resolved.includes('vendor/') || lockEntry.link === true)
    const versionMatches = vendorManifest.version === patch.expectedLocalVersion
    const declaredAsLocal =
      String(depValue).startsWith('file:') ||
      String(overrideValue).startsWith('file:') ||
      String(overrideValue) === `$${patch.name}`

    let upstreamLatest = null
    let upstreamUpdateAvailable = false
    if (checkUpstream) {
      const { stdout } = await execFileAsync('npm', ['view', patch.name, 'version'], {
        cwd: root,
        timeout: 15_000,
      })
      upstreamLatest = stdout.trim()
      upstreamUpdateAvailable =
        Boolean(upstreamLatest) && upstreamLatest !== patch.lastReviewedUpstreamVersion
    }

    results.push({
      ...patch,
      versionMatches,
      declaredAsLocal,
      lockMatchesLocal,
      upstreamLatest,
      upstreamUpdateAvailable,
      ok: versionMatches && declaredAsLocal && lockMatchesLocal,
    })
  }
  return results
}

const isEntrypoint = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)
if (isEntrypoint) {
  const checkUpstream = process.argv.includes('--check-upstream')
  const report = await inspectLocalPatches({ checkUpstream })
  console.log(JSON.stringify({ checkUpstream, patches: report }, null, 2))
  if (report.some((item) => !item.ok)) process.exitCode = 1
}
