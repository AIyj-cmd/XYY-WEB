# XYY-20261029-02 — 图片性能优化与 GitHub 同步

- 授权：用户同意落实 XYY-20261029-01 图片诊断建议，并推送 GitHub、同步本地 Git。目标为 `AIyj-cmd/XYY-WEB/main`；本轮不部署、不改真实 CMS/数据库/权限或基础设施。
- 风险：HIGH，涉及受控 CMS 图片交付和公开引用校验。流程 Terra → Luna → Nova → Sol。
- 基线：`265708ac1a248304fdc7df32610ec5a0f4be137f`，main/origin main 0/0。主目录已有 10 个联系表单/测试/docs/TERRA.md 脏文件，SHA 清单位于主目录 output/image-performance/xyy-20261029-02/sol/。实现使用独立 worktree `/home/yj/data/website-image-20261029-02`。
- 输入：上一轮线上只读诊断、当前源码及图片资产；Directus 支持受控图片转换。线上 PNG 1,231,724 字节，正文无尺寸、图库请求量高。前轮数据不是弱网提速证明。

## Scope 与所有权

- Terra：CMS 图片规格/URL/代理相关 `src/lib/directus-assets*`、新增图片 helper、`src/pages/api/cms-assets/[id].ts`；新闻封面组件、`src/lib/news-rich-text.ts`、`src/lib/sanitize-core.mjs` 及相关类型、中文/英文新闻页和样式；首页/新闻横幅组件、`src/lib/site-images.ts`、`src/data/site-images.json`、`scripts/generate-site-images.mjs` 及新增受审静态衍生图；关于图库组件/脚本/必要样式；上述行为相关单测/E2E/夹具；本任务角色日志 `docs/task-logs/xyy-20261029-02-terra.md`（主目录 docs/TERRA.md 有既有未提交工作，本次不改该文件）。
- Luna：必要独立测试/夹具及 docs/LUNA.md，不修改业务实现。Nova：docs/NOVA.md，默认不改实现。Sol：本合同、DEV_STATE.md、docs/SOL.md、Git 操作与最终验收。证据各自写 output/image-performance/xyy-20261029-02/ 下角色目录。
- 各角色不得再委派；只改职责内文件，发现额外文件需要时返回 Sol。共享代码库，保留他人改动。
- 排除：联系表单、依赖升级、CMS 编辑器、真实 CMS/数据库/Schema、权限、配置/Secret、服务部署、CDN/DNS/Nginx、无关重构；不修改公开业务事实，不删除旧资产 URL，不绕开现有失败/鉴权契约。

## Acceptance Criteria

1. 新闻列表/封面/正文的已公开 CMS 图片可按固定允许规格请求 WebP 衍生图；原图 URL 保持可用。未知/重复/非法转换规格拒绝，不转发任意转换参数；草稿、未来发布、无公开引用资源仍不能读取。保留条件请求、取消和既有失败语义；短缓存及可见性期限不扩大。
2. 新闻正文保留作者 HTML 明确声明的合法宽高；URL 中的转换尺寸参数不能作为源尺寸事实。未知尺寸使用明确的布局占位策略而非伪造真实尺寸；手机使用适配候选，远离首屏的图片不因零高占位全部抢先下载。长图、含文字图和无 JS 场景可阅读；中英文一致。不得为获取尺寸新增权限或不受控逐图 CMS 请求。
3. 首页和新闻横幅提供合适的手机构图和分辨率，保留桌面构图与首屏优先级；不能简单降低 sizes 导致满屏裁剪模糊。新增变体可复现、尺寸与内容哈希正确，旧资源保留。
4. 关于页保持图库内容、构图、键盘/点击预览及中英文功能，降低未到图库时的请求；接近图库时有界分批加载，全部图片最终可达，无 JS 时可访问。不得通过删除内容或测试放宽掩盖回归。
5. Luna 独立验证桌面/390px 手机、DPR 差异、弱网模拟下图片候选、下载字节、初始请求数与视觉清晰度；使用 loopback CMS 夹具，不写真实系统。回归涵盖 CMS 原图/衍生图可见性、错误传播与正文/图库交互。改动相关测试通过，提交前完整 npm run verify exit 0。
6. Nova APPROVED、Sol 验收后仅提交本任务文件；推送 GitHub main，确认相应 CI 结果；fetch 后主目录 HEAD=origin/main、ahead/behind 0/0，10 个既有脏文件的内容保持。明确未部署，线上仍为原发布。

## 验证环境

- 使用已验证 Node 22.23.3：`/home/yj/data/geoinflow-adjust-20261027-05/sol/runtime/node-v22.23.3-linux-x64/bin`，npm 10。
- worktree 不含真实 .env；初始复用主目录依赖时，安全补丁路径检查拒绝跨 worktree 解析。现使用 `/tmp/xyy-20261029-02-deps/node_modules` 独立副本，将本副本的 `http-cache-semantics` 链接绑定到候选目录的审核补丁；原生补丁 hash/运行行为检查通过，未更改依赖版本、锁文件或主目录依赖。禁止安装/变更依赖。构建与浏览器服务用显式 loopback/CI 环境，禁止历史主机作为数据源。
- 测试失败如属环境问题，记录原因后有界修正；不得降低验证门槛。

- 本轮系统 `/tmp` 曾低于容量门槛，未清理共享数据或降低门槛；测试改用 `output/image-performance/xyy-20261029-02/tmp` 为 TMPDIR，并通过原容量检查。后续根分区空间恢复，独立依赖副本位于上述 /tmp 专属目录。

## R7 Review 返工决定

- Nova 首轮 Review 为 REJECTED：英文新闻列表漏用变体；禁止放大时，小于目标宽度的源图会使 `w` 描述符与实际输出不一致；新闻 Hero 重复输出宽高属性。原 Review 与失败证据保留。
- 固定带宽度的受控变体明确允许缩放到该宽度，使响应式描述符与输出像素一致，最大宽度保持 1200；不接受调用者自定义变换。源尺寸未知的小图可能被有界放大，这不增加源图细节，但不再虚报浏览器像素密度。无宽度的 original WebP 保持源像素，不能根据作者的布局宽度伪造其源像素描述符。
- 作者声明宽高继续用于布局，已知小图保持单一 original WebP；其他正文候选使用保证实际输出尺寸的固定变体。英文列表补齐受控候选；Hero 宽高只来自已校验清单。Luna 夹具必须实际执行 Sharp resize 并解码核验尺寸，不能仅替换 MIME/编码。

## 本地验收

- R7 Luna PASS_LOCAL：完整 `npm run verify` exit0（164文件/1237测试）、format exit0，正文真实像素/布局与Hero E2E 2/2、双语列表1/1、既有英文fixture7/7。图库等未变更路径复用此前独立通过证据。Nova R7 APPROVED，Sol已核验36个非文档冻结路径与10个受保护脏文件，均零漂移。
- 本地范围完成，下一步仅按现有授权推送GitHub并同步主目录Git；尚未部署。

## Git 同步结果

- 应用 `ec9131b1858b9cf5da6c55dd58e67902c2aec56b` 已普通推送至 `AIyj-cmd/XYY-WEB/main`，主目录 fetch/fast-forward 后 0/0，10 个既有脏文件保持。
- 已查询精确应用提交的 [CI40859354864](https://github.com/AIyj-cmd/XYY-WEB/actions/runs/40859354864)，当前运行中，不宣称远端检查已通过；本轮本地验收及 Git 同步完成。生产仍为先前版本，任何上线仍需另行明确授权及发布门禁。
