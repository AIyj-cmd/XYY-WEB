import { defineConfig, devices } from '@playwright/test'
import { randomBytes } from 'node:crypto'

const testPort = process.env.PLAYWRIGHT_WEBKIT_PORT ?? '4397'
const testOrigin = `http://127.0.0.1:${testPort}`
const artifactDirectory = process.env.PLAYWRIGHT_ARTIFACTS_DIR ?? 'output/playwright-webkit'
const integrationToken = randomBytes(32).toString('base64url')
const testEnvironment =
  `DEPLOY_ENVIRONMENT=ci ` +
  `DIRECTUS_URL=http://127.0.0.1:1 ` +
  `DIRECTUS_CONTENT_TOKEN=playwright-content-check-only ` +
  `DIRECTUS_CONTACT_TOKEN=${integrationToken} ` +
  `PUBLIC_DIRECTUS_URL=http://127.0.0.1:1 ` +
  `PUBLIC_SITE_URL=${testOrigin} ENABLE_DOMAIN_REDIRECTS=false HOST=127.0.0.1 PORT=${testPort}`

const WECHAT_IOS_UA =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 17_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 MicroMessenger/8.0.50(0x1800323c) NetType/WIFI Language/zh_CN'

export default defineConfig({
  testDir: './tests/webkit',
  timeout: 35_000,
  workers: 1,
  expect: { timeout: 6_000 },
  fullyParallel: false,
  outputDir: `${artifactDirectory}/test-results`,
  reporter: [['list']],
  use: {
    baseURL: testOrigin,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [
    { name: 'webkit-desktop', use: { ...devices['Desktop Safari'] } },
    { name: 'webkit-iphone', use: { ...devices['iPhone 14'] } },
    {
      name: 'wechat-ios-webkit',
      use: {
        ...devices['iPhone 14'],
        userAgent: WECHAT_IOS_UA,
      },
    },
  ],
  webServer: {
    command: `${testEnvironment} npm run build && ${testEnvironment} npm run start`,
    url: testOrigin,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
})
