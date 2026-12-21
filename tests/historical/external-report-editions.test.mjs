import assert from 'node:assert/strict'
import { Buffer } from 'node:buffer'
import { execFileSync } from 'node:child_process'
import { readFile } from 'node:fs/promises'
import test from 'node:test'
import { URL } from 'node:url'
import sharp from 'sharp'
import ts from 'typescript'

const modulePath = 'src/data/external-reports.ts'
function git(...args) {
  return execFileSync('git', args, { cwd: import.meta.dirname })
}
function fileAt(revision, file) {
  return revision === 'working'
    ? readFile(new URL('../../' + file, import.meta.url))
    : git('show', revision + ':' + file)
}
async function reportsAt(revision) {
  const text = (await fileAt(revision, modulePath)).toString()
  const { outputText } = ts.transpileModule(text, {
    compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext },
  })
  return import('data:text/javascript;base64,' + Buffer.from(outputText).toString('base64'))
}

test('public reports retain their source, anchor, date spelling and intrinsic logo dimensions across editions', async (t) => {
  assert.equal(git('ls-tree', '--full-tree', '4c38c63^', modulePath).length, 0)
  for (const revision of ['4c38c63', '9d5f9a8', 'c0d962f', 'working']) {
    const api = await reportsAt(revision)
    const list = api.EXTERNAL_REPORT_LIST
    assert.deepEqual(
      list.map((report) => report.id),
      Object.keys(api.EXTERNAL_REPORTS)
    )
    assert.equal(
      new Set(list.map((report) => api.externalReportAnchor(report.id))).size,
      list.length
    )
    for (const report of list) {
      assert.equal(api.EXTERNAL_REPORTS[report.id], report)
      assert.equal(api.externalReportAnchor(report.id), 'external-report-' + report.id)
      const link = new URL(report.url)
      assert.equal(link.protocol, 'https:')
      assert.ok(
        [report.title, report.summary, report.publisher, report.logo.alt].every((value) =>
          value.trim()
        )
      )
      const ownsDate = Object.hasOwn(report, 'publishedAt')
      assert.equal(Object.hasOwn(report, 'publishedLabel'), ownsDate)
      if (ownsDate) {
        assert.match(report.publishedAt, /^\d{4}-\d{2}-\d{2}$/)
        assert.equal(report.publishedLabel, report.publishedAt.replaceAll('-', '.'))
      }
      const bytes = await fileAt(revision, 'public' + report.logo.src)
      const { width, height } = await sharp(bytes).metadata()
      assert.deepEqual(
        [width, height],
        [report.logo.width, report.logo.height],
        revision + ' ' + report.id
      )
    }
    t.diagnostic(`${revision}: ${list.length} records and matching assets`)
  }
})

test('each catalog addition preserves existing records and their relative order', async () => {
  for (const [revision, id] of [
    ['9d5f9a8', 'aurorago-reprint'],
    ['c0d962f', 'jmpt-recruitment-talk'],
  ]) {
    const before = await reportsAt(revision + '^')
    const after = await reportsAt(revision)
    assert.equal(Object.hasOwn(before.EXTERNAL_REPORTS, id), false)
    assert.equal(after.EXTERNAL_REPORTS[id].id, id)
    assert.deepEqual(
      after.EXTERNAL_REPORT_LIST.filter((report) => report.id !== id),
      before.EXTERNAL_REPORT_LIST
    )
  }
})
