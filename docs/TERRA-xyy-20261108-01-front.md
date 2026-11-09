# XYY-20261108-01 Terra Front

## 已完成：服务详情遗留布局与交互

- 英文退货质检统计在桌面端最终采用“数值在上、说明在下”的单列呈现；中间宽度起改为单列，避免长数值将英文说明压成窄列或断词。
- 英文后整修复统计在手机端最终采用“数值在上、说明在下”的单列呈现；桌面维持安全列宽，避免长数值挤压说明。
- 华南仓库区在桌面使用两列最小宽度，在 960px 以下改为单列，防止英文标题/说明被右侧统计压窄。
- 直播页手机阶段标签改为三列可收缩的触控按钮，每项至少 44px；第三项可点击，键盘 Tab 聚焦保留可见轮廓。
- 未改文案、公开数字、链接、CMS、动效语义、视频加载策略或生产环境。

修改文件：

- `src/styles/service-redesign/returns-content.css`
- `src/styles/service-redesign/repair-verification.css`
- `src/styles/service-redesign/south-nodes.css`
- `src/styles/service-redesign/live-layout.css`
- `tests/e2e/service-redesign.spec.ts`
- `tests/e2e/service-redesign-repair.spec.ts`
- `tests/e2e/service-redesign-south.spec.ts`
- `tests/e2e/service-redesign-live.spec.ts`

验证：

- 上述八个文件 Prettier check 通过。
- `npx playwright test tests/e2e/service-redesign.spec.ts tests/e2e/service-redesign-repair.spec.ts tests/e2e/service-redesign-south.spec.ts tests/e2e/service-redesign-live.spec.ts --project=chromium --project=mobile`：32/32 通过。本地 loopback 仅使用不可达 CMS fixture，并出现预期静态回退日志。
- 截图保存在 `output/qa/xyy-20261108-01/terra-front/screenshots/`：退货、后整、直播各 1440/390；华南含 1440/1024/768/390 的目标区域截图。截图滚动至目标区域、等待字体和动效终态后采集，避免将透明动画中间态当作最终画面。

已记录的测试过程：首次并发批跑有一条既有直播动画事件断言超时；未改动画实现，串行独立复测通过。Sol 目视首稿后指出虽然不重叠，但英文退货说明仍被压成窄列断词、手机后整长数值也会挤窄说明；已在原 CSS 范围内改为上述上下排列，并运行退货/后整定向复测 14/14 通过。最终服务页批次为 32/32 通过。

## 已完成：首页图片契约与视频海报体积

- 首页移动端 `<picture><source>` 仅输出标准的 `srcset` 与 `sizes` 属性，不再输出无效的 `src`；桌面 `<img>` 保持既有响应式候选与高优先级加载。
- About 首屏及仓配页六张 section 海报改用同尺寸同画面的 WebP 派生资源；原 JPG 全部保留，视频、延迟加载和预加载策略未改。
- 新增固定七组源图/派生图的 Sharp 生成器；`--check` 会重新编码并校验输出字节及格式、尺寸，避免派生资源悄然陈旧。
- 产品的两张 `warehouse-services-20260913` JPG 海报未改；未修改全局图片工具、header、运行时、性能阈值或 CI noindex。

修改文件：

- `src/components/home/HomeHero.astro`
- `src/components/about/AboutHeroMedia.astro`
- `src/data/product/video-sections.ts`
- `scripts/check-public-assets.mjs`
- `scripts/generate-video-posters.mjs`
- `public/introduce-poster.webp`
- `public/videos/warehouse-sections-20260911/{01-overview-clean-20260921,02-storage,03-picking,04-inspection,05-refurbishment,06-packing}.webp`
- `tests/e2e/home-picture.spec.ts`
- `tests/e2e/about-hero-reveal.spec.ts`
- `tests/e2e/performance-page-budget.spec.ts`
- `tests/e2e/product-video-loading.spec.ts`
- `tests/e2e/product-video-sequence.spec.ts`
- `tests/unit/image-cache-contract.test.ts`
- `tests/unit/english-product.test.ts`

验证：

