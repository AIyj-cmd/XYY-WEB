# XYY-20261102-07 · Terra 发布工具与 HSTS 本地候选交接

- 已在隔离候选中将 Task05 的 8 个发布脚本复制到
  `/tmp/xyy-seo07-evidence/release-tools/`，并仅绑定为 `XYY-20261102-07`；没有读取旧
  SSH wrapper 源码、调用 caller、连接远程主机或写入 CMS。
- `python3 /tmp/xyy-seo07-evidence/release-tools/self-test.py` 实际通过，输出
  `result=PASS`；`rg` 未找到遗留的 Task05/task05 绑定。脚本自测证据位于
  `/tmp/xyy-seo07-evidence/terra-release/release-tools-selftest/`。
- 本地 Nginx 候选仅将主域和 www 的两处 HSTS `max-age=604800` 改为 `15552000`；
  `diff -u` 对根目录原候选的差异仅为这两行。HSTS 文档、受控执行器
  `deploy/production/web/update-hsts.py` 与离线覆盖
  `tests/hsts-update.test.py` 已在隔离候选新增。
- 初版离线覆盖实际通过：SHA 漂移拒绝、非 `l4` 主机拒绝、`nginx -t` 失败后恢复原始字节且
  不 reload、成功时恰改两处并写 receipt（4 项）。`py_compile` 亦通过；使用到的 Node 为
  `v22.23.4`、npm 为 `10.9.8`。这些是本地模拟，绝不代表生产通过。
- **交接限制：初版 `update-hsts.py` 尚有 Sol 复核后必须完成的安全收紧，故不得送交独立
  PASS 或生产执行。**生产 CLI 仍暴露 `--config`、`--backup-dir`、`--nginx-bin` 与
  `--systemctl-bin`；还未硬绑定目标路径和二进制，也未校验配置为非软链常规文件、完整保留
  uid/gid/mode、拒绝既有过宽备份目录，或在 reload 失败时记录受控原配置复验/回退 reload 的
  分步 receipt。后续返工须沿用本 Task ID，并补这些定向测试。
- 本轮未运行整站构建、`npm run verify` 或 `verify:release`（合同明确不独跑整站 build，且
  当前交接候选未满足执行器安全 AC）。没有提交、推送、部署或生产 HSTS 修改。

## R2 受控执行器收紧（本地完成，仍未授权生产执行）

- 已完成上述初版限制的最小返工。生产 CLI 现在只接受 `--execute`，入口固定
  `/etc/nginx/nginx.conf`、`/var/backups/xyy-nginx-hsts`、`/usr/sbin/nginx` 和
  `/usr/bin/systemctl`；临时路径和假命令只能由离线测试直接注入函数。
- 写前拒绝非 `l4`、SHA 漂移、软链或非普通配置、过宽/非 root:root `0700` 既有备份目录、
  错误 HSTS 值或额外策略。原子替换保留配置 uid/gid/mode；备份与 receipt 为 root:root、
  `0600`，并保留 SHA、stdout、stderr、exit code。候选 `nginx -t` 失败会恢复并复验原配置。
- 初次 reload 失败时会恢复磁盘、复验原配置，并仅请求一次受控恢复 reload。receipt 明确写入
  各步骤结果及 `not_independently_verified_after_failed_initial_reload`，不将磁盘恢复或命令
  exit 0 表述为已验证的运行态成功。
- 实际定向验证：`python3 tests/hsts-update.test.py` 5/5 PASS（成功元数据保持、host/SHA/
  非普通文件/过宽备份/HSTS 值拒绝、候选 test 恢复证据、reload 失败的复验及一次回退 reload）；
  `npm exec -- vitest run tests/unit/pagespeed-delivery.test.ts` 为 24/24 PASS。后者只将原生
  Nginx HSTS 断言和标题更新为 180 天；同文件资源缓存的两个 `604800` 断言保持不变。空参数
  执行器实际返回 `DRY_RUN_REFUSED`。证据位于
  `/tmp/xyy-seo07-evidence/terra-release/r2/`。
- 本地定向测试不是独立 Luna/Nova 验收，也不是生产 `nginx -t`、reload 或公网 HEAD 验收。

## CMS 六案例 `case_description` 精准更新候选（仅本地）

