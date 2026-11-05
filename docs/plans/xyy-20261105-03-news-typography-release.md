# XYY-20261105-03 — 新闻正文排版 GitHub 同步与正式发布

## 授权、范围与基线

用户明确要求先推送 GitHub、同步本地信息，再部署现有服务器。本任务授权目标是 `AIyj-cmd/XYY-WEB` 的 main 分支及唯一正式服务器 `8.138.148.179`（l4，/data/xyy，systemd xyy-web）；范围仅 Task02 已验收的正文排版两份 CSS、两份测试和对应记录。风险 HIGH，Terra → Luna → Nova → Sol，不重复请求已有授权。

开始 HEAD 为470a1d6d9af287ae900a056a232656947b2ae0e1，10个未提交路径均属Task02；字节快照/哈希在本任务sol/baseline.json及before/。fresh远端预检确认当前/data/xyy/releases/20261105T012008Z-4c38c63、Node22.23.2/npm10.9.8，四服务active。Git fresh同步结果另记，不把旧tracking状态冒称已核对。

## 所有权与流程

- Sol：本合同、DEV_STATE.md、docs/SOL.md、本任务sol/，隔离候选与精确提交构建；唯一执行提交/推送/生产发布及最终验收。
- Terra：本任务terra/的原生发布工具适配、自测和docs/TERRA.md本任务追加；无生产连接/执行权限，不改业务实现。
- Luna职责验证会话：本任务luna/、隔离工作树/home/yj/data/xyy-release-20261105-03、docs/LUNA.md本任务追加；独立完整verify、精确SHA CI的verify:release证据、工具/制品/调用者核对及生产GET-only验收。实际模型以会话配置为准。
- Nova：本任务nova/和docs/NOVA.md追加；提交、发布执行与生产验收审阅，不改实现。
- 所有代理不得再委派，不回退并行修改。业务候选冻结后，独立验证可与无重叠文件的本地发布工具准备并行；工具/制品验证、Review、真实发布依次执行。

## 闸门与排除项

- 提交前本次完整 `npm run verify` 必须通过；部署前本次精确提交的 `npm run verify:release` 必须通过。本轮选择本地verify加GitHub精确SHA CI完整verify:release，避免此前本地长会话被平台终止；不得把局部测试拼接为完整发布PASS。
- 复用现有原生release上传、stage、check、canary、apply和自动回退机制；精确钉住Git SHA、制品SHA、当前release及配置身份，保留旧release。
- 排除第二项封面保存报错、真实CMS内容/权限/Schema、数据库操作或迁移、DNS/TLS/Nginx/PM2/环境变量调整、非Web服务操作、历史release清理及无关重构。不提交Secret/.env/备份/构建产物，不访问禁用历史环境。
- 新门禁失败先分类，仅范围内最小修复并重验；权限或环境边界不因发布授权扩大。

## Acceptance Criteria

1. Task02全部已验收改动和记录提交到main并普通push，fresh核对本地HEAD与origin/main一致；保留无关并行变化。
2. 本次完整verify通过、Nova提交审阅批准；精确SHA CI完整verify:release成功。干净精确提交构建的source tree、manifest、inventory、archive与SHA一致，Luna独验及Nova批准后执行。
3. fresh生产身份与预检绑定吻合，canary通过后新release正常运行；公开version/health返回新版本，原release保留，CMS静态资产、配置身份及非Web服务保持。
4. 用户指定中文文章和代表英文文章在1440/390/360有清晰标题/段落、无整页横溢；表格仍可滚动、正文图可解码。发布前后公开正文/表格/图片来源语义保持。生产只用GET/HEAD，预拦截非读取请求/外域统计及WS。
5. Luna生产验收PASS、Nova最终批准、Sol目视并同步DEV_STATE与角色记录。明确应用SHA、文档SHA和部署release身份，未完成步骤不得宣称已完成。
