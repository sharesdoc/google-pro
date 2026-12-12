# E 隐私保护及安全设计

## E1 数据流与信任边界
账号密码、TOTP、支付卡、Cookie、设备文件、环境变量、浏览器 profile 均不进入扩展。唯一允许输入为语言、手动续订日期、确认动作、官方链接点击。唯一持久化为 G 定义的对象；没有业务网络请求。浏览器官方网页处理认证及支付，扩展无反馈通道。Git→安装目录只允许 C 白名单。旧版→新版无自动数据流。Chrome、OS、VPN、DNS、其他扩展、本机恶意程序在控制边界外。静态审查不等于绝对安全。

## E2 威胁矩阵
| ID | 威胁 | 风险 | 控制 | 验证 |
|---|---|---|---|---|
| S01 | 第三方代理/中间人 | 高 | 无应用代理、保留 TLS 安全 | T04/T29 |
| S02 | 供应链恶意包 | 高 | 零第三方运行库 | T02 |
| S03 | 远程脚本与主动上传 | 高 | CSP、无联网 API | T06/T27 |
| S04 | 页面凭据读取 | 高 | 无 host/content/cookie 权限 | T05 |
| S05 | 存储污染/XSS | 中 | 白名单、textContent | T12/T20 |
| S06 | 钓鱼链接 | 高 | 固定官方 URL | T07 |
| S07 | 新标签控制旧窗口 | 中 | noopener noreferrer | T07 |
| S08 | 旧明文秘密残留 | 高 | 不迁移，安全说明 | T28 |
| S09 | 同步配置泄露 | 中 | storage.local | T08 |
| S10 | 截图/日志秘密 | 高 | 不采集、不记录 | T03/T20 |
| S11 | 未知版本被覆盖 | 中 | E_VERSION，只读恢复 | T14/T15 |
| S12 | 重复操作与并发 | 中 | 单实例串行、真实回执 | T17/T18 |
| S13 | 其他扩展/本机进程 | 高 | 数据最小化，独立 profile | T29 |
| S14 | OS/VPN 代理/TLS 拦截 | 高 | 不主动修改，部署核验 | T29 |
| S15 | 旧研究代码误加载 | 高 | 隔离、运行文件白名单 | T01/T05 |
| S16 | 手动日期误作实时状态 | 中 | 明确文案 | T24 |
| S17 | 意外付款/错误价格 | 高 | 官方页面人工核实 | T23 |
| S18 | 新权限混入 | 高 | manifest 审查 | T05/T30 |
| S19 | 存储失败被掩盖 | 中 | 明确错误与恢复 | T16 |
| S20 | 提交旧隐私文件 | 高 | ignore、diff 审查 | T28 |

## E3 权限、CSP 和网络
manifest_version=3、action.default_popup、本地 storage 权限；禁止 host_permissions、optional_host_permissions、content_scripts、background、externally_connectable、web_accessible_resources、nativeMessaging、proxy、cookies、debugger、history、tabs、activeTab、scripting、webRequest、declarativeNetRequest、downloads 等。CSP 候选：default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; object-src 'none'; connect-src 'none'; base-uri 'none'; form-action 'none'。真实 MV3 安装需检验是否接受，不能为修复加载错误而允许远程脚本或网络。
禁止 eval、Function、远程 import、内联事件、innerHTML/outerHTML/insertAdjacentHTML、不受控 postMessage；禁止 fetch、XHR、WebSocket、EventSource、sendBeacon、RTCPeerConnection 等应用主动连接。HTML/CSS 无外部资源。静态扫描配合人工调用链复核，不能以关键词未命中证明绝对安全。
FloppyData、geo.g-w.info、ipinfo.io、ipwho.is、代理桥、Python 镜像均离开运行链；无 pip/npm 运行依赖、远程下载脚本、WASM、DLL、自动化驱动。不关闭安全浏览、更新、证书校验。固定官方导航不附敏感数据；不宣称设备所有网络只有 Google。

## E4 验证证据
固定 commit → 文件/权限/CSP/链接/存储静态审查 → 假数据测试 → 新建无其他扩展的测试 Chrome profile → 记录浏览器空闲网络基线 → 执行语言、日期、清除和断网操作 → 核对扩展 DevTools 及浏览器级网络日志，区分 Chrome 自身流量与扩展请求 → 仅验证用户触发官方导航，不用真实账号、卡或实际付款 → 核对唯一存储键与清除结果。记录平台、Chrome 版本、commit、动作、预期、实际及脱敏证据。缺少动态证据时标待验证。

## E5 旧数据及事件响应
旧 config.json、profiles、screenshots、日志可能含秘密；新版不读、不上传、不自动删除。若用户曾导入真实秘密，应审查账号安全、撤销可疑会话、按官方流程改密和重新配置验证器；支付风险由发卡机构协助判断。发现未授权通信、权限或敏感采集时立即禁用扩展，保留脱敏证据，修复后重新验收。P0 安全缺陷禁止发布。
