# XYY-20261106-01 首页合作案例响应式修复

- 风险：MEDIUM，首页共享展示行为变更；仅本地实现与验收。
- 基线：HEAD `590a7266f4a65e1151b69839fd65960545bdb961`，开始时工作树 clean。
- 输入：用户两张截图；900px 以下案例名称被隐藏且完整介绍无行数限制，导致文字占满卡片。
- Scope：中文/英文首页共享案例卡片的名称、摘要和响应式信息密度；不改案例事实或正文。
- 排除：CMS/数据库读写、远端访问、生产配置、提交/推送/部署、依赖更新、其他页面重构。

## 文件所有权与顺序

1. Terra：`src/components/home/HomeCases.astro`、`src/styles/home-cases/gallery-detail.css`、`src/styles/home-cases/responsive.css`、必要时 `src/styles/home-cases/gallery-panel.css`；`docs/TERRA.md` 只追加本任务记录。
2. Luna：独立验证；只允许必要的定向测试文件 `tests/e2e/home-cases-responsive.spec.ts` 和 `docs/LUNA.md` 任务追加记录，不改实现。证据写入 `output/playwright/xyy-20261106-01/`。
3. Nova：只读 Review；`docs/NOVA.md` 只追加本任务记录。
4. Sol：本合同、`DEV_STATE.md`、`docs/SOL.md` 与最终验收。所有角色保留其他人修改，不再委派。

## Acceptance Criteria

1. 320、360、390、582、768px 手机/窄屏下，六张案例均可横向到达；每卡以真实品牌名称、类别及查看入口显示，长介绍、指标及标签隐藏，不因 hover/focus 重新出现。
2. 769、800、900px 下名称可辨，摘要最多三行；901、1024、1440px 桌面展开摘要最多四行。各可见内容在卡内，无顶部裁切或整页水平溢出。
3. 桌面收起态保留名称，hover/focus 展开工作；手机横滑/鼠标切换、点击弹窗、Escape 关闭和无 JS 详情链接保持。
4. 中文与英文首页保持六卡、链接和完整详情数据，不修改 CMS 获取/回退契约或公开数字；用长中文/英文文本证明不受正文长度影响。
5. Luna 独立桌面/手机与断点验证 PASS，既有案例交互定向回归通过；相关格式、lint 和维护预算通过，Nova APPROVED。Sol 目视代表截图并检查 diff。

## 验证约束

- 只使用 loopback 隔离 CMS 和本地测试数据，不连接真实 CMS 或历史远端。
- 不为低影响样式编写实现镜像测试；优先既有回归和本次真实浏览器几何/视觉证据，必要时增加有意义的长文本边界回归。
- 本轮不提交/部署，不声称完整 `verify` 或 `verify:release` 通过，除非实际执行。
- 实施 → 独立测试 → Review → Sol 验收，返工沿用本 ID。

## 当前状态

- Terra 已完成四份展示文件修改，定向格式、ESLint、维护预算、diff 空白检查通过。
- Luna 首轮发现 1025px hover 后相邻 ROMI STUDIO 名称超出卡片 11.53125px；原证据保留在 `output/playwright/xyy-20261106-01/luna/1025-overflow-fail.txt`。
- Terra 同 ID 返工：将左右约束和完整名称换行应用到所有桌面宽度，移除临时 901–1024px 特例。
- Luna R2 PASS：中英文 × 12 视口共 24 场景，包含长文本、六卡可达、移动信息隐藏和无整页横溢；1025px 中英文共 12 个 hover 状态真实 Range 边界及 Tab 聚焦补测通过。既有两个 spec 串行 8/8 PASS；并发首轮横滑等待超时保留，没有放宽断言。
- Nova `APPROVED_LOCAL_CANDIDATE`，Sol 复核最终四源码哈希、diff，并目视 R2 的中文390/800/1440与英文1024长文本截图。最终状态 `LOCAL_ACCEPTED`。
- 验证限制：仅 headless Chromium 视口模拟，长文通过 DOM 注入验证，未覆盖真机或真实 CMS 长文；未运行完整 verify/verify:release。普通记录更新只做本任务 diff/格式检查，无新增应用测试。
- 本地隔离预览 `http://127.0.0.1:4321/` 已启动；未提交、推送、部署或操作真实 CMS/数据库。