- 新增受控候选工具与说明：
  `/tmp/xyy-seo07-evidence/cms-tools/update-case-descriptions.py`、README、离线 mock 测试及
  `case-description-binding.json`。没有读取或输出固定 SSH wrapper 源码、没有调用 SSH/CMS/Git，
  也没有真实写入。
- binding 固定绑定 `cases-current-ordered.json` SHA-256
  `6c077d1917def0674a608230835a5f89f9b2b474f0a0c61b92071b58716f06ff` 与候选 JSON SHA-256
  `615603d5c99fe484518a1fd8f0b03729ebd5d40f8ea9c2c80c30389bb9d009d8`，记录恰六条
  `id=1..6` 和既定 slug、旧/新描述 SHA 及受保护字段的规范化 SHA。新快照字节 SHA 保留真实
  API 键序；业务字段对比使用 canonical JSON，避免对象键序误报。`date_created` 保持受保护；
  仅 `date_updated`/`user_updated` 可自然变化并分别记录。
- 目标远端运行默认 dry-run，仅作 GET；`--apply` 必须显式且只能在 `l4` 上使用远端
  `directus.env` 的 `ADMIN_TOKEN`。dry-run 只读取 `web.env` 的只读内容 token。每条写前再 GET，
  PATCH 唯一载荷字段为 `case_description`，随后 GET 比对新描述与全部受保护字段。超时不重试
  PATCH，只作 GET 核查并以不确定状态停止；任何漂移/部分失败同样停止且不盲回滚。
- 实测：`--prepare` 成功生成 binding；`test_update_case_descriptions.py` 7/7 PASS，覆盖 GET-only、
  成功六条、旧业务字段和旧描述漂移、非法 ID/字段、PATCH 超时无重试、回读不一致停止，以及对象
  键序等价。工具 SHA-256 为
  `3ec1a18101d34f85f19834089c1202e5dbc1f5ffd99721a1004918895d1cbf6d`，binding SHA-256 为
  `c7a7cdbb3446dfec5324d392e15dbf7f6b49feaef473c84dd4c1aecaa1316cc5`；实测记录在
  `/tmp/xyy-seo07-evidence/terra-release/cms/`。

### CMS 工具 R2 收紧

- Directus 读取已由 `fields=*.*` 收紧为与快照一致的 `fields=*`。binding 的 target 现严格等于
  固定主机、host alias 与 loopback CMS URL；来源 SHA、每条字段集合、ID 精确整数类型和全部 SHA
  形状均校验。远端模式必须显式 `--remote-run`，冻结 binding 文件实际 SHA 必须作为
  `--binding-sha256` 输入匹配；`--prepare` 与 `--apply` 冲突即拒绝。
- receipt 只有 `GET_ONLY_CONFIRMED` 与 `APPLIED_AND_REREAD` 返回 0，其余停止/不确定结果均非零。
  一旦开始 PATCH，HTTP/transport/timeout 错误与 PATCH 后回读错误都先记录当前 ID、是否已尝试、
  错误类别和只读 GET 核查结果，再以不确定状态停止；不重试 PATCH，也不盲回滚。
- R2 实测：离线 mock 8/8 PASS，新增错误 target/binding SHA、HTTP 错误不重试、断连回读 receipt、
  非成功 exit 覆盖；本地 CLI 缺少 `--remote-run` 及 `--prepare --apply` 均明确拒绝。当前工具 SHA-256
  `5f8569f1a4488b6fe4821e82ae8825e3dea20ee9f99065f3986e11855845ac01`；binding SHA-256 保持
  `c7a7cdbb3446dfec5324d392e15dbf7f6b49feaef473c84dd4c1aecaa1316cc5`。R2 证据在
  `/tmp/xyy-seo07-evidence/terra-release/cms/r2-*`。未产生网络、SSH 或 CMS 请求。

### 工具 R3 transport 与候选标注收紧

- CMS `urllib` transport 现显式构造空 `ProxyHandler({})`，不使用环境代理；自定义 redirect handler
  拒绝所有 3xx，固定 loopback Bearer 不会跟随出域。离线 mock 在恶意 `http_proxy` 与 301 下确认
  仅生成一次原 loopback 请求、未跟随重定向；CMS 工具新 SHA-256 为
  `c62397dfd2292282b9aef63a1e154b05e20ee1841bdb1244339674b3a8b5e50c`。
