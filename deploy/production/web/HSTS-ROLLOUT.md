# 56xyy.com HSTS 180 天候选（XYY-20261102-07）

`nginx-56xyy-native.conf` 仅是本地候选，未部署。候选将 `www.56xyy.com` 与
`56xyy.com` 的两个 HSTS 响应头由 `max-age=604800` 调整为
`max-age=15552000`（180 天）。未添加 `includeSubDomains` 或 `preload`，也未更改
HTTP 跳转、ACME、证书、include、代理、端口或其他 Nginx 规则。
候选配置中对应的两条注释同样标为 180 天；它们不属于任何远端执行差异。

生产配置的只读快照由 Sol 于本任务取得：主机必须为 `l4`，路径必须为
`/etc/nginx/nginx.conf`，SHA-256 必须为
`4ba40e0453cce9138d09801b105bb72214b5cd2e47908c6870006fd5f0b3582b`。这是执行前
条件，并不构成生产执行授权。

## 受控执行候选

`update-hsts.py` 是仅供 Sol 在取得准确 HSTS 生产授权后于目标主机本地运行的执行器。
无 `--execute` 时只报告会拒绝写入；它不会 SSH、上传、连接 CMS 或调用发布 caller。生产入口
不接受路径或命令覆写，固定为 `/etc/nginx/nginx.conf`、`/var/backups/xyy-nginx-hsts`、
`/usr/sbin/nginx` 与 `/usr/bin/systemctl`。

即使带有该参数，也会在任何写入前依次校验固定 host `l4`、非软链常规配置文件、当前 SHA 和
恰好两处旧目标值。既有备份目录必须为 `root:root` 且恰为 `0700`，否则拒绝；新目录也以该
属性创建。执行器原子写入时保留配置原 uid、gid 和 mode，并验证备份 SHA。它只允许将两个值
替换为 `15552000`，随后运行一次候选 `nginx -t`。测试失败会恢复原始字节、复验原配置，并在
receipt 保留两次命令的 stdout、stderr 与 exit code，且不 reload。

主机名由 Python `socket.gethostname()` 取得，不经由受 `PATH` 影响的外部 `hostname` 命令。

测试通过后只执行一次 `systemctl reload nginx`。如果初次 reload 失败，执行器恢复磁盘上的原
配置、复验它，并只请求一次受控恢复 reload；receipt 分别保留每一步结果，同时将运行态标记为
未独立验证，绝不将仅磁盘恢复写成运行态成功。成功也只说明受控命令返回成功，仍须后续只读验收。
配置漂移、其他 HSTS 指令、`includeSubDomains` 或 `preload` 都会失败关闭。

如真实执行获得授权，Sol 仍须独立核对备份、receipt、`nginx -t`、reload 状态，并以只读
HTTPS HEAD 分别验收主域与 www 的 HSTS 头。该文档和本地离线测试不代表生产通过。

## 回退边界

`nginx -t` 失败时执行器恢复原始字节；不把失败掩盖为成功。HSTS 已被客户端缓存时，恢复文件
本身不会清除策略；任何以 HTTPS 返回 `max-age=0` 的撤回都需要另行评估、授权和验收。
