# XYY-20261109-01 修复版本 Git 同步与正式发布

## 范围与授权

- 风险 HIGH。用户明确接受“先推送并同步 Git → 发布检查 → 更新 Word 模块并新增新闻表单入口 → 部署网站并验收”的流程，要求按此执行。目标为 `AIyj-cmd/XYY-WEB/main` 与唯一正式服务器 `8.138.148.179` 的 `/data/xyy`。
- 发布内容为已验收 Task `XYY-20261108-01` 的 44 份源码/测试/资源及配套记录。基线 HEAD `4bae250bde4e14fa4b4e71f5a8b34a646039590b`；开始时脏文件均为上述修复与记录，须以实际清单/差异核对，不覆盖其他修改。
- 授权包括普通推送、同步本地 Git、部署当前修复、更新已启用的 Word 扩展及必要 CMS 重启、按准确方案新增 `news.word_import_link` 展示入口。沿用现有服务与发布方式，失败仅回退本次模块/版本。
- 排除现有文章转换/删除、测试草稿或图片写入、权限与原首页字段/文案变更、直接数据库操作、DNS/TLS/Nginx/生产环境变量变更、无关服务或技术债。线上验证以只读和本机 DOCX 预览为限；真实草稿保存仍是未覆盖的验证边界。

## 所有权与流程

- Sol：本合同、DEV_STATE、docs/SOL.md 和必要普通使用说明；`output/release/xyy-20261109-01/sol/`；唯一提交/推送/远程执行者。
- Terra CMS：本任务 `terra/` 下 CMS/Word 材料、`release-tools/cms-r3-callers/` 及仅 CMS caller 生成器、`docs/TERRA-xyy-20261109-01.md`。仅本地准备 CMS 更新/入口工具与调用者，不执行远程动作。
- Terra Web：本任务 `terra-web/`、除上述 CMS 调用者之外的 `release-tools/`、`docs/TERRA-xyy-20261109-01-web.md`；独占干净候选主站构建。仅准备准确绑定的 Web 发布包/调用者，与 CMS 准备不写同一文件。所有 Terra 均不得改业务源码，真实故障先回 Sol。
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

## 已完成事实

