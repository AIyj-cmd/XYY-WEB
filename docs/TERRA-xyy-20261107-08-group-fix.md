# XYY-20261107-08 group fix

- 修正四个首页文案 alias group 的 Directus 12.5 `meta.special` 为 `alias/no-data/group`；此前仅 `group` 会让 `GET /fields/:collection` 的 all-list 过滤掉该 alias，尽管 readOne 已存在。
- 未重跑迁移、seed、权限或任何 CMS 操作。恢复材料仅准备 PATCH 四个既有 group 的 `meta.special`，默认 dry-run，待 Luna/Nova/Sol 审核。
