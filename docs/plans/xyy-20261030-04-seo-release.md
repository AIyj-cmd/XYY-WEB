# XYY-20261030-04 — SEO 整改 GitHub 同步与正式发布

## 授权与基线

- 风险 HIGH。用户明确要求“推送到github再同步一下本地git信息，再部署到服务器上”。准确目标为 `AIyj-cmd/XYY-WEB` 的 `main`、主工作区 `/home/yj/data/website`，及 `56xyy.com / 8.138.148.179` 现有 `/data/xyy` 网站环境。
- Git 基线 `76d23e2ed8bee9556abb43b1171e67377de2a631`；发布内容为 Task03 已由 Luna/Nova/Sol 验收的 SEO 整改。继续使用隔离候选 `/tmp/xyy-seo-03`，没有真实 .env。主目录既有9个联系表单/测试文件及Terra旧日志差异保留，不纳入发布。
- 本合同授权范围来自用户本次明确指令；不含新闻CMS改稿实际写入、Bing站点添加/验证/IndexNow、数据库、权限、DNS/TLS/Nginx/服务配置或环境变量变更。仅发布网站、候选独立安装依赖、候选链接到既有web.env及重启xyy-web；保留旧版本与可核验回退。

## Scope 与所有权

- Sol：本合同、DEV_STATE.md、docs/SOL.md、本地基线与Git提交/推送/同步、准确生产只读预检与通过门禁后的发布执行。按明确文件清单提交，不能混入既有联系表单改动；角色日志只提交本任务与Task03可归属内容。
- Terra：只在 ignored `output/release/xyy-20261030-04/release-tools/` 准备复用Task01已审核发布工具及最小必要任务绑定；可写 `docs/task-logs/xyy-20261030-04-terra.md`。不修改业务代码，不执行远程操作；发现真实实现缺陷先返回Sol限定返工范围。
- Luna：冻结候选完整 npm run verify:release（其中包括提交前verify）、format及必要独立验证；工具隔离验证；生产部署后只读桌面/移动端验证。仅拥有必要测试与 `docs/task-logs/xyy-20261030-04-luna.md` 以及独立证据，不改实现/发布工具。
- Nova：提交前候选/证据审核、精确部署制品与caller/回退review、部署后验收review；只写 `docs/task-logs/xyy-20261030-04-nova.md` 和独立报告，不改实现。
- 每个角色只能写被分配文件；所有人保留其他人的改动，不得再委派。产品验证和发布工具准备可在独立路径同时进行；实现返工、复测、Review按依赖顺序执行。

## Acceptance Criteria

1. 本轮完整 npm run verify:release 父exit0，内含完整verify；全部格式检查通过，不降低检查规则。最终候选与Task03验收源码无未解释漂移；若发生失败，保留失败并按同Task最小返工、独立复测。
2. 提交阶段：当前冻结代码的完整 npm run verify、所有已知失败的定向复测及桌面/手机验证通过，Luna PASS_PRECOMMIT、Nova APPROVED_GIT_ONLY 后，提交仅归属本次的差异并普通推送GitHub/main；fetch后本地main与origin/main一致、ahead/behind 0/0，既有9文件和旧Terra差异保持。GitHub精确应用CI与本地完整verify:release可以同时运行，但两者全部成功且Nova完成准确制品/caller审核以前，不上传或部署正式服务器。
3. 发布前核对实际主机、current、版本、Node/npm、服务用户、磁盘、web.env hash/属性、CMS静态文件及其他服务状态。精确应用提交、production manifest、制品inventory/hash和caller绑定，禁止覆盖旧/current目录；新候选独立依赖安装与canary健康通过后方可切换。
4. 发布仅影响网站。新current与公网/version匹配；首页/核心SEO页面/中英文揽收合同口径/缺失新闻404/noindex/白皮书Article与相关链接正确；生产CMS空内容和权限契约保持。配置、CMS、其他服务保持，旧版本仍可回退。
5. Luna生产只读Chromium1440/390及Nova最终review通过后Sol验收，记录准确提交、release、CI、测试结果与真实限制。不能把Bing接入、CMS摘要写入或搜索收录效果写成已完成。

## R1 发布验证返工边界

- 完整验证发现中文首页标题移除了既有英文品牌名，触发 brand-identity 的可观察品牌契约。Sol 指定 Terra 仅修改 `src/pages/index.astro` 的 title，保留新的服务主题并补回 `XINYIYUAN`；不放宽测试，不更改 H1/描述/布局或其他实现。
- Luna 保存首次失败与提前终止的证据，实施完成后先定向品牌验证，再完整重跑 verify:release。其工具独测可写 self-test 固定目录 `output/release/xyy-20261030-04/terra/release-tools-selftest/`，不改工具实现。

## R2 发布工具返工边界

- Nova工具Review发现生成器stage命名和自测期望仍保留Task01前缀。Terra仅修 `release-tools/generate-full-callers.py` 与 `self-test.py` 的两处任务前缀，并更新等价性/SHA记录；不改产品或发布安全行为。
- Luna独立重跑本地工具自测及等价性检查，Nova复审后再处理真实制品/caller。此前自测通过仅代表旧期望，不能关闭该命名缺陷。

## R3 完整发布测试发现的最小修复边界

