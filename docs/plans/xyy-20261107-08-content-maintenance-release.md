# XYY-20261107-08 — 内容维护功能 Git 同步与发布准备

## 范围、授权与基线

- 风险：HIGH。用户要求先推送 GitHub，再同步本地 Git 状态，最后部署服务器。
- 准确 Git 目标：既有 `origin` 的 `AIyj-cmd/XYY-WEB/main`；Web 部署目标：唯一活动正式服务器 `8.138.148.179` 的 `/data/xyy` 原生 systemd release。
- 初始 HEAD：`57e117f4e857b9d96d09f798c6de9294ad982bd3`。工作区已有 Task07 本地验收的源码、测试及记录；以其最终 50 份实现源清单及实际 diff 区分归属，不覆盖并行修改。
- 本轮授权：提交并普通推送 Task07 候选及配套记录；fresh fetch 核对 Git；准备并在全部前置条件满足后发布现有 Web、必要重启与只读验收，保留旧版本。
- 发布授权不自动覆盖真实 CMS 字段/内容迁移、扩展安装启用、权限、数据库、DNS/TLS/Nginx/生产环境变量或其他服务变更。不得在缺少必需 CMS 字段时直接上线会失败的网站，也不得以放宽失败/回退契约绕过前置条件。
- 先完成可独立推进的 Git/测试/材料工作；若实际部署必须先做尚未授权的 CMS 动作，完成准确计划和证据后向用户请求该独立授权。

## 所有权和顺序

- Sol：本合同、DEV_STATE、docs/SOL.md、必要普通收尾说明与 `output/release/xyy-20261107-08/sol/`；唯一 Git 提交推送、远程只读预检和最终授权核对/部署执行者。私有 transport 不打印、不入 Git 或制品。
- Terra：本任务 `release-tools/`、`terra/` 与独立任务日志；仅准备任务绑定的本地发布工具、准确 CMS 前置计划及必要离线验证，不运行外部动作。原 Task07 业务保持，真实故障最小修复另行派发。
- Luna：本任务 `luna/` 与独立任务日志；当前完整 verify/format、扩展 gate、精确 SHA CI/release gate、制品独验及后续明确派发的生产只读验证；只改被派发测试，不改实现。
- Nova：本任务 `nova/` 与独立任务日志；部署前置条件诊断、Git 候选及准确发布材料/结果审查，不改实现。
- 不再委派，保留其他人的改动。独立准备可并行；实施工具 → Luna 独验 → Nova 批准 → Sol 执行的依赖顺序保持。

## Acceptance Criteria

1. 当前 Task07 实现与已批准清单匹配；本次提交前 `npm run verify` 与格式通过，扩展独立验证保持。只提交明确文件，无 Secret、真实 env、node_modules、生成包或证据入 Git。
2. `main` 普通推送成功；随后 fresh fetch，本地 HEAD 与 origin/main 一致、ahead/behind 为 0/0，实际工作区状态明确记录。
3. 准确应用提交的 `npm run verify:release`（本地或准确 SHA CI）与 CI 整体通过；生产制品来自干净准确源码，构建不访问真实 CMS。制品、调用者、当前 release 绑定经独验与 Review 后才执行发布。
4. 在执行 Web 切换前，确认首页 CMS 文案读取前置条件。若缺字段、权限或契约不满足，明确阻断该切换并提供准确最小计划；不得宣称功能已上线。
5. 如前置条件和授权全部齐备：正确版本/健康、中英文首页/新闻/联系代表页正常；旧 release 保留，生产 CMS 文件、环境和无关服务保持。无真实表单提交/新闻发布/数据库操作。
6. 清楚区分已推送、Git 已同步、已准备制品、实际已部署与功能已启用；扩展构建链 3 项 low、已有 CI skips/warnings 和真实 CMS 验证限制均保留。

## 输入和证据

Task07 合同与 Luna/Nova 最终记录、最终实现清单；Task05 已审核的原生 release 工具仅作为待重新绑定模板。预计当前为 `20261107T074126Z-9701ffa`，必须实际只读回读后确认，不能照搬历史绑定。证据放 `output/release/xyy-20261107-08/`，记录命令/退出码、Git 同步、准确 CI、前置诊断、制品与审查，以及授权覆盖时的部署回执和后验。

## 已完成事实

- `GIT_SYNCED_WEB_BLOCKED`：88 文件提交 `a2162c5799dc13b497d653cf35b4303b7848a736` 已普通推送至 GitHub main；fresh fetch 后 HEAD/origin/main 相同、ahead/behind 0/0、工作区当时干净。准确树 `3b26d32e5236e897bb28d6e21a1f58e5c3ac14fb` 经 Nova `APPROVED_GIT_ONLY`，未扩大为发布批准。
- Luna 提交前完整 verify、format 与扩展 verify 均 exit 0，主站 1343 测试、扩展 39 测试与构建通过。11 个发布工具冻结文件独验通过，caller-binding 21/21，离线测试没有远程动作。
- 准确干净应用提交已构建生产包 `20261107T120221Z-a2162c5`，构建与打包 exit 0，11 次网络 guard 加载、0 次连接尝试。准确 [CI42370656316](https://github.com/AIyj-cmd/XYY-WEB/actions/runs/42370656316) 正在执行，尚无完整 release gate 通过结论。
- 生产只读证据：既有 Web token 的首页 id/status 投影 HTTP 200，新增 18 字段投影 HTTP 403/FORBIDDEN，尚不能区分 schema 与字段权限原因；Word 扩展目录为空。新首页严格读取会在该条件下失败，保持原线上版本 `20261107T074126Z-9701ffa`，未执行部署或真实 CMS 写入。
- 单独 CMS 授权前置计划见 `output/release/xyy-20261107-08/terra/cms-activation-prerequisite-plan.md`；需要明确批准准确目标上的字段/首次内容、扩展安装启用与服务重启等动作。Git 同步与发布材料就绪不代表功能已上线。
