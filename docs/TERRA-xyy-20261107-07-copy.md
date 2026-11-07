# XYY-20261107-07 — 首页常改文案后台化（Terra-copy）

## 完成范围

- 将中英文首页 Hero 的两行标题、副标题、两个按钮，以及底部 CTA 的两行标题、说明、按钮接入 `homepage_content` 的 18 个扁平文本字段。
- 保留既有链接、样式、动画与公开数字来源；CMS 文案不可输入数字、HTML、控制字符或换行，`B2B` 业务词例外受支持。
- Directus 以四个中文可见 group alias 组织中英文 Hero/CTA 字段；标题/按钮使用单行 input，副标题/说明使用 multiline input，字段 metadata 同步运行时的纯文本、长度与数字约束。
- 成功空 singleton、草稿和归档均呈现为空，不使用静态回退；只有不可用错误可回退，鉴权、响应和字段契约异常保持可见失败。
- 准备默认 dry-run 迁移及受精确 target/environment 确认保护的 apply。迁移先读取字段 inventory，再只投影已存在字段；使用 singleton REST object；创建四个 group alias 和 18 个字段。部分 schema 状态会显式阻断，绝不覆盖编辑内容或猜测留空字段应填默认文案。

## 实施者验证

- `npx vitest run tests/unit/homepage-copy.test.ts tests/unit/homepage-copy-migration.test.ts tests/unit/homepage-cms-contract.test.ts tests/unit/cms-singleton-seed.test.ts`：4 files / 32 tests PASS。
- `node --check scripts/lib/homepage-copy-migration.mjs` 与 `node --check scripts/migrate-homepage-copy.mjs`：PASS。
- 目标 Prettier 检查与 `git diff --check`：PASS。
- `npx astro check`：无本任务 error；仅保留现有 vendor CommonJS/declaration warnings。
- `npx playwright test tests/e2e/homepage-copy.spec.ts --project=chromium --project=mobile`：PASS；中英文 SSR 回退、Hero/CTA 非空按钮与既有链接在桌面及移动项目均通过。

## 限制与交接

- 本轮未运行迁移 apply、未连接任何真实 CMS/数据库、未部署/提交/推送。
- Directus 原生 UI 的 metadata 行为需由 Luna 在隔离 mock/验收环境确认；不要将本地 schema 定义当作已写入真实 CMS。
- 当前运行时要求 CMS 发布新 schema 后再读取；旧 schema 会明确契约失败，不会以静态内容掩盖迁移遗漏。

## R1 — Nova P1 返工

- `seed PATCH` 在字段/分组创建成功后失败时，下一次 dry-run 会识别“schema 齐全但 18 个文案字段全部为空”的歧义状态，并以 `homepage_copy_migration_seed_recovery_required` 阻断。该状态也可能是编辑者合法主动清空，默认绝不回填；只有人工确认是首次 seed 失败后，`--apply --recover-reviewed-defaults`、原有精确 target/environment 确认和额外 `CONFIRM_HOMEPAGE_COPY_RECOVERY=<target>:<environment>:reviewed-defaults` 同时满足时才可恢复审核默认文案。
- 专用迁移 POST 前复用 `fieldTranslations()`，四个分组及 18 个字段的 `meta.translations` 均包含中文标签，不再依赖后续全量 CMS setup 补齐。
- 为消除编辑端/运行时漂移，新增共享 `config/homepage-copy-validation.mjs`：CMS `_regex` 和运行时都由同一无 flag 依赖的规则生成。它统一 UTF-16 长度、B2B/B2C/O2O、HTML/换行/控制字符，以及 ASCII、全角、阿拉伯与常见 NFKC 兼容数字符号（含①/⑴）；中文数字词仍由编辑审核。默认文案不变。
- 自测新增 seed PATCH 故障→重跑阻断→显式恢复、每个迁移 POST 翻译 payload、超长重复 B2B，以及由 `new RegExp(meta.validation[field]._regex)` 直接验证的中英文、NUL/换行、全角/①/⑴/阿拉伯数字与长度边界断言；定向 Vitest 为 4 files / 36 tests PASS。
- `astro check` 在修正共享 MJS boolean 不能被 TypeScript 窄化的问题后，诊断中无本任务错误，仅见三个既有 warning；工具 30 秒提前回传且未给出最终 exit code，不能记录为 PASS。`tsc --noEmit` 以既有 `tsconfig` 的 `baseUrl` TS5101 弃用错误退出，未修改根配置。

## R1-c — Luna root verify 类型返工

- Luna 的 root verify 精确定位 `homepage-copy-migration.test.ts` 两处测试类型错误：未标注的 Vitest mock call 元组和 MJS field metadata 的数字索引推断。仅为这两处测试引入 `unknown as Array<[string, string, unknown]>` 的读取类型与 `Record<string, { _regex: string }>` 的 validation 读取类型；断言和运行行为不变。
- `npx vitest run tests/unit/homepage-copy.test.ts tests/unit/homepage-copy-migration.test.ts tests/unit/homepage-cms-contract.test.ts tests/unit/cms-singleton-seed.test.ts`：4 files / 36 tests PASS。`npm run typecheck`：exit 0，879 files、0 errors、0 warnings、6 existing hints。未运行完整 verify、未修改 Word/root 依赖或执行外部写入。

## R2 — 维护预算返工

- 为保留行为与断言而不放宽预算，将首页 copy 读取拆到 `src/lib/directus-homepage-copy.ts`，其 record 类型拆到 `src/lib/directus-homepage-copy-types.ts`；`directus.ts` 保持原公开 `getHomepageCopy` 导出，`directus-types.ts` 保持原类型导出，没有引入运行时循环。
- 迁移测试按职责拆分：schema/projection/validation 保留在 `homepage-copy-migration.test.ts`，写入顺序、中文 translation payload 与 seed 故障恢复移入 `homepage-copy-migration-apply.test.ts`，共享 fixture 仅位于 `tests/helpers/homepage-copy-migration.ts`。断言未删减。
- 预算检查器报告原超限文件为 `directus-content-queries.ts` 257、`directus-types.ts` 242、`homepage-copy-migration.test.ts` 145（`wc -l` 分别为256/241/145），全部低于 260/260/220。定向 Vitest 5 files / 36 tests PASS；`npm run typecheck` exit 0（883 files、0 errors/0 warnings/6 hints）；精确 ESLint、`npm run check:maintainability`、Prettier 与 diff check PASS。未运行完整 verify、未改 Word/Luna/root依赖或任何外部状态。
