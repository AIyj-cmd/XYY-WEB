# XYY-20261027-04 — GitHub 同步与正式发布

## 授权、风险与基线

- 用户在确认英文关于页与 CMS 图片编辑候选均未上线后，明确要求“推送到 github 上然后同步一下 git 本地信息，再部署到服务器上”。本次授权覆盖 `AIyj-cmd/XYY-WEB` 的正常 GitHub 推送/本地同步，以及 `56xyy.com` / `8.138.148.179` 的网站和 CMS 编辑界面部署。
- 风险 HIGH。发布前完整门禁及独立测试/Review 适用；只接受普通快进，不强推。生产 CMS 内容、数据库/Schema、权限、DNS/TLS/Nginx、环境变量和通知设置不在本次范围。部署 CMS 仅替换已审核的原生 App 前端制品，不升级 Core 或写内容。
- 起始本地 `main` HEAD `547747700396a555ebe68f20f09e2cad824c544b`，实时 fetch 后比 `origin/main` 超前5个提交、落后0个。已有 Task02/03 的12个网站源/测试、5个状态日志、CMS补丁包和两个合同未提交；基线 `output/release/xyy-20261027-04/sol/baseline.json`。

## Scope、文件所有权与排除项

- Sol：本合同、基线、Git操作、远程只读预检、最终制品确认/部署/回退、`DEV_STATE.md` 与 `docs/SOL.md`，及本任务 `sol/` 证据。精确发布路径以本轮远程只读结果为准；历史发布脚本仅作参考，不能直接换参数执行。
- Terra：本任务 `output/release/xyy-20261027-04/terra/` 内的本地制品构建、部署/回退候选及工具自测、`docs/TERRA.md` 本任务记录。先准备 CMS App 制品与版本/哈希/回退方案，网站发布复用当前已核实的原生 release 方式。未经 Sol 派发不得执行远程写入。不得修改已验收产品代码或展开其他改造。
- Luna：本任务 `luna/` 测试与无真实 .env 的隔离运行副本、`docs/LUNA.md` 本任务记录；独立执行完整 `npm run verify:release`（含 `npm run verify`）、精确制品/工具验证和发布后只读页面验收，不改产品实现。
- Nova：本任务 `nova/` Review 证据与 `docs/NOVA.md` 本任务记录；审阅 Git候选、门禁、部署工具/制品/回退、安全与授权边界，批准后才由 Sol 执行外部写入。
- 各角色不委派，不覆盖其他角色文件，不撤销已有工作。并行仅限互不依赖且所有权分离的本地检查/制品准备。生产写入前必须完成所需独立测试与Review。

## 发布门禁发现的最小测试修复

- 本轮完整 E2E 发现 `tests/e2e/english-acceptance-routes.spec.ts` 仍要求所有英文标题以固定品牌后缀结尾，与 Task02 已批准的 `/en/about` 精确标题冲突。Nova 判定为测试合同遗漏，产品标题保持。
- Sol 将该唯一测试文件的所有权追加给 Terra 发布实施角色：仅为 `/en/about` 使用已批准的精确标题，其他路由保留原正则和所有既有断言；不得放宽检查。Luna 保存失败/中止证据，独立复测并重跑完整发布门禁。
- 初次 Git 审阅只批准旧冻结树的提交/推送；Sol 选择先修复再推，修复后的暂存树须重新审阅。生产部署继续等待完整发布门禁和精确工具/制品批准。

## Acceptance Criteria

1. 提交精确包含已验收 Task02/03 和本次必要交付记录，不含凭据、.env、备份、下载源码或构建产物；工作区其他改动完整保留。
2. 本轮完整 `npm run verify:release` exit0，并能定位其中 `npm run verify` 通过的实际日志。使用 loopback/mock，不向真实表单、CMS或统计发送测试写入。CMS候选与 Task03 冻结补丁/8个postimage一致，App可构建，已知上游类型检查限制明确记录。
3. 推送到已核实的 `origin/main`，fetch后本地分支与远端目标提交一致；报告精确SHA和CI实际状态，不伪造CI通过。
4. 只在目标主机/当前版本及完整制品哈希核对成功后部署；网站与CMS旧版本可恢复。仅执行本次必要制品切换/应用重启，不改变数据、权限或基础设施配置。
5. 发布后公网/loopback读回网站新版本、英文关于页标题与内链，CMS入口及目标App静态资产匹配新制品；桌面/手机无新增页面错误。真实上传/保存操作未授权，不能用模拟测试宣称已验证生产写入。
6. Sol记录提交/推送/部署各阶段结果及真实限制，更新项目状态；发布失败即停止后续激活并按已审核范围回退，不隐瞒失败。

## 交接输入与证据

- Task02：`output/seo/xyy-20261027-02/sol/final-acceptance.json`。
- Task03：`cms/directus-12.5.0/`、`output/cms-editor/xyy-20261027-03/sol/final-acceptance.json` 与 `nova/review-r4.json`；补丁 SHA `52a7bbb8ba1cefe069e8999044d1a6ac258ed36b1e5908d80b80c5f495e0af90`。
- 本轮须提供命令/退出码、完整日志、源码与制品清单、独立测试/Review、远程激活回执、Git远端状态及发布后只读截图/回读。禁止输出任何凭据或生产环境内容。
