# XYY-20261028-01 — 搜索图标修复与发布

## 授权与风险

用户明确要求修复、推送 GitHub、同步本地 Git 并部署服务器。准确目标为 AIyj-cmd/XYY-WEB main 与 56xyy.com / 8.138.148.179。风险 HIGH（含生产发布）；本次不包含真实 CMS/数据库写入、权限、DNS/TLS/Nginx、环境配置、通知或 Search Console 操作。起始 HEAD c15d4924077a1d2391b4262454e696c5c9f4da18，工作区干净；前轮只读证据在 output/seo/xyy-20261028-01/sol/。

## Scope 与所有权

- Sol：本合同、DEV_STATE.md、docs/SOL.md、本任务 sol/ 证据；Git 与远程只读预检、经审核制品的发布及必要回退。
- Terra：public/favicon.png、public/favicon.ico、src/components/layout/DocumentHead.astro、必要的现有图标断言测试、docs/TERRA.md、本任务 terra/ 本地发布工具及证据。保留现有品牌图案，不重设计；保留旧 SVG URL 兼容旧缓存。先完成应用修复再准备仅网站的最小发布制品/回退工具，不执行远程写入。
- Luna：本任务 luna/ 隔离测试/工具测试与 docs/LUNA.md；不改实现。独立验证精确候选、完整 npm run verify:release 与桌面/手机页面，以及发布后只读回读。
- Nova：本任务 nova/ 与 docs/NOVA.md，审阅候选、实际测试证据及精确部署工具/制品，默认不改实现。
- 所有角色不得再委派，不撤销其他人的修改，新增文件需求先交 Sol。只做本次图标修复，不改 CMS 编辑器或其他业务。

## Acceptance Criteria

1. 站点首页明确声明可解码的方形 PNG 图标，原品牌图案保持，尺寸大于 48px；提供可解码 ICO 备用图标，旧 SVG 保持可达。
2. 中文/英文共享 head 声明一致；图标 HTTP200、正确 MIME、robots 可抓取；页面标题/canonical/布局无意外变更。
3. 本次独立 npm run verify:release 成功（含提交前 npm run verify），保留实际退出码/日志；测试隔离无真实 .env，不发送真实 CMS/表单/统计写入。
4. 普通提交并推送已核实 origin/main，fetch 后本地远端一致，无强推；只提交源码、品牌静态资源、必要测试与交付记录，不含秘密/产物。
5. 生产核对准确主机与当前版本后发布，仅网站制品切换及必要 xyy-web 重启，原 release 可回退；CMS、Nginx、通知配置保持。制品/工具须独立测试和 Review 批准后执行。
6. 上线回读版本、PNG/ICO/旧 SVG、首页声明和健康，桌面/手机验证通过；不承诺 Google 更新时间或显示结果。

## 输入与证据

当前线上 cd63d08 / release 20261027T105026Z-cd63d08。复用历史发布资料前须重新核实，参考 output/release/xyy-20261027-04/。生产登录包装器只允许调用，禁止打印凭据源文件。结果明确区分本地、测试、提交推送与上线阶段。日志只写实际完成事实；Sol 最终验收后更新主状态。
