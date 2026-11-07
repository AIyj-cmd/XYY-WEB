# XYY-20261107-03 动画补齐 Git 同步与正式发布

## 授权、基线与范围

用户明确要求推送 GitHub、同步本地 Git 状态并部署服务器。风险 HIGH；目标为 AIyj-cmd/XYY-WEB 的 main，以及唯一活动正式环境 8.138.148.179 的现有 /data/xyy Web release。基线 HEAD 615a00d；现有未提交的36应用文件及 Task01/02 文档属于已验收动画任务，保留并纳入本次提交。R2已完成 Terra 实施、Luna 独验、Nova Review；本次略过重复业务实施。

仅发布已验收的动画补齐及其记录；先运行当前完整 npm run verify，再提交并普通推送，fresh fetch 同步；精确提交 npm run verify:release 通过后，从干净精确源码制作制品，复用原生 systemd upload → stage → check → apply 流程。Sol 执行全部生产写入，保留旧版本。排除 CMS/数据库/Schema/权限、DNS/TLS/Nginx/PM2/环境文件和其他服务变更、旧环境访问、无关样式修复及旧 release 清理。

## 所有权与交接

- Sol：本合同、DEV_STATE、docs/SOL.md、sol证据；提交推送、同步、生产预检/部署及最终验收。
- Terra：本任务 output/release/xyy-20261107-03/release-tools/ 与 terra/、docs/TERRA.md；本地复用和精确绑定发布材料，不改已验收应用，不访问生产。
- Luna：本任务 luna/ 与 docs/LUNA.md；独立当前 verify、精确CI门禁证据、制品独验及获精确派发后的生产只读QA，不改实现。
- Nova：本任务 nova/ 与 docs/NOVA.md；候选材料/范围/安全审阅、生产验收审阅，不改实现。

角色保留他人修改，不再委派。独立本地门禁与材料准备可并行；制品独验 → Nova批准 → Sol部署 → Luna生产独验 → Nova审阅 → Sol验收依序执行。

## Acceptance Criteria

1. 当前36应用文件与R2最终清单匹配、42首页/旧动画保护文件保持；本次完整verify与格式检查通过，无未归属文件被提交。
2. main普通推送成功，fresh fetch后HEAD与origin/main一致、ahead/behind为0/0；准确记录应用提交与后续记录提交。
3. 精确应用提交完整verify:release通过；干净构建、源码SHA/tree、制品清单、归档、环境/当前release和调用者绑定一致，Luna独验PASS与Nova准确材料批准后才生产写入。
4. 生产version/health返回准确SHA/release/production，依赖正常，旧release保留；CMS静态文件、环境文件及非Web服务身份前后保持。
5. 中英文桌面/手机代表页面可见内容正常、新动效按阅读区触发和完成恢复，首页/旧动画保持；生产QA仅GET/HEAD，阻止统计和写请求，无真实表单提交。Sol目视关键帧与Nova生产验收审阅通过。
6. 旧About/产品性能、产品Range测试及英文服务排版/交互限制如实保留；不得把历史通过或已知失败当作本次发布门禁通过。新门禁失败先归因，必要最小返工另行精确派发，不削弱断言。

## 状态与证据

IN_PROGRESS。证据目录 output/release/xyy-20261107-03/。尚未提交、推送或部署；当前线上仍为20261106T113428Z-cc4e730。

- Luna当前完整verify父0/117.652秒、format:check父0/15.410秒，877类型文件0错0警告6既有提示，187文件1385单测与构建通过；36应用及42保护哈希前后匹配。原Terminated行保留，后续测试/构建完成与父0独立核实。
- Terra复用11份发布工具并冻结，20项离线绑定及语法检查通过，尚待Luna/Nova独验。Sol生产只读预检/保护快照通过，当前release与基线一致，四服务active；尚无生产写入。
