# XYY-20261104-03 行业动态正文内链

- 用户授权：直接连接有本地记录的正式服务器，为此前指定文章补充正文内链。
- 风险 HIGH：正式 CMS 的单条 news.content 精确更新；不部署应用，不修改表格样式或其他既有任务文件。
- 目标：8.138.148.179 / l4 / loopback Directus；slug apparel-cloud-warehouse-strengths。
- Scope：仅将六处现有正文文字包裹为站内服务链接：鞋服云仓、华南仓网、华东仓网、退货质检、后整修复、物流数字化。链接目标须先确认200且主题吻合。
- 不修改文字、标题、摘要、图片、表格、发布时间、分类、其他文章；允许CMS更新时间等审计字段自然变化。不修改服务器权限、账户、数据库、配置，不重启服务。
- AC：保留原内容完整备份；候选去除新增a标签后与原content逐字相同；仅六新增站内链接；写入前再次核对单条ID/slug/原内容哈希与所有保护字段；唯一一次PATCH仅content；随后CMS回读保护字段和线上HTML六内链通过；18表格单元格和图片序列保持。
- Terra所有权：output/news-links/xyy-20261104-03/terra下本地候选生成与固定目标更新工具，不接触生产。
- Luna所有权：同目录luna下独立本地验证、最终线上GET-only验证，不执行生产写入。
- Nova：只读工具、候选和本地验证审阅；Sol在测试/审阅通过后执行生产更新。
- 本任务无需应用verify:release：不提交或部署应用。验证针对精确内容改动与CMS写入工具。

## 执行结果

- 已获用户对正式服务器文章内链更新授权；连接记录中的当前账号为yanjiang，正式主机回读l4。凭据仅经本地历史记录解析、内存和SSH密码FD使用，无明文回显或写入仓库。
- 真实CMS snapshot完整保存ID21的16字段；最终R2 binding SHA a50b038d30c48610ee0c31105380259d0082bfd80239246ca079f5be3c3d9d6e。候选仅增加六个带underline的a标签，去标签后逐字一致。
- Luna本地12项测试通过，Nova对冻结工具/候选APPROVED_FOR_PRODUCTION_EXECUTION；远端R2 dryrun GET_ONLY_CONFIRMED。Sol唯一apply父exit0，APPLIED_AND_REREAD，只有content与系统date_updated变化。
- 根公开GET HTTP200，正文已显示六处正确href/锚文本/underline。现有渲染器统一为a添加nofollow，本轮未改此应用逻辑；新增内链可导航，但不将其宣称为已修正follow策略。
- 备份：本地output/news-links/xyy-20261104-03/snapshot.json，服务器/tmp/xyy-news-links03-snapshot.json。未部署应用或混入Task02表格样式，未改权限/数据库/配置或其他文章。
