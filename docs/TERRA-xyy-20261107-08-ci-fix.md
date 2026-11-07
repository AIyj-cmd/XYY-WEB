# XYY-20261107-08 — Terra CI fix

- 完成：仅在 `src/components/home/HomeHero.astro` 恢复 CMS 覆盖时中文双行首页主标题的无障碍名称分隔符；两个非空行使用 `，`，英文仍使用空格，单行/双空行不产生分隔符。
- 验证：`npx eslint src/components/home/HomeHero.astro`、`npx prettier --check src/components/home/HomeHero.astro`、5 个隔离标题拼接语义用例及 `git diff --check` 均为 exit 0。
- 限制：未执行独立 E2E 或完整 gate，未提交、推送、部署或写入 CMS；等待 Luna 复测及 Nova Review。
