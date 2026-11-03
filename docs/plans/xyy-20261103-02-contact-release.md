# XYY-20261103-02 — 联系表单工作 GitHub 推送与正式发布

风险HIGH。用户本轮明确授权将本地main的fe8cbd7b9ae284bfdb48dd572f31b7be45312bdb推送AIyj-cmd/XYY-WEB GitHub/main，然后部署唯一现有正式环境8.138.148.179；沿用既有native发布流程。前任务已提交和独测的代码为输入，不顺手改业务。基线main clean、origin tracking494864e，实际远端状态发布前核对。

## Scope / ownership

- Sol：合同、DEV_STATE/docs/SOL/本任务Sol日志、环境与容量、GitHub push/CI、生产只读预检、最终经审核发布操作及验收。证据/tmp/xyy-release02-evidence，最终归档output/release/xyy-20261103-02。
- Terra：仅本任务release工具/evidence和docs/task-logs/xyy-20261103-02-terra.md；复用前Task07流程、重绑本次目标/版本/旧release/精确SHA。不得实际远程写入或Git push。发现需要应用/依赖改动先回Sol。
- Luna：独立核验本轮精确应用的完整npm run verify:release（当前选择GitHub CI运行环境）、所需发布工具本地测试，及授权后的生产GET-only验收；仅自己evidence/必要测试/本任务Luna日志。构建独占/tmp/xyy-seo07的dist，Node22、loopback dummy CMS、预导航拦截、禁遥测，硬链接依赖只读不安装。完整原生容量监测，不降门槛。生产不发送真实表单；限流行为在fixture验证。
- Nova：只读审阅当前精确应用提交/前任务通过证据以决定可push；随后基于本轮Luna发布测试、CI、工具及制品做发布审阅；上线后最终验收Review。仅自己的evidence和本任务Nova日志，不改实现。
- 子代理不再委派，均非唯一工作者，不回退其他修改。新工具实施→独测→Review顺序；应用源未改则无需重复实施。不存在依赖的本地发布检查、工具准备与已提交代码Git审阅可并行。

## 排除项

不做真实CMS写入、数据库查询/写入/迁移、Schema、DNS/TLS/Nginx/PM2/环境变量/权限变更；不发送真实咨询或统计探针；不接触禁用历史环境。常规发布仅切换应用release并重启网站服务，旧release保留可回退，相关CMS服务和数据不变。secret/env/备份/制品不进入Git。

## AC

1. 精确应用SHA普通push到GitHub/main成功，本地跟踪状态同步，精确应用CI通过；新并行变化不丢弃。
2. 本轮完整npm run verify:release父exit0，独测/工具Review通过，未弱化容量/维护/安全门槛；代码若有变动重新走适用闸门。
3. 来自clean精确应用SHA的生产制品有SHA及文件清单；部署前新鲜预检确认8.138.148.179/current旧版本与配置/静态CMS清单，实际guard/upload/stage/check/apply及后验均有返回证据。
4. 新release/version/health与中英文联系页和既有SEO响应公开读取通过，桌面/手机在预装GET-only网络guard下检查页面。真实表单写入不用于验收。部署仅网站更新，CMS/通知/Nginx及相关静态数据/配置身份保持。
5. Sol验收后状态/角色/合同记录实际结果，文档收尾提交推送并同步本地Git；不将文档提交称为再次部署。失败保留，不能从历史PASS推断本轮PASS。

## 验证环境决定（本地容量阻塞后）

首次本地verify:release在完整verify通过（1292单测）及126项浏览器通过后触发原生3GiB容量floor，父exit1；formal/finalbuild尚未执行，本地结论保持BLOCKED。Sol依据实际可用环境选择精确应用fe8cbd7的GitHub CI41565918002完成本轮全发布门禁，由Luna独立核对完整run/steps/日志/计数及跳过原因，Nova审其等价性。该CI使用Node22、原生capacity监测、loopback dummy CMS、同一npm run verify:release（无grep或步骤省略）、Chromium与mobile、formal及最终build；不引用其他SHA或历史测试。CI仍运行时不得宣称通过；生产制品另在clean精确应用副本进行production构建/绑定并经Review。

## R3 精确 CI 失败与最小测试修复

CI41565918002实际结果554通过/18既有跳过/2失败，两端均/en/smart-shipping的即时H1 innerText为空，后续formal/finalbuild/Lighthouse未运行，不能发布。只读诊断结合当前源码与同轮稳定后布局测试，支持既有入场动画的临时visibility:hidden与测试立即读取冲突；未将未读取的trace样式冒称已观察。

Sol限定Terra R3只改候选tests/e2e/seo-release.spec.ts：在原H1 innerText之前增加同locator的toBeVisible等待一行，保留原非空、正文>80、全部SEO、overflow和网络guard断言，不关动画、不加固定sleep/重试、不改应用。新独立Luna角色负责整SEO spec双端与完整npm run verify，所有权仅luna-r3证据和主目录对应日志；通过后Nova审阅单行再由Sol提交/推送新精确CI完成全部发布门禁。

原fe8候选包全部字节以SHA核对迁至ignored容量归档，原路径symlink保留并记录candidateDeployable:false；从未上传/部署，不能复用其identity发新版本。最终制品、绑定与Review必须对应修复后精确Git SHA。

## R4 实际发布与验收证据

最终应用53494570f6da6a6af9b104163e373c29dc8022ea；精确CI41570200013完整成功，Luna独立核对1292unit、556E2E/18既有scope跳过、formal6、finalbuild、capacity与两端Lighthouse。非阻断Lighthousewarning保留。本地容量失败、旧CI的两个H1失败和旧包不可部署保持历史事实。

Nova批准精确生产执行后，Sol以冻结包/14调用材料在8.138.148.179唯一执行上传、stage、check、apply及后验，release20261103T031037Z-5349457已运行，旧6f保留。CMS615文件/包、web.env、相关服务保持。Luna四场景只读浏览器PASS，无非读取/WS/pageerror；Sol公开8GET的首次405预期错误按POST-only源码纠正为已观察404/no-store，保留原失败且未重复网络请求。Nova最终APPROVED_PRODUCTION_ACCEPTANCE，Sol验收DEPLOYED_ACCEPTED、无需回退。收尾仅提交/推送八份文档并同步本地；不再重新部署文档提交。
