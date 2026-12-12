# Google Pro Personal 候选版实施与验证报告

## 1. 状态与基线
原始研究基线 05b1f57d30c6358c9de231532f7a36a40c6b242c；详细设计基线 96a7896f352e981734b83926eea202b1dbbbab8a。候选分支 personal-refactor；初始代码提交 80c6931c8f4fb756a048046f35ff99761f34c0f6，本报告随复核修复提交。main 保持设计基线、仍含旧运行代码；不是安全新版本。候选版不自动修改优惠资格、交易请求或自动领取优惠；原始代码仅保留在 Git 历史中，不加载或验证其绕过行为。未修改用户设备文件。

## 2. 交付与裁剪
移除 16 个旧运行文件（10 个 batch 文件、3 个旧 JS 内容/注入脚本、3 个旧图标），历史对象保留。重写 manifest、popup HTML/JS、README、ignore；新增 popup CSS、6 个内部模块（result/date/storage/services/i18n/controller）、中英词典、双语说明、SECURITY、归档登记、3 个测试文件、验收规程。实际运行目录 12 个文件，不依赖 Python/npm 运行库、HTTP 后端、第三方代理、IP 查询、后台进程或远程脚本。仅 storage 权限，唯一键 gpp.settings.v1 仅含 schemaVersion、language、renewalDate。用户主动打开固定 Google 官方入口。

## 3. 任务状态
| 任务 | 状态 | 证据/限制 |
|---|---|---|
| M1-01 | 完成 | 固定原始基线、当前 main 和候选分支 |
| M1-02 | 完成 | C 文件清单、运行白名单 |
| M1-03 | 完成 | 16 个文件移出候选运行树，历史保留 |
| M2-01 | 完成实现 | manifest 与 CSP 静态通过，实际加载待测 |
| M2-02 | 完成 | 日期边界、两个时区测试通过 |
| M2-03 | 完成实现 | fake storage、schema、异常恢复通过 |
| M2-04 | 完成实现 | 固定入口与未知 ID 测试通过，官方实际导航待测 |
| M2-05 | 完成静态门禁 | 运行树、权限、CSP、URL、危险 API 检查通过 |
| M3-01 | 完成 | 词典键及插值检查通过 |
| M3-02 | 完成实现 | HTML/CSS，实际视觉、缩放、可访问性待测 |
| M3-03 | 完成实现 | 状态机、真实 popup 模块 mock DOM 通过 |
| M3-04 | 完成 | README/README.en/SECURITY/安装规程 |
| M4-01 | 完成 | Node 22.16.0，两时区，各 26/26 |
| M4-02 | BLOCKED | 当前浏览器管理策略禁止扩展管理及加载 |
| M4-03 | BLOCKED | 无可用扩展页面，无法进行真实动态网络监测 |
| M4-04 | PARTIAL | 生产者静态自查及修复复测完成；独立审查和真实浏览器回归未完成 |
| M4-05 | PARTIAL | 候选提交、远端树核验；本地验收和正式合并未完成 |

## 4. 实际测试证据
环境：隔离 Linux 容器，Node v22.16.0。初始提交 12 个运行文件与 2 个测试文件逐一计算 git hash-object，全部与远端 blob SHA 一致；初版 21 项测试各两时区全部通过。复核修复版修改 3 个运行文件、新增 popup.test.mjs；这 4 个文件的本地 Git blob SHA 分别为：
- extension/modules/controller.mjs d9cd00bc3018df8f0b307620114ab4366785d2cb
- extension/popup.js e0aeb20fa013d5dc2ff2b6c2bc6fa0d404cc761a
- extension/popup.html 33e695fdc8337dbd99370697c081c3bb97725d42
- tests/popup.test.mjs 4abe73fc5493ad91fc9b1651a274d09344e6d7d6

