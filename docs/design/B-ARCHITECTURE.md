# B 架构详细设计

## B1 选型
| 选项 | 优缺点 | 结论 |
|---|---|---|
| 原 Python 控制台 | 需服务、依赖、代理、凭据处理 | 移出运行树 |
| Python 标准库 GUI/HTTP | 仍需运行时、端口或额外安装 | 不采用 |
| 普通 HTML 文件 | 持久化受 file origin 实现差异影响 | 不采用 |
| Chrome MV3 | 无新增运行库，可最小权限、存储隔离 | 采用 |
新版本单一 popup，无 service worker、服务器、IPC、任务调度、网络适配器。

## B2 组件图
```mermaid
flowchart TB
 U[用户] --> P[本地 popup]
 P --> C[状态控制器]
 C --> S[Storage adapter]
 S --> L[chrome.storage.local]
 C --> D[Date]
 C --> I[Local i18n]
 P --> A[固定官方链接]
 A -->|用户点击| B[Chrome普通网页]
 B --> G[Google官方服务]
 R[原始Git静态归档]
```
归档节点无执行边。普通网页不向扩展回传数据。Chrome/系统代理、DNS 等位于扩展控制边界之外。

## B3 模块分工
| 模块/路径 | 职责 | 不允许 |
|---|---|---|
| extension/manifest.json | MV3、popup、CSP、storage | host、background、代理权限 |
| popup.html/css | 布局、本地样式 | 远程资源、内联事件 |
| popup.js | DOM 绑定、渲染、事件转发 | 直接存储、网络、页面抓取 |
| modules/controller.mjs | 状态机、串行操作、确认快照、错误恢复 | DOM、网络、凭据 |
| modules/result.mjs | 统一 Result 构造 | 业务状态和 I/O |
| modules/storage.mjs | 验证、持久化、错误映射 | sync、账号数据 |
| modules/date.mjs | 日期验证、日差 | 网络时钟 |
| modules/i18n.mjs | 默认语言、翻译字典 | 远程翻译 |
| modules/services.mjs | 固定官方入口映射 | 任意 URL |
| locales/zh.mjs/en.mjs | 本地文案 | HTML 注入 |
| research/ORIGINAL-SOURCE.md | 历史锚点及风险记录 | 执行依赖 |
| tests/*.test.mjs | 内置 node:test | 真实账号、付款 |
不额外设置无职责的空模块。安全规则由 manifest、storage、services 与测试执行。无数据库、WEB API、外部服务 API；D 中接口均为内部 JS 函数。

## B4 依赖与时序
```mermaid
flowchart LR
 P[popup.js] --> S[storage]
 P --> D[date]
 P --> I[i18n]
 P --> V[services]
 S --> D
 S --> C[Chrome storage]
 I --> Z[zh]
 I --> E[en]
```
单向依赖，无环。HTML 使用 type=module。纯模块 .mjs 兼容 Node ESM，popup.js 作为浏览器模块加载；实际兼容性在 Chrome 安装测试确认。
```mermaid
sequenceDiagram
 actor U as 用户
 participant P as Popup
 participant S as Storage
 participant C as chrome.storage.local
 U->>P: 打开弹窗
 P->>S: load
 S->>C: get
 C-->>S: data/error
 S-->>P: 已校验快照/错误
 U->>P: 保存日期
 P->>S: setRenewalDate
 S->>C: get and set
 C-->>S: result
 S-->>P: result
 P-->>U: 已保存或恢复提示
```
官方链接由用户点击直接触发普通网页导航，不加入认证、付款、优惠逻辑，不读取跳转结果。

## B5 架构不变量
INV1 无旧批量/注入/代理进入运行目录；INV2 无网页 DOM/Cookie/凭据读取；INV3 固定官方入口、用户主动导航；INV4 仅两个低敏感配置字段及版本；INV5 无主动网络与第三方运行库；INV6 静态归档与运行链隔离；INV7 不以未知结果宣称成功；INV8 新增权限、链接或字段必须重新审查。每项对应 I 的测试。
