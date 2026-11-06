# XYY-20261106-02 首页案例修复 Git 同步与正式发布

## 授权与基线

- 用户明确要求推送 GitHub、同步本地 Git、部署服务器；目标为当前仓库 `AIyj-cmd/XYY-WEB/main` 与唯一活动正式环境 `8.138.148.179` 的现有 `/data/xyy` Web release。风险 HIGH。
- 初始 HEAD `590a7266f4a65e1151b69839fd65960545bdb961`，分支 main。已有10个未提交路径均属于已验收 Task01：四个展示源码、DEV_STATE、四角色日志及 Task01 合同；本次一并保存，其他并行差异不纳入。
- Task01 已完成 Terra 实施、Luna 独立验证和 Nova 本地候选审阅；本次不重复实施，执行发布门禁、精确制品独验、发布及生产验收。

## Scope 与排除

- 提交四个首页案例展示文件及可归属任务记录；普通推送 origin/main，fresh fetch 核对本地 HEAD、origin/main 与 GitHub 提交一致。
- 提交前完整 `npm run verify`；部署前精确应用提交完整 `npm run verify:release`。GitHub CI 的实际结果单独记录，不用旧提交的结果替代。
- 从干净精确提交构建生产制品，复用已验收原生 systemd upload → stage → check → apply 流程，绑定当前 release、环境文件身份、源码树与制品清单。发布失败时仅按同一绑定流程恢复旧 Web release。
- 生产只读预检/后验与桌面、手机、中英文首页案例验证；仅变更 Web release/current 与必要的 xyy-web 服务重启，保留旧 release。
- 排除 CMS/数据库/Schema/权限写入、DNS/TLS/Nginx/PM2/环境文件变更、其他服务操作、历史环境和历史 release 清理、无关业务修复。已退役旧 deploy 模板不可执行。

## 所有权与交接

- Sol：本合同、DEV_STATE、docs/SOL.md、本任务 sol 证据；唯一提交/推送/远端写入执行者及最终验收者。
- Terra：`output/release/xyy-20261106-02/terra/`、本任务 `release-tools/` 下复用/重绑定的发布材料，以及 docs/TERRA.md 追加记录；只本地准备，不访问生产、不修改已验收应用。
- Luna：本任务 `luna/` 证据、独立门禁/制品/生产只读 QA 工具与 docs/LUNA.md 追加记录，不改实现。生产访问需 Sol 精确派发。
- Nova：本任务 `nova/` 只读审阅证据和 docs/NOVA.md 追加；不改实现。
- 保留他人修改，不再委派。无依赖的本地门禁与发布工具准备可并行；制品独验 → Review → Sol 发布 → 独立生产验收 → Review → Sol 收尾顺序执行。

## Acceptance Criteria

1. 四份展示源码以 Task01 已验收结果为基线；本轮 CI 字体失败允许仅在 `gallery-detail.css` / `responsive.css` 将摘要 line-clamp 改为等价按行高裁切，桌面四行、平板三行、手机隐藏和名称交互保持。另两份展示源码保持原哈希；150000B 字体预算和既有测试门槛保持。当前 verify 及相关回归通过，所有新增发布材料有独立验证和审阅，原失败证据保留。
2. Git 普通推送成功，fresh fetch 后 HEAD/origin/main 一致、ahead/behind 为0/0；工作区无本任务遗漏，应用提交与后续记录提交明确区分。
3. 精确应用提交完整 verify:release 通过；干净源码构建，release manifest 的 SHA/tree/release/environment 与清单、归档和执行调用者绑定一致。Luna PASS、Nova 批准准确候选后才执行远端写入。
4. 生产 version/health 返回正确 SHA/release/production 与正常健康；保留旧 release，CMS文件/环境文件/非Web服务身份前后保持，无独立配置或数据库动作。
5. 正式中英文首页在390/800/1025/1440等代表尺寸显示正确名称和摘要密度，无卡内名称越界或整页横溢，hover/键盘/横滑/弹窗/Escape保持；生产验收使用GET/HEAD并预拦统计、回放、WebSocket及非读取请求。
6. Sol 目视最终代表截图，Nova 生产验收审阅通过；记录准确命令、退出码、限制与最终 Git/生产身份，不能将本地完成称为已部署。

## 证据与状态

证据根目录 `output/release/xyy-20261106-02/`。