命令：TZ=America/New_York node --test tests/*.test.mjs；TZ=Asia/Singapore node --test tests/*.test.mjs。复核修复版每轮 26 tests, 26 pass, 0 fail, 0 skipped，合计 52 次通过。17 个核心逻辑测试、4 个结构/安全测试、5 个实际 popup 模块的 mock DOM 测试。初次 JS 沙箱测试替身 structuredClone 不可用，换成 JSON 复制并重测；不是确认的运行代码故障。
| I 中测试 | 结论 |
|---|---|
| T01,T02,T03,T04,T05,T06,T28,T32 | 源码、目录、权限、CSP 文本、存储数据流及历史隔离静态检查通过；非运行时证明 |
| T07 | 固定 URL、未知 ID、noopener/noreferrer mock 检查通过，真实官方导航待测 |
| T08–T20 | 核心逻辑及 fake storage / mock DOM 测试通过 |
| T21 | 真实浏览器断网使用 BLOCKED |
| T22 | 模拟重新打开持久化通过，真实 Chrome 重启待测 |
| T23 | 官方页面实机导航 BLOCKED |
| T24,T25 | mock DOM 事件与焦点通过，真实渲染、原生日期、键盘和缩放待测 |
| T26,T27,T29,T31 | 多平台安装、动态网络、设备代理环境、升级卸载 BLOCKED |
| T30 | 候选交付静态材料通过，正式发布门禁未通过 |
| T33–T36 | 新增 5 组 mock DOM 测试全部通过 |

## 5. 自查问题与修复
| 问题 | 修复 | 证据 |
|---|---|---|
| 半输入日期 value 为空仍残留原生坏输入 | 清除、恢复时显式重置 badInput 对应控件 | popup mock 回归 |
| 清除失败后显示语言意外回退 | 保留会话最后已知语言，不新增持久化字段 | 清除失败测试 |
| 异步确认清除后焦点未恢复 | 待操作结束后聚焦原清除入口 | 清除/取消/失败测试 |
| 状态区重复翻译及 aria-live 文本更新 | 静态翻译与状态提示分离，仅在文本变化时写入 | popup 静态及事件测试 |
| 保存失败后修改为无效日期，旧错误遮盖输入提示 | 优先显示无效输入，禁止保存；放弃后重新读取 | 错误恢复测试 |
| 初版设计未明确薄 Result/Controller 模块 | 同步架构、文件白名单及内部接口说明 | B/C/D/F/I 文档 |

## 6. 真实浏览器阻塞
尝试 Chromium 144.0.7559.96（隔离 Linux 容器）：首次通过 Playwright/Xvfb 启动超时；改用临时 profile 和本地 CDP 后浏览器启动成功，扩展页面导航 ERR_BLOCKED_BY_CLIENT，chrome://extensions 返回 ERR_BLOCKED_BY_ADMINISTRATOR。未绕过管理策略。没有成功加载扩展 UI，未完成 CSP 实际执行验证、真实存储、官方链接导航、实际网络抓包、平台安装或卸载。不使用真实账号/支付数据。剩余可复现验收见 BROWSER-ACCEPTANCE.md。

## 7. 结论
可执行的安全外围实现和现有 Node 测试已完成；候选版本仍不能宣称已达到完整运行验收。生产者自查不等于独立安全审查。未取得项目协作提示词全文、无独立评审角色、未收到用户本地验收回执。main 未合并；仅可将 personal-refactor 视作待验收候选，不能把旧 main 当作本次安全产物。

## 8. 后续复核与任务状态同步（最新）
修复提交 7ea7fd46ecfbf03d15f9b9ea5ab2589bece5ad90：非法语言参数返回 E_I18N；清除后仍存在损坏键返回 E_CLEAR。新增两项回归。实际 Node v22.16.0 执行 America/New_York 与 Asia/Singapore 各 28/28，合计 56 次通过；三个变更代码/测试文件的 Git blob SHA 与提交树逐一一致。此前 26 项为历史结果。当前任务状态以 [独立任务矩阵](../doc/X-任务跟踪矩阵.md) 为准：8 Tst、5 Dev、4 Sus。真实浏览器管理策略阻塞仍未解除，本轮未重新执行真实浏览器加载或抓包；独立审查及本地验收未取得回执。原优惠功能兼容性仍未达到用户红线，不宣称完整完成、不合并 main。未取得项目协作提示词全文，未完成自定义 Skill 全部依赖加载；任务按已读取的 task-file 七段约定及 J 计划补建，未使用 AiDevor 双写。

## 9. 主分支交付授权（当前状态优先于前述历史记录）
用户明确要求将全部已完成内容提交至 main。按此授权，将 personal-refactor 的候选代码、任务档案、设计、测试及报告完整同步至 main，保留原有 Git 历史，不强推。主分支交付不等于正式发布，不改变 8 Tst、5 Dev、4 Sus 的验收状态。真实浏览器、动态网络、跨平台及独立审查尚未通过；原优惠模块未接入执行链，不能宣称原功能兼容。此次为文档与分支交付，不新增运行代码，不产生新的测试证据。前述未合并说明均为历史状态。
