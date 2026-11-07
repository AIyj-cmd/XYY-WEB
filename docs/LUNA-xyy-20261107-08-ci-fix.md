# XYY-20261107-08 Luna CI-fix 独立验证

## Result

PASS（本地独立 gate；未提交、推送、部署或访问真实 CMS）。Terra handoff 指定的 `src/components/home/HomeHero.astro` 单行中文分隔符修复通过定向 E2E、完整 verify 与格式检查。

## Tests performed

- Chromium desktop/mobile，`CI=1`，独立 `127.0.0.1:4523`：`tests/e2e/home-product.spec.ts:5` 与 `tests/e2e/homepage-copy.spec.ts` 共 6/6 passed，exit 0。
- `npm run verify`，显式 `DIRECTUS_URL`/`PUBLIC_DIRECTUS_URL` loopback、dummy tokens、`PUBLIC_SITE_URL=http://127.0.0.1:4523`：exit 0；187 Vitest files / 1343 tests passed，883 type files 0 errors/0 warnings/6 hints，build complete。
- `npm run format:check`：exit 0。
- 50-file implementation hash comparison：仅预期 `HomeHero.astro` 改变，当前 SHA-256 `da5a13ea...419b4a`；其余 49 文件无变化。

E2E/verify/format `.stdout.log` files are labeled tool-output summaries, not byte-for-byte raw terminal captures. The Playwright HTML report and `.last-run.json` (`status: passed`, `failedTests: []`) are retained under `luna/ci-fix/e2e/`; complete verify/format terminal stdout was not persisted.

## Regression coverage

验证了中文首页首屏 H1 精确标点、中文/英文 homepage CMS fallback action labels，以及 desktop/mobile 页面渲染。Playwright server 的 Directus URL 与 tokens 均指向 loopback/dummy 配置；未连接真实 CMS。

## Remaining risks

旧 exact SHA `a2162c5` 的 GitHub CI 失败证据仍保留；本记录只覆盖当前未提交工作树上的 Terra 修复，不能替代新 commit 的 GitHub CI、`verify:release` 或生产部署验收。CMS schema、权限及真实 Directus UI 仍未验证。

证据：`output/release/xyy-20261107-08/luna/ci-fix/`。

Separate CMS activation tooling review is FAIL (health payload unwrapping, readiness window, and crash-loop rollback boundary); see `output/release/xyy-20261107-08/luna/cms-activation-r1/review.md`. This does not alter the CI-fix PASS above.