- Git fresh fetch 确认 HEAD/origin590a726 一致、ahead/behind0/0。
- Luna 本轮完整 verify 父exit0（135.025秒）：187文件1385单测、866类型文件0错误/0警告/6提示、审计0、Lint/维护预算/资产/cache/构建通过；format:check exit0。源码验证前后保持。stderr单行Terminated原样保留，父命令已继续完成全部阶段，未推断具体子进程来源。
- Sol 只读预检父exit0：host l4、current `20261105T114642Z-07853b5`、四服务active，canary端口可用；环境/CMS静态文件与服务保护快照已保存。
- 应用 `9bec478ffe97bcc66041b29744197f3399403e0b` 已提交并推送，fresh fetch 一致/0差异。准确 CI `42183721076` 失败：641 E2E通过/22跳过/1字体预算失败（161156B>150000B），尚未部署；已准备9bec制品禁止执行，失败证据保留。必要最小修复沿用本Task，经Terra/Luna/Nova后重新提交和绑定。

### CI 返工与 QA R3 最小范围

- Terra 可修改上述两份 CSS；先通过严格本地响应实验验证生成省略号触发20776B额外字体分片，再实现等价行高裁切。Luna 独立完整 verify、字体/交互回归及桌面手机验证，Nova 审阅后才提交新候选。旧9bec材料保持不可执行。
- Terra 仅对临时生产QA入口/自测修正完整version/health前后相等、图片decode失败传播与有界超时，保留安全transport；Luna独立正反例和loopback复测，Nova复审。必要断言按实际摘要高度核对三/四行，不要求废弃CSS属性。临时工具不提交为应用源。

### About 动画测试等待条件返工

- c1a5492 精确CI字体检查通过，但未改的 `about-hero-reveal.spec.ts:183` 恢复宽度即时采样失败2.5625px；Luna原spec三轮再现1次失败2.03125px、2次通过。原失败/trace保留，不以重跑覆盖。
- Sol允许Terra仅修改该既有spec的恢复段：保留radius=0等待、width误差≤1px阈值及所有原矩阵/截图/timeout，改为轮询宽度真正恢复；不改About业务、其他测试或CI配置。Luna独立三轮与永久错误宽度负例、完整verify，Nova审阅后新提交/绑定/完整CI。
- c1a5492 attempt2已请求取消以准备已复现测试的最小修复，取消不计PASS；旧c1和9bec材料不可执行，待新候选全部闸门。

### 本地端口测试隔离返工

- b7f5158 精确 CI `42199281507` / job `127830278177` 在单测夹具绑定固定 `127.0.0.1:45138` 时出现 `EADDRINUSE`，1384项通过、1项失败；后续发布阶段未执行，原日志保留。用户已批准按计划修复后继续推送、同步和部署。
- Terra 仅拥有 `tests/unit/local-dev-port.test.ts` 的实现：占用场景使用自有 `listen(0)` 分配的实际端口；空闲场景先分配自有临时端口，关闭后检查释放状态。原 `occupied/reason:command` 与 `free` 断言保持，仅关闭自有 listener，不改生产 helper、About 测试、首页源码或发布门槛。
- Luna 独立定向、并发重复与资源释放验证，并运行完整 verify/格式检查；Nova 审阅后 Sol 才提交/推送。新精确 CI、clean 构建/材料冻结/独验/Review 及 fresh 生产预检全部通过后执行既有发布流程；旧 b7/c1/9bec 制品继续禁止执行。

## 发布结果（DEPLOYED_ACCEPTED）

- 应用 `cc4e730dba81b0c8ae51d96cdf39f4e1676db755` / tree `dd3f05e98b52ed00ea15770481f34084b57c62e5` 已普通推送并fresh同步0差异；正式release `20261106T113428Z-cc4e730` 于12:33:59Z应用成功，旧078保留。
- 精确CI `42211180017` / attempt1 / job `127869908748` 完整成功，Luna独审1385单测、642 E2E通过/22原条件跳过、formal6、最终构建/容量与两个LHCI归档48报告。18非阻断警告与旧失败记录保留。
- 390335925B包、32冻结材料、1928 Git路径、1124应用清单及两元数据条目独验通过，Nova批准准确材料执行。Sol upload/stage/check/apply和后验全部父0，21保护检查通过；CMS615文件、web.env与非Web服务身份保持，最终稳定性检查通过。
- Luna正式只读QA 8 JS+2 no-JS全部自动通过，387 GET全200、16统计stub、所有网络/页面错误0；完整version/health前后一致且精确匹配应用/依赖。Sol目视中文390/800/1440、英文1025/390五图通过；Nova `APPROVED_PRODUCTION_ACCEPTANCE`，Sol最终验收，原合同AC达成。
- 限制：headless视口模拟、固定源站传输，未做真机或公网性能测试；18 LHCI警告不代表全部性能/SEO指标达标。应用、CMS事实、配置和其他服务范围保持；收尾只同步普通文档记录，最终Git身份见 `output/release/xyy-20261106-02/sol/r4/final-git-sync.json`。
