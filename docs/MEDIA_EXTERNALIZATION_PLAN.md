# 大体积静态媒体外置方案（白皮书 PDF 与在用视频）

在 `XYY-20261221-03` 清理 113 MB 零引用废弃媒体后，当前 `public/` 约 276 MB、`dist/` 约 281 MB，大头集中于两类极少变动的只读静态文件：

| 目录或文件                                                    | 当前体积 | 变更频率 | 是否在用 |
| ------------------------------------------------------------- | -------: | -------- | -------- |
| `public/senlinqikan/`（14 期白皮书 PDF）                      |   134 MB | 极低     | 是       |
| `public/videos/`（在用仓配与详情视频）                        |    55 MB | 低       | 是       |
| `public/introduce-desktop.mp4` 与 `public/introduce-540p.mp4` |  19.5 MB | 极低     | 是       |
| 其余图片、Logo、响应式 WebP 与字体分片                        | 约 64 MB | 中       | 是       |

上述 208.5 MB 大文件目前每次发布都会重复打包、上传和在每个历史 Release 目录中保留副本。本方案提供两种外置路线，均需在获得生产环境明确授权后再实施。

## 一、推荐路线：同服务器独立共享静态目录（零额外费用、URL 零变化）

### 思路

在正式服务器 `8.138.148.179` 建立独立持久化目录 `/data/xyy/shared-media/`，存放只读大文件（按原相对路径保持 `senlinqikan/`、`videos/`、`introduce-desktop.mp4`、`introduce-540p.mp4`），由 Nginx 对这几个前缀优先走共享目录静态托管，原有 `https://56xyy.com/...` URL、缓存头与白皮书 PDF 的 `X-Robots-Tag: noindex, follow` 契约完全不变。

### 预期收益

- 单次 Web 发布归档从约 281 MB 降至约 72 MB（压缩约 74%），大幅降低跨网上传中断风险与历史 Release 磁盘占用。
- 不引入第三方对象存储、不改变站内链接、不修改 CSP `media-src 'self'` 策略、不需要备案新子域名。

### 生产实施步骤（须先获得针对 `8.138.148.179` 的 Nginx 与目录授权）

1. 在服务器同步一次校验过的只读文件至 `/data/xyy/shared-media/`，核对全部文件 SHA-256 与属主权限（只读 644 / 目录 755）。
2. 在备份当前生产 Nginx 配置后，为 `/senlinqikan/pdf/`、`/videos/`、`/introduce-desktop.mp4`、`/introduce-540p.mp4` 增加精确静态 `alias` / `root` 路由，保留 `Accept-Ranges: bytes`（保障视频 Range 播放）、`X-Robots-Tag: noindex, follow`（PDF）及原有安全响应头。
3. 平滑重载 Nginx 后，对 14 份 PDF 与全部在用 MP4 执行公网 HTTP 200 / 206 及字节哈希验收。
4. 验收通过后，再在本地更新 `scripts/native-release/package-full-release.py` 增加可选外置排除清单（如 `XYY_EXTERNAL_MEDIA=1`），并在新发布切换后核对旧 Release 回退仍能通过共享目录正常读取媒体。

## 二、备选路线：对象存储（阿里云 OSS / 腾讯云 COS / Cloudflare R2）

若后续国内多地区或海外访问对视频并发带宽压力明显上升，可将上述 208.5 MB 迁至独立媒体子域（例如 `media.56xyy.com`）：

1. 绑定 HTTPS 证书与防盗链策略，配置与站点一致的 `Cache-Control` 与 PDF `X-Robots-Tag: noindex, follow`。
2. 在 `server/request-policy.mjs` 的 CSP `media-src` 中显式放行该精确媒体域名（不得使用通配符）。
3. 通过集中媒体基础地址配置替换视频与 PDF 链接，并保留本地开发与 CI 离线回退。

## 三、实施前门禁

- 任一路线实施前均须先完成只读预检、配置备份与本地夹具回归测试。
- 本文件当前仅作本地预案，未改动线上 Nginx 配置、未删除任何在用 PDF 或视频。