- Luna `PASS_PRECOMMIT` 与 Nova `APPROVED_GIT_ONLY` 绑定 56 文件、树 `bc7ef2de348d326f70bd23a29c7ce6c4e5abeb2c`；44 实现源逐文件匹配。暂存检查发现旧 Luna 日志三处 Markdown 行末空白，仅作普通格式修正后通过 cached diff check。
- 应用提交 `aa49230156558d1d76eb57d5cf85507856d161d8` 已普通推送 main；随后 fresh fetch 确认 HEAD/origin/main 一致、0/0。快照 `sol/initial-git-sync.json` 当时仅有两份新发布角色日志未提交；后续发布记录继续在工作区积累。
- 最初直连 GitHub HTTPS 超时；既有本机代理 `127.0.0.1:10809` 验证可用后，仅在本次 Git/CLI 命令中使用，没有更改全局网络或 Git 配置。GitHub 连接器亦确认准确私有仓库和访问权限。
- 准确 [CI42574541741](https://github.com/AIyj-cmd/XYY-WEB/actions/runs/42574541741) 已启动，尚未宣称 release gate 通过。
- 两份生产只读预检均 exit 0：current 为 `20261107T142037Z-66b739a`，Web/CMS/通知/Nginx active，Node22.23.2、canary50034可用；Word 模块旧两文件与历史哈希匹配，CMS health ok、模块注册1条、news17字段、新alias不存在、根sort最小1。证据 `sol/production-preflight.json` 与 `sol/cms-update-facts.json`，生产写入仍为0。
- CMS 工具 R2 独验 FAIL：缺少重启就绪等待、实际模块注册核验、POST 前未知状态回执和写后既有字段保护核对。原包保留，Terra R3 按同一范围返工后交 Luna 复验。追加只读 facts/注册摘要确认该模块 enabled=true、folder/id 匹配，实际 name/type 为 null；不以猜测结构判定模块失效。R3 facts 另存 `sol/cms-update-facts-r3.json`，未覆盖原 R2 证据。

- 准确 CI42574541741 整体 success，Luna 独验 verify:release、1349单测/656 E2E/formal6及48份Lighthouse报告；16项预期noindex SEO警告与非阻断弃用提示保留。Web制品390867541B、SHA22f104fd…a398b，1166应用文件独验通过，构建网络尝试0。
- CMS核心R3独立故障分支验证通过。Caller R3归档重新打开TOCTOU被Nova拒绝；R4改为同fd校验与冻结字节解包，但Luna实际正向测试发现stat_result误用导致FAIL。Terra仅修正stat API生成R5，旧材料/失败保留，正在独验与复审；截至此记录尚无生产写入。

- CMS R5最终独验PASS/Nova准确执行批准后，Sol四阶段exit0；fresh回读验证新Word两文件、health/登记及新入口配置，原17个字段保持。证据sol/cms-execution-r5与cms-facts-after-update.json。Web准备使用CMS之后的新预检和保护快照，旧包/参数仅在事实完全一致时保持。
- QA工具收口职责：Terra QA独占terra/cms-readonly-qa/与docs/TERRA-xyy-20261109-01-qa.md，仅准备会话桥和本地预览只读测试；Sol执行已有登录/退出与私有会话传递，Luna独验工具及公共页面测试，Nova Review。禁止创建测试内容。

- Web准确执行批准后，上传/stage/check/apply全部exit0。current为20261109T070245Z-aa49230，旧66b保留；sol/post-inventory.json验证1166文件/runtime，post-web-protection-check.json的15项保护通过，Luna独立证据审阅通过。固定源站TLS的version/health返回200及准确新版本。页面/CMS浏览器验收仍待收口，不提前验收。

## 最终验证结果

- Web 28 个唯一路由/视口组合由原 24 个通过与 4 个统计断言补验通过组成；原 R6 的父 1/4 FAIL 保留，后四项为 QA 对 dt/dd 与布局方向映射错误。Luna 合并证据通过，Nova `APPROVED_WEB_PRODUCTION_ACCEPTANCE_WITH_RECORDED_LIMITATIONS`。Sol 已目视四张统计局部图及手机直播第三标签。合计 842 次页面读取和 64 次精确遥测脚本本地 stub，不宣称遥测投递已验证。
- CMS R9 一次实际只读验收 exit 0；文章表单顶部入口桌面/手机可见，实际选择本地 DOCX 后标题、段落、表格及展开预览通过。固定生产 IP 和 TLS 正常；47 个转发请求中仅 45 个 GET 与 auth refresh/logout，另有 2 个页面跟踪本地 stub；内容与设置写入、网络失败及策略违规为 0。退出 204 空体确认，私有会话文件已删除。Luna `PASS_CMS_R9_PRODUCTION_READONLY_EVIDENCE`，Sol 审阅四截图。证据 `sol/cms-ui-r9/` 与 `luna/cms-r9-production-review.json`。
- 历次 QA 工具失败如实保留。R9 两枚本地提示 cookie 改为可供页面 JS 读取后，本次没有触发弹窗操作；真实 session 的 HttpOnly 保持。离线 owner 叠层不作为生产事实。CMS 手机预览截图右侧局部裁切且仅覆盖当前 viewport，未验收手机全页无横溢。
- 本轮不创建或保存真实草稿、不上传图片，不修改或删除已有文章；普通编辑账号仍按用户要求跳过。修复版 HTML 的编辑器回写已有本地真实 parser/Mammoth 证据，不能据此宣称当前线上保存已复测。16 项预期 CI noindex SEO 警告、本地 deepmerge 补丁维护及既有性能边界保留。
- 收尾提交前完整 `VITEST_MAX_WORKERS=1 npm run verify` exit 0（272.96 秒），1349 单测及构建通过。应用源码保持 `aa49230`，最后提交仅同步普通文档，不重新部署；最终 Git 同步回执记录于 `sol/final-docs/final-git-sync.json`。
- Nova 最终 `APPROVED_TASK09_PRODUCTION_ACCEPTANCE_WITH_RECORDED_LIMITATIONS`，P0/P1/P2 为 0/0/1（继承 QA 工具维护问题）；Sol 验收 `DEPLOYED_ACCEPTED_WITH_RECORDED_LIMITATIONS`。最终机器结论为 `nova/task09-production-final-acceptance.json`，先前失败及上述验证限制保持。
