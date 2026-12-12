# Google Pro Personal — 个人版改造方案

状态：设计方案，未实施；需在实施前核对范围。
基线：05b1f57d30c6358c9de231532f7a36a40c6b242c（main，原始 21 个文件）
目标：个人使用、本地运行、中英文、最小依赖、无应用第三方网络服务、隐私最小化。
边界：原始优惠源码仅按基线 commit 静态归档，保持字节不变；不接入新程序执行链，不验证或优化优惠资格绕过。新运行版本仅提供 Google 官方允许的订阅流程、账号和订单管理、手动续订记录。不是自动领取非适用优惠的替代品。

## 1. 架构
采用 Chrome Manifest V3 扩展，原生 HTML/CSS/JS，零新增第三方运行库；不运行 Python 后端、HTTP 服务、任务队列、代理或浏览器控制服务。用户主动打开固定 Google 官方页面，自行完成认证和支付。扩展不访问登录页面 DOM、Cookie 或支付表单。Windows/macOS/Linux 上安装支持 MV3 的 Chrome；实际兼容性以本机测试为准。

模块：
- UI：单一弹窗，官方服务入口、手动续订记录、语言、清除设置。
- Storage：chrome.storage.local，仅保存语言及手动续订日期；输入白名单及日期校验，错误提示，禁止 sync。
- Security：最小权限；固定官方 HTTPS 链接；CSP 限制连接、脚本和对象；不接受任意 URL；用 textContent 等安全 DOM API。
- Locales：中英两套完整文案，默认浏览器语言，本地持久化选择。
- Research：ORIGINAL-SOURCE.md 记录原始 commit、静态源码范围及风险，不复制或执行原有注入代码。
- Tests：本地无网络测试，Node.js 内置 node:test（仅开发测试依赖 Node，不需要 npm install）。

## 2. 文件处理清单
| 路径 | 处理 |
|---|---|
| batch/app.py | 移出运行树，历史 commit 保留 |
| batch/automation_engine.py | 移出运行树，历史 commit 保留 |
| batch/requirements.txt | 删除 |
| batch/templates/index.html | 删除 |
| batch/tests/* | 删除，新增针对新架构的测试 |
| batch/*.bat | 删除 |
| batch/README.md | 删除 |
| extension/inject.js, content.js, play_guard.js | 从新运行树移除，原始 commit 静态保留，不修改原始 blob |
| extension/manifest.json | 重构，最小权限 |
| extension/popup.html, popup.js | 重构 |
| extension/popup.css, modules/*, locales/* | 新增或合理合并 |
| extension/icons/* | 审查，保留或替换 |
| .gitignore | 更新，防止意外提交敏感配置 |
| README.md, README.en.md, SECURITY.md | 统一双语安装、功能和安全说明 |
| research/ORIGINAL-SOURCE.md | 记录基线及隔离边界 |
| tests/* | 新增本地测试 |
| docs/REFACTOR-PLAN.md | 本方案 |

不得重写历史、删除用户本地文件、迁移旧明文凭据。删除的是目标分支运行树中的文件，原始历史仍保留。

## 3. 网络和依赖
移除 FloppyData、geo.g-w.info、本地 HTTP 代理、ipinfo.io、ipwho.is、自动 IP 检查、远程脚本、统计遥测及第三方 CDN。移除 FastAPI、Uvicorn、Pydantic、Playwright。新扩展不使用 fetch/XHR/WebSocket/sendBeacon 等主动外网连接；不声明 host_permissions、content_scripts、background、proxy、cookies、debugger。扩展页 CSP 限制 connect-src、script-src、object-src 等；不关闭浏览器安全机制。仅由用户主动打开固定的官方 HTTPS 服务入口；用户浏览器的系统代理、VPN、DNS、Chrome 同步和浏览器自身联网不受扩展全面控制，不宣称物理直连或绝对无泄露。

## 4. 数据安全
不采集邮箱、密码、TOTP 原始密钥/动态码、卡号/CVC、Cookie、截图，不保存敏感日志。浏览器官方页面负责认证和支付。只存储语言和手动续订日期；明确数据不是官方实时状态。存储失败时不假报成功；清除设置操作需明确确认，失败有提示。旧版本 config.json、profiles、screenshots、日志不读取、不自动迁移或删除，文档提醒用户自行安全处理。新 .gitignore 覆盖常见本地配置、缓存及凭据文件，不宣称能清除历史中的秘密。

## 5. 交互与本地安装
弹窗首屏：标题、语言切换、隐私说明、官方套餐及适用优惠、账号安全、会员管理、订阅管理、订单记录入口。第二部分：手动续订日期、剩余天数（按本地日历计算）、清除本地设置。官方价格、适用资格及订阅状态以官方页面为准，不自动确认支付；无后台提醒。中文/英文完整覆盖按钮、说明、错误、空状态；自适应浅色深色、键盘焦点、合理对比度、无外部字体。
部署：下载仓库，Chrome 扩展管理页启用开发者模式并加载 extension/，无 Python、npm、管理员权限、后台服务。卸载通过浏览器完成；升级先备份非敏感配置并检查扩展权限。关闭旧版扩展和批量程序由用户自行操作。

## 6. 实施批次与门禁
M1 基线与裁剪：确认 main SHA、原始文件清单，记录研究归档，不改写历史；从运行树移除批量、代理及注入相关代码。
M2 基础模块：最小 manifest、固定官方服务入口、CSP、原生本地存储及校验，新增安全测试。
M3 UI 与交付：双语切换、续订日期、清除设置、错误处理、样式、双语 README、安全说明。
M4 验收与提交：静态检查、单元测试、真实 Chrome 安装及功能测试、动态网络与存储检查；独立复核后由本地验收。未运行的测试明确标为未执行，不以源码检查替代动态验证。

## 7. 验收矩阵
| ID | 条件 | 验证 |
|---|---|---|
| A01 | 原始 commit 可访问，源码 blob 未改 | Git 对照 |
| A02 | 无 batch/ 或旧注入脚本进入可运行扩展 | Git 树、manifest 检查 |
| A03 | 无第三方代理、主动网络代码、远程资源 | 全量静态扫描及动态监控 |
| A04 | 零运行库依赖 | 文件树与依赖审查 |
| A05 | 无 Cookie、host、proxy、debugger 等权限 | manifest 检查 |
| A06 | 官方服务链接固定且 HTTPS，用户主动导航 | DOM 检查、手工浏览器验证 |
| A07 | 仅 local 存储语言和续订日期 | 存储单测、DevTools 检查 |
| A08 | 无账号密码、支付数据采集与日志 | 静态审查、虚假数据测试 |
| A09 | 中英文键一致、选择持久化、存储错误有提示 | 单测及浏览器验证 |
| A10 | 日期校验、跨时区/DST、过去/当天/未来状态 | 单测 |
| A11 | 本地清除设置可用且不影响官方账号 | 单测及手工验证 |
| A12 | Chrome 本地安装、卸载、升级说明完整 | 各目标平台实测 |
| A13 | 无未授权外部通信 | 隔离浏览器环境网络监控，区分 Chrome 自身流量 |
| A14 | 不接入或执行归档研究代码 | manifest、调用链、目录审查 |

本方案不承诺原项目优惠资格绕过的运行兼容性或效果。未运行真实浏览器、未进行动态抓包或独立审查前，不得宣称整体验收通过。
