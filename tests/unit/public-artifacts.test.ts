import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { afterEach, describe, expect, it } from 'vitest'

import {
  assertNoPublicHtmlArtifacts,
  baiduVerificationContents,
  baiduVerificationFileName,
  byteDanceVerificationContents,
  byteDanceVerificationFileName,
  findPublicHtmlArtifacts,
  googleVerificationContents,
  googleVerificationFileName,
} from '../../scripts/check-public-artifacts.mjs'

const directories: string[] = []

async function publicDirectory() {
  const directory = await mkdtemp(join(tmpdir(), 'xyy-public-artifacts-'))
  directories.push(directory)
  return directory
}

afterEach(async () => {
  await Promise.all(directories.splice(0).map((directory) => rm(directory, { recursive: true })))
})

describe('public artifact build gate', () => {
  it('rejects nested HTML files without case-sensitive extension loopholes', async () => {
    const directory = await publicDirectory()
    await writeFile(join(directory, 'review.HTML'), '<html></html>')
    await mkdir(join(directory, 'nested'))
    await writeFile(join(directory, 'nested', 'review.htm'), '<html></html>')

    await expect(findPublicHtmlArtifacts(directory)).resolves.toEqual([
      'nested/review.htm',
      'review.HTML',
    ])
    await expect(assertNoPublicHtmlArtifacts(directory)).rejects.toThrow(
      'Public HTML artifacts are forbidden:\n- nested/review.htm\n- review.HTML'
    )
  })

  it('allows normal static assets', async () => {
    const directory = await publicDirectory()
    await writeFile(join(directory, 'cover.svg'), '<svg></svg>')
    await writeFile(join(directory, 'guide.pdf'), 'pdf bytes')

    await expect(findPublicHtmlArtifacts(directory)).resolves.toEqual([])
    await expect(assertNoPublicHtmlArtifacts(directory)).resolves.toBeUndefined()
  })

  it('allows only the approved root Google verification file byte-for-byte', async () => {
    const directory = await publicDirectory()
    await writeFile(join(directory, googleVerificationFileName), googleVerificationContents)
    await mkdir(join(directory, 'nested'))
    await writeFile(
      join(directory, 'nested', googleVerificationFileName),
      googleVerificationContents
    )
    await writeFile(join(directory, 'google4adb4e763f43adcd.HTML'), googleVerificationContents)
    await writeFile(join(directory, 'review.html'), '<html></html>')

    await expect(findPublicHtmlArtifacts(directory)).resolves.toEqual([
      'google4adb4e763f43adcd.HTML',
      'nested/google4adb4e763f43adcd.html',
      'review.html',
    ])
    await expect(assertNoPublicHtmlArtifacts(directory)).rejects.toThrow(
      'Public HTML artifacts are forbidden:\n- google4adb4e763f43adcd.HTML\n- nested/google4adb4e763f43adcd.html\n- review.html'
    )
  })

  it('rejects a root Google verification file whose content differs', async () => {
    const directory = await publicDirectory()
    await writeFile(join(directory, googleVerificationFileName), `${googleVerificationContents}\n`)

    await expect(findPublicHtmlArtifacts(directory)).resolves.toEqual([googleVerificationFileName])
    await expect(assertNoPublicHtmlArtifacts(directory)).rejects.toThrow(
      `Public HTML artifacts are forbidden:\n- ${googleVerificationFileName}`
    )
  })

  it('allows the approved root Baidu verification file byte-for-byte', async () => {
    const directory = await publicDirectory()
    await writeFile(join(directory, baiduVerificationFileName), baiduVerificationContents)

    await expect(findPublicHtmlArtifacts(directory)).resolves.toEqual([])
    await expect(assertNoPublicHtmlArtifacts(directory)).resolves.toBeUndefined()
  })

  it('rejects nested, differently cased, and renamed Baidu verification files', async () => {
    const directory = await publicDirectory()
    await writeFile(join(directory, baiduVerificationFileName), baiduVerificationContents)
    await mkdir(join(directory, 'nested'))
    await writeFile(join(directory, 'nested', baiduVerificationFileName), baiduVerificationContents)
    await writeFile(
      join(directory, 'baidu_verify_codeva-Yi87xCOa9G.HTML'),
      baiduVerificationContents
    )
    await writeFile(
      join(directory, 'baidu_verify_codeva-yi87xCOa9G.html'),
      baiduVerificationContents
    )
    await writeFile(join(directory, 'baidu_verify_codeva-other.html'), baiduVerificationContents)

    await expect(findPublicHtmlArtifacts(directory)).resolves.toEqual([
      'baidu_verify_codeva-Yi87xCOa9G.HTML',
      'baidu_verify_codeva-other.html',
      'baidu_verify_codeva-yi87xCOa9G.html',
      'nested/baidu_verify_codeva-dy5qG5C8Yw.html',
    ])
    await expect(assertNoPublicHtmlArtifacts(directory)).rejects.toThrow(
      'Public HTML artifacts are forbidden:'
    )
  })

  it.each([
    ['trailing newline', '26cb1c20f3e1758a398b04f36273038a\n'],
    ['changed token', '26cb1c20f3e1758a398b04f362730380'],
    ['HTML content', '<html>26cb1c20f3e1758a398b04f36273038a</html>'],
  ])('rejects a root Baidu verification file with %s', async (_label, content) => {
    const directory = await publicDirectory()
    await writeFile(join(directory, baiduVerificationFileName), content)

    await expect(findPublicHtmlArtifacts(directory)).resolves.toEqual([baiduVerificationFileName])
    await expect(assertNoPublicHtmlArtifacts(directory)).rejects.toThrow(
      `Public HTML artifacts are forbidden:\n- ${baiduVerificationFileName}`
    )
  })

  it('allows only the approved root ByteDance verification file byte-for-byte', async () => {
    const directory = await publicDirectory()
    await writeFile(join(directory, byteDanceVerificationFileName), byteDanceVerificationContents)
    await mkdir(join(directory, 'nested'))
    await writeFile(
      join(directory, 'nested', byteDanceVerificationFileName),
      byteDanceVerificationContents
    )
    await writeFile(join(directory, 'bytedanceverify.html'), byteDanceVerificationContents)

    await expect(findPublicHtmlArtifacts(directory)).resolves.toEqual([
      'bytedanceverify.html',
      'nested/ByteDanceVerify.html',
    ])
  })

  it.each([
    ['trailing newline', 'Y1CiD2JCkC/ImyKTjcRs\n'],
    ['changed token', 'Y1CiD2JCkC/ImyKTjcR0'],
  ])('rejects a root ByteDance verification file with %s', async (_label, content) => {
    const directory = await publicDirectory()
    await writeFile(join(directory, byteDanceVerificationFileName), content)

    await expect(findPublicHtmlArtifacts(directory)).resolves.toEqual([
      byteDanceVerificationFileName,
    ])
  })
})
