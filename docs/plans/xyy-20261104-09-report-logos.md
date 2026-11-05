# XYY-20261104-09 — 外部报道卡片标识与信息调整

## 授权、风险与基线

用户要求在截图中四张卡片的分类文字左侧增加对应网站 logo，随后补充去掉全部卡片右上角时间，并将学院发布方改为“广州华南商贸职业学院经济管理学院”。LOW，本地静态展示，Terra → Luna → Sol。HEAD 9901d68275e3d77d412880ac9aa402137906fb56；保留 Task06–08 全部既有未提交改动，当前副本与 SHA 见 `output/external-reports/xyy-20261104-09/before/` 和 `sol/baseline.json`。

## 最小 Scope 与文件所有权

- Terra：`src/data/external-reports.ts`、`src/components/evidence/ExternalReportCards.astro`、新增 `public/images/external-reports/` 四个原始官方标识文件；仅追加 `docs/TERRA.md` 的本任务记录。局部 logo 样式放组件 scoped style，避免扩张已有全局 CSS。实施证据写本任务 `terra/`。
- Luna：仅写本任务 `luna/` 独立验证脚本、截图和结果，追加 `docs/LUNA.md`；允许对 `tests/e2e/external-reports.spec.ts` 做必要增量更新，使关于我们断言匹配新名称和不显示日期，保留其他覆盖、不新增永久测试文件。不改实现。复用本地4321服务，以 Playwright CLI 验证实际页面。
- Sol：本合同、DEV_STATE.md、docs/SOL.md、本任务 `sol/`；最终审阅本任务增量和截图。
- 非独占工作区，不回退其他任务改动，不再委派。排除除指定发布方以外的文章文字、源日期字段、链接、其他页面、CMS/数据库、claims、API、共享动画、依赖、提交/推送/部署。

## 输入与展示要求

原始图片已经下载并核实，位于本任务 `sol/assets/`。原件完整保存，不重绘、不改颜色或裁剪，不以第三方图片代理热链。

1. 广检集团：`gz-logo.png`，官方页头 https://static2.17youhui.com.cn/uploads/sites/91/2025/12/7e40e5c165bea42fd13bad542ed99f46.png ，219×48。
2. 通天晓：`ittx-logo.svg`，官方页头 https://www.ittx.com.cn/Public/Uploads/uploadfile/images/20240326/modlogo01.svg ，112×44。加入前检查无脚本或外部资源。
3. 经济管理学院所属广州华南商贸职业学院：`college-logo.png`，官网 https://jmxy.scbt.edu.cn/upload/6/appLogo/1663122973382.png ，986×322，白色原版；使用经浏览器确认的官网蓝色背景 `#004098` 使其可见，保留完整校徽/名称。
4. 物流进化：`translog-logo.png`，官网 https://translog.cn/logo.png ，572×293；浏览器正常 GET 200 下载，普通 urllib 请求403。官网图片 alt 为 TransLog 物流进化。

四个 logo 使用本地 URL、明确 width/height、可理解的 alt，原图 object-fit:contain。建议统一112×44展示区域，logo 与分类文字之间约10px；学校白色logo加官网蓝底。四卡移除 time 渲染，源数据日期字段保留；campus-talk 的 publisher 改为“广州华南商贸职业学院经济管理学院”。允许按实际效果微调尺寸，360px仍需同排完整显示、不能截断文字或横向溢出。

## Acceptance Criteria

1. `/about` 四卡均在分类文字左边显示对应官方 logo；本地图片 HTTP200、可解码、天然宽高有效，SVG无脚本/外部加载。图片原字节与核实原件一致。
2. 桌面1440px保留2×2，390/360px保留单列；logo、分类可见且不重叠/截断，页面无横向溢出；白色学校标识在蓝底清晰可见，学院完整名称能正常换行。Luna截图并由Sol目视验收。
3. 四卡均无 time 元素及显示日期；学院发布方与指定全称精确一致。四卡标题/摘要/链接/锚点、其余发布方及源日期字段全部保持原值，原文链接安全属性保留；新增图片不会发外站请求。服务页和首页不新增logo。
4. Luna独立验证，实际命令和结果留档；既有相关回归匹配新需求，定向格式、Lint、维护预算与diff检查通过。只验证本地dev，不新增永久测试文件；没有提交/部署，不运行完整verify/verify:release。

## 状态

LOCAL_ACCEPTED。Terra → Luna → Sol 已完成。四份官方原件SHA一致、以本地图片渲染；源数据增加Logo元信息和学院全称，卡片移除time。全局CSS及其他页面保持任务基线。

Luna既有E2E Chromium/mobile 6/6 PASS，53.4s、exit0。R1图片检查数据和截图发现TransLog实际高57.36px超出44px容器，Sol退回Terra；R2仅调整组件局部图片布局，定向检查1440/390/360均exit0，TransLog约85.89×43.98，四图均位于容器内且无变形/裁切。R1证据保留，R2另存。Sol目视R2桌面和360px完整模块截图、核对全称/无日期并审阅源码及测试增量，验收通过。

格式、定向Lint、维护预算及diff检查通过。截图上下文仅临时隐藏固定导航/开发工具栏以免遮挡被验模块，未改产品导航。复用本地4321，未停止/重启/构建；没有提交、推送、部署或真实CMS/数据库操作，未运行完整verify/verify:release。仅本地dev验证，不代表生产或实时CMS验证。详细证据见本任务 `luna/verification.md` 与 `sol/acceptance.json`。