- HSTS 生产入口改以 `socket.gethostname()` 校验 `l4`，不经 PATH 查找外部 `hostname`；原主机拒绝
  覆盖保持。两个候选 Nginx 注释已改为准确的 180 天/无子域无 preload；HSTS 文档同步。候选的
  `max-age=15552000` 两处值未再改动，实际生产配置仍未操作。
- 实测：CMS fake transport 9/9 PASS、HSTS Python 5/5 PASS、静态契约检查及相关 diff 检查通过。
  证据在 `/tmp/xyy-seo07-evidence/terra-release/cms/r3-*` 和
  `/tmp/xyy-seo07-evidence/terra-release/r3-hsts-update-test-final.log`。没有网络、SSH、CMS 或生产
  操作；Sol 的 caller 内嵌工具 SHA 必须以此 R3 SHA 重新生成。

### 生产只读浏览器 QA run-code 候选（仅准备）

- 按 Playwright skill 的 CLI-first 要求确认 `npx` 可用（11.16.0），读取 Task05 已批准的 browser
  guard 顺序后，在 `/tmp/xyy-seo07-evidence/browser-qa-tools/` 新增 run-code emitter、使用说明和
  JSON 返回/截图结构契约。没有调用 Playwright CLI、创建浏览器上下文、导航生产页面或写入浏览器。
- emitter 对旧版严格绑定 Task06 HTML 提取的 12 路由 overview 预期 SHA
  `9cae38fcb3c6d8ccbd8ff911be99f1a4cee272c7f6e38545de6640fa57ec9a5a`；新版严格绑定中文候选 SHA
  `615603d5c99fe484518a1fd8f0b03729ebd5d40f8ea9c2c80c30389bb9d009d8` 和英文预期 SHA
  `d5957a6966d91355dd1feacb4264a50e00e1b1a80939c5a4003abeec087a27fd`。调用方必须显式选择
  `old-cms` 或 `new-cms`，输入 SHA 漂移或段落不符即失败，无自动线上降级。
- 输出的单一 `async (page) => …` 函数从 `about:blank` 开始，随后按 context route、page route
  顺序安装守卫，只放行 `https://56xyy.com` 的 GET/HEAD，阻断跨域、统计/replay/API-send、所有写方法
  和页面 WebSocket。它在 1440/390 检查 6 中文+6 英文案例详情的 overview/H1/meta/横向溢出并计划
  截图；另抽样英文新闻和服务 meta。运行产物限定为
  `/tmp/xyy-seo07-evidence/luna/production-r1`，运行前后均不使用 Node fetch/APIRequest/context.request。
- 仅本地发射并语法检查 old/new 两个 payload，静态 guard 契约均通过。emitter SHA-256
  `3315bd9b43f4ecc4979bc41a0af2ed79edd1cba2d302a62da96e8b75c8c5cfc4`，old payload SHA-256
  `c9f0e5ef0b20840f3545112738370f6d4767ef4cdc062ac8e658f51a54895d3d`，new payload SHA-256
  `b754de913ef373c30b2e4d20c7b8ab266d815785308d8119ebe1fd458b943b94`。这些并不代表生产浏览器验收；
  仍待 Luna/Nova 接手及适用的生产只读授权。

### 2026-11-03 — HSTS backup parent precondition candidate

- 在 HSTS R3 首次调用 `BACKUP_DIR_CREATE_FAILED` 后，仅创建本地一次性候选 `/tmp/xyy-seo07-evidence/hsts-precondition-20261103/`；没有重试、连接生产或修改冻结 `update-hsts.py`、原 R3 caller。失败发生在工具创建缺失父目录前，早于任何 config/backup 写入、`nginx -t` 或 reload。
- 候选固定 l4/root/config SHA，验证 `/`、`/var` 安全链；仅在 `/var/backups` 缺失时创建 root:root `0700`，既有目录仅验证非链接、root:root `0700`，不 chmod/chown。定向离线测试 3/3 PASS；默认 CLI exit 2 拒绝，生成 caller `bash -n` PASS。Sol 已确认既有准确 `backupTestReload` 授权覆盖该必要前置；仍待 Luna/Nova 工具门禁与 Sol 执行，细节、SHA 见同目录 `report.md`。
