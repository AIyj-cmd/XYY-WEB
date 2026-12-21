import { describe, expect, it } from 'vitest'
import { inspectLocalPatches, LOCAL_SECURITY_PATCHES } from '../../scripts/audit-local-patches.mjs'

describe('local security patch registry', () => {
  it('tracks all three local security patches across web and CMS extension workspaces', () => {
    expect(LOCAL_SECURITY_PATCHES.map((item) => `${item.workspace}:${item.name}`)).toEqual([
      'web:http-cache-semantics',
      'web:picomatch',
      'word-import:deepmerge',
    ])
  })

  it('verifies every local patch version, declaration, and lockfile resolution', async () => {
    const report = await inspectLocalPatches({ checkUpstream: false })
    for (const item of report) {
      expect(item.ok, `${item.workspace}:${item.name}`).toBe(true)
      expect(item.versionMatches).toBe(true)
      expect(item.declaredAsLocal).toBe(true)
      expect(item.lockMatchesLocal).toBe(true)
    }
  })
})
