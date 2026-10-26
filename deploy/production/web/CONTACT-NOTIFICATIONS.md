# 联系留言与企业微信群通知

本功能使用企业微信群机器人的 Webhook。询盘直接写入本站 Directus，不再经过 xiansuo。CMS 的“运营与设置 → 联系留言”保留完整字段；“企业微信通知”管理开关、接收群和自动尝试上限。代码准备不代表目标 CMS 已完成迁移或通知已启用。

## 运行配置

网站需要 `DIRECTUS_URL`、`DIRECTUS_CONTENT_TOKEN` 和独立的 `DIRECTUS_CONTACT_TOKEN`。表单令牌只允许创建 `contact_leads`，字段为 `name,phone,company,email,service,message,country_or_region,source,notification_status,notification_attempts`，禁止读取、更新、删除。匿名角色和前台内容令牌均不得读取联系留言或通知设置。

通知进程单独配置 `DIRECTUS_URL`、`DIRECTUS_CONTACT_WORKER_TOKEN` 和 `CONTACT_CMS_PUBLIC_URL`（例如 `https://56xyy.com/cms`），参考 `contact-notifications.env.example`。通知令牌只读 `contact_notification_settings` 与联系留言，仅可更新留言的六个 `notification_*` 状态字段（status、attempts、next_attempt_at、last_error、sent_at、started_at），不具备创建/删除、修改业务内容、修改设置或管理系统的权限。此令牌不得复用前台、表单或新闻发布令牌，也不要把 worker 令牌注入网页构建。

上述字段范围是字段级权限方案。当前正式 Directus 12.5 Core 许可不支持自定义字段权限；用户已于 `XYY-20261026-04` 明确批准使用两个新的私有服务身份及集合级权限：表单身份仅创建 `contact_leads`，通知身份读取/更新 `contact_leads` 并只读 `contact_notification_settings`，均采用 `fields: ['*']`。程序仍只提交已校验的表单字段、只更新六个通知状态字段，但令牌本身可以创建或更新该集合的其他字段，不能将其称为数据库字段级隔离。现有账号权限不变，专用令牌只保存在服务器私有配置，网站不得持有通知令牌。其他目标如需采用此模式，须明确接受相同权限差异，不得在字段权限配置失败后自动降级。

配置 Webhook 时在 CMS 的私有“企业微信通知”填写企业微信群机器人地址，启用通知。地址只接受 `https://qyapi.weixin.qq.com/cgi-bin/webhook/send?key=...`。密码输入框仅遮挡显示，不等于数据库加密；该集合仅授予管理员编辑和通知进程只读权限，不提供匿名或公开读权限。

## 迁移和启用顺序

1. 在准确目标获授权后执行 `npm run cms:migrate-contact-notifications` 查看计划；该命令需要 `DIRECTUS_URL`、管理员 `DIRECTUS_TOKEN`，默认不写入。正式应用另需显式 `--apply`、准确目标/环境及确认标记，参数以脚本为准。
2. 先应用并回读 schema，再配置上述独立服务身份和最小权限。迁移不自动授予权限或生成令牌。新设置默认关闭，既有历史留言不会自动进入通知队列。
3. 配置网站表单令牌并发布网站。先保持通知关闭，核验表单能够在 CMS 保存；真实测试询盘属于单独授权的数据写入。
4. 配置独立 worker 环境文件，适配 `xyy-contact-notifications.service.example` 的用户、Node 和 release 路径后安装。只允许同一 CMS 队列由一台主机运行一个 worker；所有启动必须经过 `scripts/run-contact-notifications.sh`。
5. worker 使用固定且私有的锁目录，示例由 systemd `StateDirectory` 创建。不要为不同 release 分别设置锁。发布时网站脚本不会自动部署/重启 worker；须把新模块及 CLI 一同发布，在切换前停止旧 worker，切换后启动一次。
6. 最后填写群 Webhook 并启用，在获授权后用一条可识别的测试询盘核对实际群消息与 CMS 状态。关闭通知会使 worker 消费到的待发/重试任务变为 suppressed，重新开启不会自动补发这些已抑制记录。worker 停止时待发任务会保留，恢复后按当时设置处理。

## 状态与补发

`pending` 待发送，`sending` 发送中，`retry_wait` 等待重试，`sent` 已发送，`failed` 明确失败，`unknown` 结果未知，`suppressed` 已关闭通知。发送失败不会删除询盘。群消息包含主要字段；过长内容按 UTF-8 字节限制显示摘要，并附需登录的 CMS 全文链接。

只有明确可重试的拒绝才自动退避重试。Webhook 不提供投递幂等保证，超时、断网、无效响应及进程中断后遗留的发送中记录均不自动重发；先在群里核对，再将记录通知状态设为 `pending` 人工补发。补发会重新开始尝试次数，可能产生重复群消息。已经发送的消息无法通过回退撤回。

## 验证与回退

隔离测试使用模拟 CMS/机器人，不能证明真实权限、群机器人可用性或生产网络正常。上线前按目标已批准的权限模式核验匿名/内容令牌无私有集合读权限、表单身份仅创建、worker 仅有指定集合的读写权限，以及 webhook key 不出现在网页资源和日志中。字段级方案须另核验字段限制；集合级方案须明确记录全部字段权限及其应用约束。

需要回退时先停止 worker，再恢复已核验的旧网站 release 与原运行配置；不删除新的 CMS 集合、字段或留言。旧版本继续使用 xiansuo 时，两处已保存询盘需分别处理，不自动同步、覆盖或补发。恢复本版本前核对 unknown 状态。
