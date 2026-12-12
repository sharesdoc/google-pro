# D 模块契约、状态机、算法与异常

## D1 统一接口约定
所有接口为内部 JavaScript。I/O 使用 Promise，成功 {ok:true,value:T}，失败 {ok:false,code:ErrorCode}；错误不含秘密、原始输入、堆栈。纯函数可返回 boolean/固定枚举。生产 StorageArea 由 chrome.storage.local 提供，测试可注入 fake。Snapshot 定义见 G，所有字符串 UI 由 textContent 或等价安全 API 渲染。

| ID | 函数 | 输入 | 输出/失败 |
|---|---|---|---|
| INT01 | date.isValidDate | unknown | boolean |
| INT02 | date.daysUntil | 合法日期,有效本地 Date | 整数/E_DATE |
| INT03 | i18n.defaultLanguage | 浏览器语言 | zh/en |
| INT04 | i18n.translate | 语言、文案键、可选整数 days | 本地文本/E_I18N |
| INT05 | services.getServiceUrl | 固定 ServiceId | URL/E_SERVICE |
| INT06 | storage.load | 无 | Snapshot/E_READ/E_SCHEMA/E_VERSION |
| INT07 | storage.setLanguage | zh/en | Snapshot/E_LANGUAGE/E_READ/E_WRITE/E_SCHEMA/E_VERSION |
| INT08 | storage.setRenewalDate | null/合法日期 | Snapshot/E_DATE/E_READ/E_WRITE/E_SCHEMA/E_VERSION |
| INT09 | storage.clearSettings | UI 已确认 | 空 Snapshot/E_CLEAR/E_READ |
| INT10 | controller.createController | storage、浏览器语言、notify | 返回状态机对象 |
| INT11 | popup.render（内部） | ViewState | DOM 更新，不持久化 |
| INT12 | controller 方法 | init/getState/draftDate/saveDate/setLanguage/requestClear/cancelClear/confirmClear/retry/discard | 状态迁移，重复写忽略 |

## D2 日期、语言与服务
日期 YYYY-MM-DD，公历 0001–9999，拒绝空串（控制器转换为 null）、时分秒、空格、无效闰年、任意 HTML。用 UTC 日历值计算日差，今天来自本地年/月/日，避免 DST 及两位年份 Date.UTC 特殊映射。无官方状态含义。
浏览器语言主标签 zh 默认简体中文，否则 en。用户偏好优先，字典键和插值一致；缺键安全提示，禁止外部翻译。
固定入口候选（实施时实测当前官方页面）：
| ID | URL |
|---|---|
| plans | https://one.google.com/plans |
| account | https://myaccount.google.com/ |
| membership | https://one.google.com/settings |
| subscriptions | https://play.google.com/store/account/subscriptions |
| orders | https://play.google.com/store/account/orderhistory |
仅用户点击原生链接，新标签、rel=noopener noreferrer，不添加账号、追踪参数或动态目的地；不自动导航、不读页面结果。

## D3 存储和状态
读取唯一键；缺失用内存默认值，未知/损坏配置进入错误态，普通写入不覆盖。更新先校验输入、读最新合法值、合成白名单对象、一次写入；成功才更新已确认快照。清除须 UI 明确确认，删除唯一键并核验。单 popup 串行写，跨窗口不保证原子性。
```mermaid
stateDiagram-v2
 [*] --> LOADING
 LOADING --> READY: read ok
 LOADING --> READ_ERROR: read fail
 READY --> SAVING: valid edit
 SAVING --> READY: saved
 SAVING --> WRITE_ERROR: failed
 WRITE_ERROR --> SAVING: retry
 WRITE_ERROR --> READY: discard
 READY --> CONFIRM_CLEAR
 READ_ERROR --> CONFIRM_CLEAR
 WRITE_ERROR --> CONFIRM_CLEAR
 CONFIRM_CLEAR --> CLEARING: confirm
 CONFIRM_CLEAR --> READY: cancel from READY
 CONFIRM_CLEAR --> READ_ERROR: cancel from READ_ERROR
 CONFIRM_CLEAR --> WRITE_ERROR: cancel from WRITE_ERROR
 CLEARING --> READY: verified
 CLEARING --> CLEAR_ERROR: failed
 CLEAR_ERROR --> CONFIRM_CLEAR: explicit clear
 CLEAR_ERROR --> LOADING: reload
 READ_ERROR --> LOADING: retry
```
ViewState：status, confirmedSnapshot, draftDate, pendingLanguage, previousState, lastError。LOADING/SAVING/CLEARING 禁写，官方链接独立可用；失败保留草稿与已确认值；清除失败不宣称成功。关闭 popup 后重新读取实际状态。

## D4 错误矩阵
| 码 | 触发 | 恢复 |
|---|---|---|
| E_READ | API 不可用/读取失败 | 重试或确认清除 |
| E_SCHEMA | 对象不合规 | 只读错误态、确认清除 |
| E_VERSION | 不支持版本 | 升级或确认清除 |
| E_WRITE | 写入失败 | 保留草稿、重试或放弃 |
| E_CLEAR | 删除失败 | 重试或重新读取 |
| E_DATE | 非法日期 | 修正日期 |
| E_LANGUAGE | 非法语言 | 重新选择 |
| E_I18N | 缺文案 | 安全默认提示，修复字典 |
| E_SERVICE | 未知服务 | 拒绝导航 |
不自动无限重试、不输出原数据、不自动访问诊断服务。

## D5 实现细化
controller 无 DOM 依赖，通过 notify 传出副本。初始化与重复写入均防重。放弃失败的写操作重新读取实际存储，不能把旧内存值视作已确认。清除失败或读取失败时保留本会话最后已知语言，仅保留内存，不新增存储字段；成功清除后恢复浏览器默认语言。CLEAR_ERROR 的重试按钮重新读取当前实际数据，明确再次清除需重新确认。

## D6 边界复核
translate 仅接受 zh/en；其他语言返回 E_I18N，不隐式翻译。清除验证直接检查唯一存储键是否仍存在，无论残留值是否合法；存在返回 E_CLEAR，读取失败返回 E_READ。缺失才返回成功及默认快照。
