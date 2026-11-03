# XYY-20261103-01 — 提交原有未提交工作

风险HIGH（联系API限流/响应契约）。用户“提交啊”授权将已说明的15项原有文件改动提交本地Git。本任务不推送、不部署、不访问生产或CMS；之前SEO发布授权不扩大为联系功能发布。基线494864eed7ea0b757d25c119354ece3e99cff234，原15文件与diff在/tmp/xyy-commit01-evidence/sol冻结备份。复用已完成Task07的clean隔离worktree /tmp/xyy-seo07并切换新分支codex/xyy-20261103-01-pending；主目录原文件在验证完成前不改。

## Scope / ownership

- 现有9个联系实现/测试文件：src/lib/contact/{client-copy,http,rate-limit}.ts、src/pages/api/contact.ts、src/scripts/contact-page.ts、tests/e2e/english-acceptance-contact.spec.ts、tests/unit/{contact-client-copy,contact-rate-limit-security,contact}.test.ts。仅为可提交状态修正真实缺陷/格式/维护预算，保留固定窗口五次/十分钟及原安全边界。
- Terra拥有以上9文件和确有需要的同目录小型helper/定向测试，以及docs/task-logs/xyy-20261103-01-terra.md。先核实Retry-After缺失时Number(null)=0遮挡JSON回退、HeadersInit展开兼容、现有contact.test.ts222行预算问题，最小修正并自测；不改无关功能。
- Luna在Terra完成后独立执行相关单元、真实API契约及中英文桌面/手机倒计时/到期/输入保留/重复提交等本地fixture测试和完整npm run verify；只拥有必要测试代码、自己的任务日志与evidence，不改实现。只用本地loopback和拦截网络，不发送真实表单/CMS/统计请求。
- Nova在Luna完成后Review差异、证据、既有记录内容与提交集合；只写自己的任务日志/evidence，不重写实现。Sol负责合同、状态/SOL文档、环境隔离、Git和验收。子代理不再委派，不是唯一工作者，不回退其他修改。
- 原6个文档路径含15篇英文发布历史记录，纳入本次提交；不重新执行该内容发布、不把历史记录写为本轮运行证据。历史正文保持，仅新任务记录/必要空行格式可追加。

## AC

1. 原15文件全部归入可追溯提交，原业务意图保持；确需修复的差异单独标记。无secret/env/备份/构建物进入Git。
2. 第6次同来源返回429、准确Retry-After及JSON秒数、no-store；拒绝不延长窗口；中英客户端倒计时/到期提示正常，失败保留输入、成功清空、进行中防重复；限流后非法邮箱重提的校验提示跨旧timer tick保持，相关回归通过。
3. 提交前本次完整npm run verify exit0，相关桌面/手机验证PASS，Nova APPROVED；格式和维护预算不降门槛。主目录磁盘低于3GiB，只在原隔离worktree运行检查，Node22；现有硬链接依赖只读，不安装/改依赖。
4. 合回经验证文件后本地main提交成功，工作区无遗漏未提交文件；记录commit/hash和相对origin状态。仅本地提交，不执行push/远程/部署，生产仍Task07应用6f31680。

## 验收结果

Terra完成原有工作整理和三个必要修正：Retry-After回退、HeadersInit兼容/私有响应头保持、校验前取消旧timer。Luna最终完整verify R4父exit0（822类型文件零错误/警告、1292单测、audit0、build通过），修正后定向20/20与完整countdown spec10/10含桌面/手机且父exit0。Nova保留R1 NEEDS_REVISION并在R2关闭唯一MEDIUM，最终APPROVED_LOCAL_COMMIT；Sol验收本地代码及证据。

原15文件及必要测试/记录共22路径随本次本地提交归档；最终Git身份和clean状态以ignored output/commit/xyy-20261103-01/sol/final-git-state.json为准。未推送、未部署、未操作生产；此前94/94证据只对应timer修正前。完整日志保留真实类型/行数/容量失败，已完成任务证据迁移逐文件SHA一致并保留旧路径symlink，未降低检查门槛。
