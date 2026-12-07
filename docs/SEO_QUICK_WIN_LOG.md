# SEO 90 天速赢与内链跟踪表

依据 2026-12-07 导出的 Google Search Console 过去 3 个月数据（任务编号 `XYY-20261207-05`）建立。每页单次仅做一项核心调整，记录生效日期，满 90 天后再对照 GSC 指标复盘。

## 一、本轮本地代码改动（2026-12-07）

| 页面 / 范围 | GSC 基线（3 个月） | 目标查询 / 意图 | 本次改动 | 记录日期 | 90 天复盘日 | 状态 |
| --- | --- | --- | --- | --- | --- | --- |
| `/en/east-china-fulfillment` | 58 展示 / 0 点击 / 排名 8.76 | `east china warehouse`（33 展示 / 排名 5.12） | 标题前置为 `East China Warehouse & Fulfillment`，同步 H1 与首段美式拼写及仓点描述 | 2026-12-07 | 2027-03-07 | 本地完成，待发布 |
| `/news/[slug]`、`/en/news/[slug]` | 67 篇文章 / 865 展示 / 3 点击 | 按主题将攻略权重聚流至服务页与测算页 | 文章正文 `<article>` 内新增同主题唯一锚文本入口组件 `NewsServiceLinks.astro` | 2026-12-07 | 2027-03-07 | 本地完成，待发布 |
| `/en/east-china-fulfillment`、`/tools/loss-calculator`、`/en/tools/loss-calculator` | 业务页与测算页缺少正文上下文入站链接 | 精确锚文本正文互链（`East China warehouse`、`鞋服仓配损耗测算`、`warehouse loss calculator`） | 在鞋服云仓、B2B 门店仓配、华南/华东云仓、直播仓配、退货质检正文补齐互链 | 2026-12-07 | 2027-03-07 | 本地完成，待发布 |
| `/senlinqikan/pdf/*.pdf` | 9 份 PDF / 1,529 展示 / 1 点击（49 条无关财报查询） | 停止原始 PDF 抢占财报无效展示，保留用户下载并将索引收拢至 `/supply-chain-whitepapers/<issue>/` | 生产响应头增加 `X-Robots-Tag: noindex, follow` | 2026-12-07 | 2027-03-07 | 本地完成，待发布 |

## 二、90 天观察期锁定清单（近期禁止再改标题）

| 页面 | 最近实质改动日期 | 锁定截止日 | 备注 |
| --- | --- | --- | --- |
| `/en/cross-border-fulfillment` | 2026-12-03 | 2027-03-03 | 已完成海外视角重构与表单嵌入，期间只补内链 |
| `/tools/loss-calculator` | 2026-12-07 | 2027-03-07 | 刚上线并更新阶梯与小时对比，期间只补内链 |
| `/en/tools/loss-calculator` | 2026-12-07 | 2027-03-07 | 同上 |

## 三、待单独确认 CMS 写入授权的处理项

以下条目位于生产 Directus CMS 中，未在本次代码任务中改动：

1. `/news/logistics-tracking-visualization`：查询 `物流时间线反推` 排名 2.21、29 展示 0 点击，待检查并优化 CMS 标题与前两段。
2. `/news/cheshi` 与 `/news/1`：仍在 Google 索引中，待核实 CMS 记录后下线无用测试/旧 ID 条目。
3. `/houzheng-xiufu`、`/tuihuo-zhijian`、`/xiefu-yuncang`、`/kuajing-yuncang`：待在 GSC 后台按单页导出对应查询词后再排入下周一速赢循环。
