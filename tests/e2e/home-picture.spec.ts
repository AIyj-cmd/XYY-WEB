import { expect, test } from '@playwright/test'

const candidates = (srcset: string, base: string) =>
  srcset.split(',').map((candidate) => new URL(candidate.trim().split(/\s+/, 1)[0], base).href)

test('home hero uses srcset-only picture sources and selects the matching mobile or desktop candidate', async ({
  page,
}) => {
  const source = page.locator('.s-hero picture > source')
  const image = page.locator('.s-hero picture > img')

  for (const [width, expected] of [
    [390, source],
    [1440, image],
  ] as const) {
    await page.setViewportSize({ width, height: 844 })
    await page.goto('/')
    await expect(source).not.toHaveAttribute('src', /.*/)
    await expect(source).toHaveAttribute('srcset', /\S/)
    await expect(image).toHaveAttribute('srcset', /\S/)

    const [srcset, currentSrc] = await Promise.all([
      expected.getAttribute('srcset'),
      image.evaluate((element) => (element as HTMLImageElement).currentSrc),
    ])
    expect(srcset).toBeTruthy()
    expect(candidates(srcset!, page.url())).toContain(currentSrc)
  }
})
