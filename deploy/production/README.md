# 生产部署记录与历史模板索引

最近已验收发布为2026-11-07的新闻批量发布接口移除：活动环境 `8.138.148.179`，应用 `9701ffa`，release `20261107T074126Z-9701ffa`，上一版本 `20261107T043839Z-7d9dffb` 保留。详细验证、限定验收和遗留问题见 [发布记录](../../docs/plans/xyy-20261107-05-news-batch-release.md)，实时状态入口为 [DEV_STATE](../../DEV_STATE.md)。

已验收的Web发布使用 `/data/xyy/releases`、`/data/xyy/current` 与systemd `xyy-web`，本次upload → stage → check → apply及发布后版本/健康/保护核对均有记录。check阶段核验文件与绑定；依赖、运行时和临时实例检查在apply内切换之前执行。准确任务材料不作为其他版本可直接复用的命令。

本目录保留旧部署模板，不是上述活动环境的执行入口：

```text
web/       旧 Web 构建、发布和 Nginx 模板（见目录内历史标识）
```

## 已验收服务身份

```text
8.138.148.179 / l4
├─ nginx
├─ xyy-web                    /data/xyy/current → 精确 release
├─ xyy-directus
└─ xyy-contact-notifications
```

## 相关文档

- [历史Web模板说明](web/README.md)
- [PostgreSQL备份说明](../postgresql/README.md) 与 [附件备份说明](../uploads/README.md)
- [仓库环境与发布边界](../../README.md#远程环境与发布边界)

本次仅Web release切换与必要服务重启；CMS/数据库、环境文件、DNS/TLS/Nginx/PM2及其他服务未改动。本文只是事实与文档索引，操作授权仍按仓库原规则执行。

真实密码、Token和服务器密钥不得写入本目录或提交Git。
