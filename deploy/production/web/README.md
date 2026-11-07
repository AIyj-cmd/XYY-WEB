# 历史部署模板（不可执行）

> 本文记录旧 `/var/www`、50031、Xray 与 Nginx 拓扑，不适用于已验收的 `/data/xyy` 原生 release 流程。不得替换 IP、域名或环境变量后执行；它不构成活动远程环境的部署、回退、Nginx、证书或 CMS 操作授权。当前环境边界见 [README](../../../README.md)。

2026-11-07应用 `9701ffa` 的实际发布与验收见 [Task05记录](../../../docs/plans/xyy-20261107-05-news-batch-release.md)；[父目录索引](../README.md) 已同步原生systemd服务身份。以下正文和命令均属于历史模板。

Web前端为 Astro SSR 应用，运行在应用服务器 `0.0.0.0:50031`，由 Nginx 提供静态资源并反向代理动态请求。

## 文件

- `web.env.example`：Web运行环境模板；
- `prepare-web-server.sh`：创建持久化目录并安装环境文件；
- `deploy-web.sh`：构建、校验、上传、原子切换和失败回滚；
- `install-nginx.sh`：安装已审核的 `56xyy.com` Nginx配置；
- `../../nginx-56xyy.conf`：历史模板对应的Nginx虚拟主机。

## 1. 应用服务器准备

```bash
sudo install -d -m 700 /etc/xyy
sudo cp deploy/production/web/web.env.example /etc/xyy/web.env
sudo chmod 600 /etc/xyy/web.env
sudo editor /etc/xyy/web.env

sudo bash deploy/production/web/prepare-web-server.sh /etc/xyy/web.env
```

Web运行环境以只读 `DIRECTUS_CONTENT_TOKEN` 访问公开内容，并以独立
`DIRECTUS_CONTACT_TOKEN` 新建私有 `contact_leads`。后者仅有新建权限，至少32字节，
不与内容、通知 worker 或 News 写入令牌复用。询盘通知由独立 worker 使用
`DIRECTUS_CONTACT_WORKER_TOKEN` 读取私有 CMS 配置并发送企业微信群机器人消息。
CMS 管理员 Token 不得作为 Web 或 worker 运行凭据；Webhook 只在 CMS 私有配置维护。
此处仅同步配置契约，历史部署步骤不可作为活动环境操作指令。

## 2. 历史构建机流程

这一节原先描述旧服务器的上传、原子切换及旧验收站 fallback。相关目标已退役，示例命令已删除，不能作为活动远程环境的可执行指引。任何新的构建机发布流程都必须先按当前 `/data/xyy` 原生 release 方式另行核对并取得准确目标授权。

## 3. Nginx和证书

先安装覆盖 `56xyy.com` 与 `www.56xyy.com` 的证书，再执行：

```bash
sudo bash deploy/production/web/install-nginx.sh
```

该历史Nginx配置适配当时“公网443由Xray接收、普通TLS转发到Nginx 127.0.0.1:8443”的服务器，不是当前活动环境配置的证明；以下历史验收命令也不能作为现环境的执行指引。

## 4. 验收

```bash
curl -fsS https://56xyy.com/healthz
curl -fsS https://56xyy.com/cms/server/ping
curl -I https://56xyy.com/robots.txt
curl -I https://56xyy.com/sitemap.xml
curl -I https://56xyy.com/llms.txt
pm2 status
```
