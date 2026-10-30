# XYY-20261030-01 — 图片优化正式发布

- 风险 HIGH。用户于 2026-10-30 明确授权把上轮图片优化部署到服务器；准确目标为 56xyy.com / 8.138.148.179 的现有 /data/xyy 网站运行环境。此前同一目标的 GitHub/main 推送和本地同步授权继续适用于必要的发布修正。
- Git 基线 main/origin 为 edd64b38248a05a774cd341ff15d6824378485a1，应用 ec9131b。主目录 10 个既有脏文件保持，SHA 记录于主目录 output/release/xyy-20261030-01/sol/preexisting-sha256.json。候选继续使用干净隔离目录 /home/yj/data/website-image-20261029-02，分支 codex/xyy-20261030-01-image-release。
- 当前新发现：应用 CI40859354864 failure，唯一浏览器失败是旧无 JS 测试把隐藏 JS 图和 noscript 图一起计数，得到314而预期157；433 passed/18 skipped。不得把此前本地 verify 或定向浏览器通过当作完整发布门禁通过。

## Scope、所有权与排除

- Terra：只修 tests/e2e/about-hero-accessibility.spec.ts 的上述过期选择器，保留157张实际可见fallback、隐藏JS网格等可观察断言。若发现真实产品问题返回Sol限定范围。另准备主目录 ignored output/release/xyy-20261030-01/release-tools/ 下最小必要发布封包/暂存/安装/切换/回退/只读预检及绑定caller；复用已审核Task04工具与R7 dotenv修复，不执行远程动作。角色日志 docs/task-logs/xyy-20261030-01-terra.md。
- Luna：必要独立测试与 loopback full verify:release、发布工具隔离验证、部署后只读浏览器验收；可写自身测试/证据与 docs/task-logs/xyy-20261030-01-luna.md，不改业务或Terra工具。Nova：Review与 docs/task-logs/xyy-20261030-01-nova.md。Sol：本合同、DEV_STATE、docs/SOL、基线保护、精确Git和生产预检/执行/验收。
- 排除：真实CMS内容/Schema/权限写入、数据库操作、DNS/TLS/Nginx/服务配置/环境文件内容或权限调整、主目录联系表单改动、历史服务器、发布清理或旧版本删除。仅可发布网站并重启xyy-web；候选内链接到现有web.env是运行必需项，不更改其值或权限。
- 角色不得再委派。所有人保留并行修改。产品冻结后才能Luna全量验证；工具与产品边界独立，可分别冻结验证。

## Acceptance Criteria

1. 无JS页面只展示157张fallback图，JS网格隐藏；原有无障碍、reduced-motion、键盘与预览检查保持，定向和完整 npm run verify:release 父exit0；全量格式通过，不降低检查规则。
2. Luna独立PASS与Nova APPROVED后，必要修正普通推送GitHub/main，确认精确候选CI通过；主目录本地与origin同步0/0，10脏文件SHA保持。
3. 发布前只读核实目标主机、current版本、服务用户、Node/npm、磁盘、web.env元数据/hash及CMS/其他服务基线。精确提交、构建manifest、制品inventory/hash与发布caller绑定；原版本保留，canary/健康失败须恢复或保持原版本且失败可见。
4. 仅在门禁通过后上传/暂存/创建候选运行依赖并切换网站current；不在当前或共享node_modules原地安装。新release与公网上/version匹配，关键页面和新WebP实际可解码，CMS代理原图/允许变体/拒绝非法参数正确。
5. Luna部署后桌面1440/手机390只读验证主要页面与图片；Sol核对库存、版本、环境/CMS保持及服务边界，Nova复核后验收。明确区分Git/本地验证/生产部署，不把仿真性能作为线上提速承诺。

## 输入与证据

- Task02已审核实现、CI失败日志主目录 output/release/xyy-20261030-01/sol/image-ci-job.log，Task04 release-tools 与R7已部署修复证据。当前图谱只包含旧deploy.sh与verify节点，不能作为生产操作依据；以本次代码、明确目标和实时预检为准。
- Node22.23.3/npm10、独立依赖 /tmp/xyy-20261029-02-deps/node_modules；原检查不变，TMPDIR使用任务专属data磁盘目录。无真实.env，测试仅loopback/dummy。
- 证据统一主目录 output/release/xyy-20261030-01/{sol,terra,luna,nova}/；旧失败原件保留。任何代码/工具修正沿用本ID重跑相关闸门。

## 已完成的发布前验证

- 精确候选 `291cb5a1168193b128b2beddf9908d6b124a1d37` 已推送并同步；CI40983813293 completed/success。Luna 短 TMPDIR 完整 `verify:release` 父 exit0，164文件1237单测、434 E2E/18既有skip、formal6及最终build，格式和 diff 通过。首轮 Chrome 长路径启动失败保留，未修改实现或放宽规则。
- 本地制品 release `20261030T010949Z-291cb5a`、390,144,326 bytes，SHA `c1d7bb4abec36c158eb2d4afe318b3a8f5aacc071bab08aa136911c81102b2b2`；caller binding SHA `29d0ef7ff8f303c61da716b477adbd1fbfdb45e860681d7029e60b694654cb27`。Luna 工具独测及 Nova 精确部署前 Review 已通过。
- 相邻预检及新路径 guard 通过，原 10 个脏文件和冻结产品保持。

## 完成与验收

- 实际 upload/stage/check/apply 全部 exit0，正式 current 为 `20261030T010949Z-291cb5a`，1069文件精确匹配，候选独立生产依赖与 canary/正式健康检查通过；旧 release `20261029T055017Z-df11bf0` 保留。
- 公网16项GET和真实Sharp解码验证版本、页面、480/640/original图片尺寸、非法query404及两新移动Hero hash；CMS615静态文件、配置内容/属性及非网站三服务PID保持。
- Luna生产4路由×1440/390只读PASS，Nova APPROVED_PRODUCTION_ACCEPTANCE，Sol验收 DEPLOYED_ACCEPTED。完整本地release与精确提交CI均成功；收尾仅六份状态/角色文档，应用身份不变。未执行CMS/数据库/权限/基础设施写入。
- 实际限制：Lighthouse仍有既有SEO/best-practices warning；本次浏览器矩阵为Chromium两视口，About生产检查仅首屏延迟请求；文件体积减少不等同生产LCP或所有弱网环境的速度保证。