- `npx vitest run tests/unit/site-images.test.ts tests/unit/image-cache-contract.test.ts tests/unit/english-product.test.ts`：3 个文件、36 项通过。
- `npm run check:public-artifacts` 通过；`node scripts/generate-video-posters.mjs --check` 通过，七组均为原图同尺寸的 WebP。
- `npx playwright test tests/e2e/home-picture.spec.ts tests/e2e/about-hero-reveal.spec.ts tests/e2e/performance-page-budget.spec.ts tests/e2e/product-video-loading.spec.ts tests/e2e/product-video-sequence.spec.ts --project=chromium --project=mobile --workers=1`：20/20 通过。
- 六张产品 section JPG 共 557,114 B，派生 WebP 共 327,974 B，减少 229,140 B（41.13%）；连同 About 海报的七张合计由 758,769 B 至 519,474 B，减少 239,295 B（31.54%）。487 KiB 是 Lighthouse 的估算节省，非原图总字节数。
- 以原图/同尺寸 WebP 逐张目视对照，并在本地 loopback 于 1440 与 390 宽度截图确认无明显画质损失；证据在 `output/qa/xyy-20261108-01/terra-front/poster-screenshots/`。该截图服务已停止，未访问远程环境或 CMS。

待独立验证：Luna 可复跑 Lighthouse，确认首页 source 属性告警消失并在相同环境复测实际性能变化；同时覆盖移动/桌面 `currentSrc` 和海报延迟加载时序。

## 直播阶段动画首帧竞态返工

- Luna 增量复核发现候选在 `CI=1`、Chromium 149、单 worker 下，原直播动画断言两次失败；准确 `4bae250` 基线同配置一次通过。不能按早先串行通过记录把它归为既有问题。
- 诊断实际构建的 1440 页面：减弱动效媒体查询为 false，样式资源为当前本地构建的 `ServiceLanding`/`Layout` CSS；点击后同步计算样式正确为 `live-stage-fade` / `0.18s`。三个独立尝试中有一次在两个 animation frame 前，原 180ms timer 已移除进入标记、却没有 `animationstart`。候选原断言重复三次为 1 通过、2 失败。这证明硬计时器会在首帧延迟时先于动画启动清理。
- `live-stages.ts` 改为在下一动画帧取得准确 `CSSAnimation` 实例，并在该实例完成或取消时清理进入标记；WeakMap 代次确保旧实例的完成/取消不能删除同一面板后来启动的标记。没有改动动画时长、CSS 规则、标签选择、焦点、文案或加载策略。无动画实例（包括 `prefers-reduced-motion`）会立即清理标记。
- 新增 `service-redesign-live-animation.spec.ts`，在同一任务中 1→2→1 快速切换并阻塞主线程 240ms 后，仍要求 `animationstart` 到达、当前标记完成后清理；随后验证减弱动效不会遗留标记。原直播综合断言未删除或放宽。

本次修改文件：

- `src/scripts/service-redesign/live-stages.ts`
- `tests/e2e/service-redesign-live-animation.spec.ts`

本地验证：

- `npm run typecheck` exit 0：887 文件，0 errors / 0 warnings / 6 既有 hints。
- `npx playwright test tests/e2e/service-redesign-live.spec.ts tests/e2e/service-redesign-live-animation.spec.ts --project=chromium --project=mobile --workers=1` exit 0：6/6 通过，包含 390 第三标签点击与焦点、无 JavaScript 回退、快速切换/延迟首帧和减弱动效。
- 原桌面综合断言以相同 `CI=1` 单 worker 配置连续三次通过；修复前的 1/3 和 2/3 失败证据均保留在 `output/qa/xyy-20261108-01/terra-front/live-regression/`。
- 当前 SHA-256：`live-stages.ts` `7ec618a0cc8b46a8b05af2150276cc6f75a90df35c9d6c6ff87ad4ae9d8173b4`；新增测试 `0f4d79e6ff60888242f63ec2d435899e404203f6fc04d9d6869c021319657386`。本地服务均已退出，未访问生产、CMS 或外网。
- 该回归测试的空循环改为带说明的合法空块，保留完整 240ms 主线程阻塞与所有断言；定向 ESLint、Prettier 和 `git diff --check` 均通过。

待 Luna：独立运行这两个测试文件，并重点核对动画实例代次隔离、首帧延迟、快速切换和减弱动效清理；再由 Nova 复审这次 P1 返工。
