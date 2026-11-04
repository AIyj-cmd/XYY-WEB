import { expect, test } from '@playwright/test'
import { CLAIM_TEXT } from '@/lib/claims'
import { startEnglishNewsFixture, type EnglishNewsFixture } from '../helpers/english-news-fixture'

const artifacts = 'output/news-tables/xyy-20261104-02'
const rows = [
  ['硬实力', '权重', '鞋服云仓的过关线（新亦源答卷）'],
  ['仓网规模', '25%', `${CLAIM_TEXT.warehouseArea}直营仓、12个仓点、CDC/RDC/FDC三级仓网`],
  ['质检能力', '25%', '与广检集团合作、135种以上缺陷、9个修复专区、年质检以亿件计'],
  ['仓配时效与峰值', '20%', '单仓峰值50万单/天、地区峰值100万单/天、固定员工约80%'],
  ['系统与数字化', '18%', 'WMS鞋服优化、接口对接不收费、物流服务中台实时协同'],
  ['配套增值服务', '12%', '恒温恒湿与立体挂装、洗护修复全套、1080P拆包监控'],
]

function tableContent(format: 'word' | 'semantic') {
  const row = (cells: string[], header: boolean) =>
    `<tr>${cells
      .map((text) => {
        const tag = header && format === 'semantic' ? 'th' : 'td'
        return `<${tag}><p>${header ? `<strong>${text}</strong>` : text}</p></${tag}>`
      })
      .join('')}</tr>`
  const header = row(rows[0], true)
  const body = rows
    .slice(1)
    .map((cells) => row(cells, false))
    .join('')
  return format === 'word'
    ? `<table><colgroup><col /><col /><col /></colgroup><tbody>${header}${body}</tbody></table>`
    : `<table><thead>${header}</thead><tbody>${body}</tbody></table>`
}

let fixture: EnglishNewsFixture

test.describe.serial('news article tables', () => {
  test.beforeAll(async () => {
    fixture = await startEnglishNewsFixture()
  })

  test.afterAll(async () => {
    await fixture?.app.close()
    await fixture?.cms.close()
  })

  test.beforeEach(async ({ page }) => {
    await page.route('**/*', async (route) => {
      const request = route.request()
      const url = new URL(request.url())
      if (
        !['GET', 'HEAD'].includes(request.method()) ||
        !['127.0.0.1', 'localhost'].includes(url.hostname)
      ) {
        await route.abort()
        return
      }
      await route.continue()
    })
  })

  for (const format of ['word', 'semantic'] as const) {
    for (const locale of ['zh', 'en']) {
      for (const width of [1440, 390, 360]) {
        test(`${format} ${locale} keeps cells readable at ${width}px`, async ({ page }) => {
          const content = `<p>Table introduction.</p>${tableContent(format)}<p>After table.</p>`
          fixture.cms.setChineseRecords(
            fixture.chineseRecords.map((record) =>
              record.slug === 'english-news-live' ? { ...record, content } : record
            )
          )
          fixture.cms.setEnglishRecords(
            fixture.englishRecords.map((record) =>
              record.slug === 'english-news-live' ? { ...record, content } : record
            )
          )
          await page.setViewportSize({ width, height: 900 })
          const prefix = locale === 'en' ? '/en' : ''
          const response = await page.goto(`${fixture.app.url}${prefix}/news/english-news-live`)
          expect(response?.status()).toBe(200)
          const table = page.locator('[itemprop="articleBody"] table')
          await expect(table).toBeVisible()
          await expect(table.locator('tr')).toHaveCount(6)
          await expect(table.locator('th, td')).toHaveText(rows.flat())
          await table.scrollIntoViewIfNeeded()
          const metrics = await table.evaluate((element) => {
            const first = element.querySelector('th, td')!
            const dataCell = element.querySelectorAll('tr')[1].querySelector('td')!
            const style = getComputedStyle(first)
            const headerText = first.querySelector('strong')!
            return {
              overflow: document.documentElement.scrollWidth - innerWidth,
              border: parseFloat(style.borderTopWidth),
              padding: parseFloat(style.paddingLeft),
              headerWeight: Number(getComputedStyle(headerText).fontWeight),
              headerBackground: style.backgroundColor,
              bodyBackground: getComputedStyle(dataCell).backgroundColor,
              width: element.getBoundingClientRect().width,
              scrollWidth: element.scrollWidth,
              clientWidth: element.clientWidth,
              overflowX: getComputedStyle(element).overflowX,
            }
          })
          expect(metrics.overflow).toBeLessThanOrEqual(0)
          expect(metrics.border).toBeGreaterThanOrEqual(1)
          expect(metrics.padding).toBeGreaterThanOrEqual(12)
          expect(metrics.headerWeight).toBeGreaterThanOrEqual(700)
          expect(metrics.headerBackground).not.toBe('rgba(0, 0, 0, 0)')
          expect(metrics.headerBackground).not.toBe('transparent')
          expect(metrics.headerBackground).not.toBe(metrics.bodyBackground)
          expect(metrics.width).toBeLessThanOrEqual(width)
          if (width < 768) {
            expect(metrics.overflowX).toBe('auto')
            expect(metrics.scrollWidth).toBeGreaterThan(metrics.clientWidth)
            await table.evaluate((element) => {
              element.scrollLeft = element.scrollWidth
            })
            const reachedEnd = await table.evaluate((element) => {
              const last = element.querySelector('tr:last-child td:last-child')!
              return {
                scrollLeft: element.scrollLeft,
                lastRight: last.getBoundingClientRect().right,
                tableRight: element.getBoundingClientRect().right,
              }
            })
            expect(reachedEnd.scrollLeft).toBeGreaterThan(0)
            expect(reachedEnd.lastRight).toBeLessThanOrEqual(reachedEnd.tableRight + 1)
            await page.screenshot({ path: `${artifacts}/${format}-${locale}-${width}-end.png` })
            await table.evaluate((element) => {
              element.scrollLeft = 0
            })
          } else {
            expect(metrics.scrollWidth).toBeLessThanOrEqual(metrics.clientWidth + 1)
          }
          await page.screenshot({ path: `${artifacts}/${format}-${locale}-${width}.png` })
        })
      }
    }
  }
})