- 测试当前使用4493端口，但内容可见性helper和新闻图片fixture部分输入仍指向4399。下一轮统一使用CI默认4399，先定向复测；不为该环境差异先改产品或fixture，不把连接拒绝当页面断言结果。
- Terra可修 `src/components/service/redesign/south-public-copy.ts`：仅让明确已审核的旧SLA和当前SLA文本都精确映射到同一公开文案；保留未知/近似内容边界。可新增/补充对应South单测，验证两种输入、FAQ/描述及未知近似边界。现有South E2E禁词和可见FAQ与schema一致性要求不放宽。
- Terra可修 `tests/e2e/home-product.spec.ts` 中旧首页H1的精确期待，改为Task03已批准的新H1；品牌与CTA要求保留。
- 产品页390px内部序列出现441px滚动宽度。仅在独立DOM测量定位真实最宽后代后，可在 `src/styles/product/video-assurance.css` 或 `src/styles/product/video-sequence-responsive.css` 做必要的文字换行/尺寸约束；不以隐藏溢出或修改测试阈值掩盖。若需改其他文件，先返回Sol限定范围。现有language-suggestion-layout回归断言保持。
- 实施须等待当前全量测试退出并保存完整失败证据。修复后Luna先以一致4399 origin定向验证全部已知失败，再重新运行完整verify:release；产品冻结前不声称发布门禁通过。

## R4 提交前视觉 Review 返工边界

- Nova在1440px产品保障区发现新时效值与相邻“合同约定”文字交叠约160.53px；R3仅修移动nowrap，现有整页宽度检查未覆盖所属卡片边界。提交审核REJECTED，当前完整release运行停止并保留未完成证据。
- Terra只在 `src/styles/product/video-assurance.css` 让完整指标在桌面/390/360宽度均可自然换行且不重叠、不隐藏内容；可以调整该产品区域的响应式文字尺寸以保持短语可读，不改公开文案或其他页面。
- Terra可新增 `tests/e2e/product-assurance-layout.spec.ts`，逐项检查真实文本Range在所属article边界内、相邻指标不相交、全部四项完整可见，并保留1440/390/360截图。不能仅用页面scrollWidth或“元素可见”替代文字几何验证，不修改旧阈值。
- Luna独立复测新的卡片几何及受影响产品布局，再执行当前代码完整verify和format；Nova复审通过才能Git提交。完整verify:release和精确GitHub CI均成功以后才可发布，原失败和两次中止记录保留。

## 发布后只读验收材料

- Terra可在ignored `release-tools/` 新增 `public-seo-readonly-check.mjs` 及其本地fixture自测，仅显式manifest/output/dist输入、固定正式域名GET、有限超时和拒绝redirect；不请求真实站点或执行外部写入。核验精确版本/健康、核心SEO、合同限定、未知新闻404/noindex、自指canonical、白皮书Article/内链与robots/sitemap。动态CMS正文和未写入新闻草稿不作为静态精确值。
- Luna独立工具测试、Nova审阅准确脚本/绑定后，Sol在已批准部署后执行；任何失败保留证据并非零退出。该材料不扩大生产写入范围或Bing权限，产品冻结保持。

## 输入与证据

- Task03合同、源码冻结与验收：`output/seo/xyy-20261030-03/`。
- 上次已审核原生发布工具及证据：`output/release/xyy-20261030-01/`。旧deploy脚本不是当前执行依据；现有graphify图谱未覆盖最新发布流程，只作导航。
- 当前任务证据：`output/release/xyy-20261030-04/{sol,terra,luna,nova}/`。测试仅loopback/dummy，无真实.env；不绕过容量或审计保护。

## 状态

- DEPLOYED_ACCEPTED：应用 `c931a9f11ef8832e2130ad45c49cdd3cdc1b01f7` 已普通推送main、fetch同步0/0并部署为 `20261030T103840Z-c931a9f`。本地完整release exit0、精确GitHub CI41035305747 success、Luna PASS_RELEASE/PASS_CALLERS/PASS_PRODUCTION_READONLY、Nova APPROVED_PRODUCTION_ACCEPTANCE，Sol已验收。
- 真实upload/stage/check/apply、1069文件后验与公开34GET通过，旧版本保留；CMS/config/非网站服务保持，主目录原10脏文件内容保持。收尾仅5份状态/角色文档提交，线上应用SHA不因纯文档更新改变。
- 生产桌面原始Range竖向5px判据失败保留。经[CSSOM View规范](https://www.w3.org/TR/cssom-view/#dom-range-getclientrects)、CDP实际字体及匹配Canvas实测确认，Range包含字体ascent/descent留白，不能等同实际字形绘制边界；补充实际字形/元素框/祖先裁切/跨卡交叠30项全部通过。没有扩大5px、改实现或覆盖原FAIL。源码E2E该竖向代理指标的字体敏感性记录为非阻断测试限制。
- 固定Luna会话在caller阶段未返回结果，后续独立Luna职责由实际默认继承配置代理完成；保持与实施者/Review者独立，不宣称固定模型切换。独立实例只执行本合同内测试。
- Bing验证与11篇CMS摘要仍未实际写入，搜索索引/排名未验收。完整证据在 `output/release/xyy-20261030-04/`。
