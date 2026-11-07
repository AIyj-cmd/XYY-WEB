# XYY-20261107-08 — Luna group-fix 独立验证

Task ID：`XYY-20261107-08`

Result：`PASS_PRECOMMIT`

## Expected

冻结的两文件 group alias 修复通过隔离 `npm run verify` 与 `npm run format:check`，两者均 exit 0；只允许该 migration definition 变更及对应回归断言。

## Actual

- Sol 独立完整 `npm run verify`：父命令 exit 0，176.63 秒；该命令在 Terra 纯格式化之前运行，使用项目环境中的 loopback Directus `127.0.0.1:8055`（无远程连接），187/187 test files、1343/1343 tests 通过，build 尾部为 `Complete!`。完整父级结果见 `group-fix-verify-result.json`。
- Terra 纯格式化完成并冻结最终两文件后，Luna 独立定向复测：3/3 files、33/33 tests exit 0；包括此前超时的 `previews by default, checks read-only, applies once and verifies without writes` 与 `checks repeated generation byte for byte without writing the current output`，以及 `homepage-copy-luna.test.ts` 全部 6 tests。
- 同一最终 hash 上，Luna 独立 `npm run format:check`：exit 0，`All matched files use Prettier code style!`
- Root stderr 中仍保留子进程 `Terminated` 与 loopback Directus fallback 诊断；这是已记录的子进程日志，不改变父级 verify exit 0。

## Reproduction / evidence

Luna 定向复测与格式检查使用 `env -i`、`CI=1`、`DIRECTUS_URL=http://127.0.0.1:1`、`PUBLIC_DIRECTUS_URL=http://127.0.0.1:1`、`PUBLIC_SITE_URL=http://127.0.0.1:4399` 与 dummy tokens；Root 全量 verify 使用项目环境中的 loopback Directus `127.0.0.1:8055`，未连接真实 CMS 或远程环境。

- [Root verify stdout](../output/release/xyy-20261107-08/sol/group-fix-verify.stdout)
- [Root verify stderr](../output/release/xyy-20261107-08/sol/group-fix-verify.stderr)
- [Root verify result](../output/release/xyy-20261107-08/sol/group-fix-verify-result.json)
- [定向 Vitest stdout](../output/release/xyy-20261107-08/luna/group-fix/target-vitest.stdout.log)
- [定向 Vitest stderr](../output/release/xyy-20261107-08/luna/group-fix/target-vitest.stderr.log)
- [定向 Vitest exit](../output/release/xyy-20261107-08/luna/group-fix/target-vitest.exit)
- [format stdout](../output/release/xyy-20261107-08/luna/group-fix/format-rerun.stdout.log)
- [format stderr](../output/release/xyy-20261107-08/luna/group-fix/format-rerun.stderr.log)
- [format exit](../output/release/xyy-20261107-08/luna/group-fix/format-rerun.exit)
- [完整 JSON 审计](../output/release/xyy-20261107-08/luna/group-fix/review.json)

## 回归范围与剩余风险

影响范围：CMS homepage-copy group alias metadata 与其单元回归契约；本轮没有应用源码、Word 扩展或 bundle 变更。

- 源文件最终 hash：`scripts/data/homepage-copy-fields.mjs` = `39730987691713d39fd872eea71eb4ed403d0f395d7ca86ee892f538eadf62a9`；`tests/unit/homepage-copy-luna.test.ts` = `698d6f0562da88f098cb5a7a86e4f86f604d9f0c661f506a5bf48f6fc2fec737`。
- diff 仅包含四组 alias 的 `meta.special` 从 `['group']` 到 `['alias', 'no-data', 'group']`，及一条精确回归断言；`src/`、Word extension/bundle 无差异。
- 未连接真实 CMS，未使用凭据，未执行远程或生产写入；四组在真实 Directus 中的读取仍属于后续授权 CMS 验证范围。
- 之前 Luna 全量尝试的两个 timeout 与未格式化结果保留在 `verify.*`、`format.*` 文件中，不能覆盖本次 Root 父级 exit 0 与当前定向/格式证据。

结论：`PASS_PRECOMMIT`，交 Nova Git review；本轮 Luna 未修改实现或测试源码。
