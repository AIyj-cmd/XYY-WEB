# XYY-20261109-01 修复版本 Git 同步与正式发布

## 范围与授权

- 风险 HIGH。用户明确接受“先推送并同步 Git → 发布检查 → 更新 Word 模块并新增新闻表单入口 → 部署网站并验收”的流程，要求按此执行。目标为 `AIyj-cmd/XYY-WEB/main` 与唯一正式服务器 `8.138.148.179` 的 `/data/xyy`。
- 发布内容为已验收 Task `XYY-20261108-01` 的 44 份源码/测试/资源及配套记录。基线 HEAD `4bae250bde4e14fa4b4e71f5a8b34a646039590b`；开始时脏文件均为上述修复与记录，须以实际清单/差异核对，不覆盖其他修改。
- 授权包括普通推送、同步本地 Git、部署当前修复、更新已启用的 Word 扩展及必要 CMS 重启、按准确方案新增 `news.word_import_link` 展示入口。沿用现有服务与发布方式，失败仅回退本次模块/版本。
- 排除现有文章转换/删除、测试草稿或图片写入、权限与原首页字段/文案变更、直接数据库操作、DNS/TLS/Nginx/生产环境变量变更、无关服务或技术债。线上验证以只读和本机 DOCX 预览为限；真实草稿保存仍是未覆盖的验证边界。

## 所有权与流程

- Sol：本合同、DEV_STATE、docs/SOL.md 和必要普通使用说明；`output/release/xyy-20261109-01/sol/`；唯一提交/推送/远程执行者。
- Terra：`output/release/xyy-20261109-01/{terra,release-tools}/` 与 `docs/TERRA-xyy-20261109-01.md`。仅本地准备准确绑定的 Web 发布包/调用者和 CMS 更新/入口工具，不执行远程动作。业务源不再修改，若发现真实故障先回 Sol。
- Luna：本任务 `luna/`、`docs/LUNA-xyy-20261109-01.md`。独立核对提交候选、准确 SHA CI/release gate、发布包/CMS 工具及后续派发的线上只读验收；不得改实现。
- Nova：本任务 `nova/`、`docs/NOVA-xyy-20261109-01.md`。在独验后审查准确包、工具、目标与执行结果；不得改实现。
- 不再委派，保留并行修改；独立准备可并行，执行材料必须 Terra → Luna → Nova → Sol。CMS 更新与 Web 切换按用户指定顺序执行。

## Acceptance Criteria

1. 当前 44 文件与 Task01 最终清单一致；提交前完整 verify 已通过且源码保持，普通文档 diff/格式通过，不提交 Secret、真实 env、node_modules、包或证据。新改动另行验证。
2. 普通推送 main 成功，fresh fetch 后本地 HEAD 与 origin/main 一致，ahead/behind=0/0，工作区状态如实记录。
3. 准确提交的 `npm run verify:release` 和完整 CI 通过；正式包源自干净准确提交，构建只使用隔离数据，不访问真实 CMS。包/清单/调用者经独验、审查后执行。
4. 远程预检确认目标主机、当前 release、服务、扩展旧文件哈希及新闻入口缺失；更新准确 Word 包，健康失败恢复旧包；新增唯一 alias 后回读精确字段配置与链接，既有内容/权限/字段保持。
5. 新 Web 版本及健康回读正确，中英文代表页面、服务页桌面/手机和后台入口/Word 本机预览正常；旧 release 保留，环境配置及无关服务保持。无文章发布、真实表单提交或测试内容写入。
6. 清楚区分 Git 同步、CMS 更新、Web 部署及生产验证，保留历史失败、CI 预期 noindex 警告和实际验证限制。

## 输入与当前证据

- 本地验收：`output/qa/xyy-20261108-01/sol/final-source-manifest-r4.json`、`verify-r5.*`、`final-verification.json`；Nova `final-aggregate-r4-review.json`。完整 verify 为 887 类型文件、1055 维护预算、1349 单测及构建通过；本地 `VITEST_MAX_WORKERS=1`，断言/超时保持。
- CMS 入口准确方案：Task01 合同及 `sol/presentation-links-concrete-plan.json`。新增 alias/no-data、sort=0、原生 presentation-links、内部 `/xyy-word-import`；执行前重新核对缺失和根字段排序，漂移时停止核对，不覆盖。
- 上次线上记录为 `20261107T142037Z-66b739a`，必须重新只读核实。历史 Task08 工具仅作模板，须绑定本次准确 SHA/包/目标状态，不得直接复用旧调用者。
