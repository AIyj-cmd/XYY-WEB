# XYY-20261102-07 · Terra 案例实现

- 已新增六条本地 `case_description` 候选（UR、MAXRIENY、幸棉、美一、ROMI STUDIO、茵曼），按空行分成四段；去重汉字数分别为 440、436、407、416、425、461。文本只使用 Sol 提供的 2026-11-02 只读 CMS 快照、现有案例资料和 `src/lib/claims/cases/` 已批准口径；未加入客户评价、收益、未证实 SOP 或新的公开数字。
- `CaseDetailOverview` 现按 CMS 文本空行输出语义段落。该改动不改 Directus 的成功空值、错误或回退规则：候选模块不是运行时 fallback。
- 英文案例适配新增真实当前快照的旧 digest 及候选新 digest；两者都精确匹配才输出对应已审英文文案，旧 fixture/initial digest 保持。未知来源仍省略。候选 digest 对真实快照的规范化 `case_description`/`details` 更新复算为 6/6 精确匹配。
- 英文 UR 详情 title 改为 `UR apparel operations case | XINYIYUAN Supply Chain`（51 字符）；H1、description、OG/Twitter 和 JSON-LD 使用同一收敛的 `pageTitle`，description 为 88 字符。

验证：Node 22 下目标 Prettier 与 ESLint 通过；`npx vitest run tests/unit/case-description-candidates.test.ts tests/unit/english-cases.test.ts tests/unit/english-cases-published.test.ts tests/unit/cms-initial-case-content.test.ts` 为 4 files / 29 tests PASS；真实快照候选 source digest 自检 6/6 exact；`git diff --check` 通过。未运行完整 `verify`、浏览器或 build，留给 Luna 独立门禁。

返工：Sol 提供保留 Directus API 原键序的 `cases-current-ordered.json` 后，按真实 `getCases()` 规范化规则（`details=case_description`、`metrics=前三项 stats`）重新计算。旧值 6/6 已精确命中既有 `INITIAL_CASE_SOURCE_DIGESTS` 或 `PUBLISHED_CASE_SOURCE_DIGESTS`，先前基于排序版 stats 键序新增的 `CURRENT` 白名单已移除；新值 6/6 对应候选 digest。运行时单测通过真实 `getCases()` mock 验证：旧摘要选原审定英文，候选摘要选 R3 英文，tags 变动的未知摘要省略。定向测试现为 4 files / 30 tests PASS。候选 JSON 已按发布工具接口收紧为顶层 `task`/`cases`，每条仅 `id`、`slug`、`oldDescriptionSha256`、`caseDescription`。

R4：Luna fullgate 发现可选 `slug` 索引的 TS2538。`cases.ts` 现以显式 type predicate 收窄 candidate slug，只有候选 digest 精确匹配且 slug 属于六条候选时才索引新英文常量。`cases-copy.ts` 已逐字恢复 `6449c23` 基线；R3 英文候选独立移至 `case-description-candidates.ts`，旧摘要始终保留基线英文。目标格式、ESLint、4 个相关 Vitest 文件（30 tests）和实际 `npm run typecheck` 均 PASS；typecheck 为 817 files、0 errors、0 warnings、6 个既有 hints（vendor/CommonJS、E2E helper、旧 require 和弃用 matcher）。

风险与交接：茵曼的可公开客户专属素材仅有线上线下融合、全渠道一盘货、库存统一管理与多平台同步发货；ROMI 的客户专属服务素材仅有出库、快速补货与达播寄样。正文中的业务解释明确为一般需求说明，不应视为客户专属流程或成效。CMS 写入尚未授权；审阅/compare-and-set 材料位于 `/tmp/xyy-seo07-evidence/terra-cases/case-description-candidates.md`，写前必须重读并核对六个 ID、slug 与旧值哈希，只更新 `case_description`。
