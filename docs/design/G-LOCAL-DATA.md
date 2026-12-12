# G 本地数据详细设计

## G1 单一存储契约
chrome.storage.local 唯一键 gpp.settings.v1，值：
```json
{"schemaVersion":1,"language":"zh","renewalDate":"2027-01-31"}
```
| 字段 | 类型 | 合法值 | 默认 | 用途 |
|---|---|---|---|---|
| schemaVersion | integer | 1 | 1 | 版本检查 |
| language | string/null | zh/en/null | null | 显示语言 |
| renewalDate | string/null | 合法 YYYY-MM-DD/null | null | 手动备注 |
缺失键仅返回内存默认，不自动写。拒绝未知/缺失字段、数组、非法类型与未知版本。不保存账号、设备 ID、时间戳、IP、访问记录、订单、密钥、支付数据。不使用数据库或缓存表。Chrome local 不是加密凭据库；profile 备份可能包含设置。

## G2 读取及校验
get 唯一键；缺失→默认快照及 exists=false；存在→先检查根对象、版本，再检查字段集合及值；失败 E_SCHEMA/E_VERSION，不渲染原数据、不自动覆盖。API 失败 E_READ。Snapshot 为 {exists:boolean,settings:Settings}。controller 将空日期转换 null；setLanguage 不接受 null，只有默认/清除才出现 null。

## G3 更新与并发
单字段操作先验证输入，再读合法现有快照，合成完整白名单对象，调用一次 set；真实成功才更新确认状态。单 popup 通过 busy 串行化。Chrome storage 无通用 compare-and-swap，跨窗口可能 last-write-wins，明确不承诺事务保证。关闭 popup 后重新读真实状态。写失败时原值是否实际保留需读取确认；保留草稿，提示 E_WRITE，禁止改用云端或自动无限重试。

## G4 清除与迁移
确认后 remove 唯一键，再 get 验证缺失。删除成功而验证失败进入 READ_ERROR，提示结果待核实；不清除其他键、Cookie、profile。未知 schema 可明确确认清除，不自动降级。v1 无迁移，绝不解析旧批量 config。卸载通常由浏览器处理数据，建议先清除核验；移动 unpacked 路径可能使 ID 变化。未来迁移须单独设计测试。
```mermaid
flowchart TD
 A[读取] --> B{存在}
 B -->|否| C[内存默认]
 B -->|是| D{有效}
 D -->|是| E[已确认快照]
 D -->|否| F[只读错误]
 C --> G[保存]
 E --> G
 G --> H[校验及写入]
 H -->|成功| E
 H -->|失败| I[保留草稿]
 E --> J[确认清除]
 F --> J
 I --> J
 J --> K[删除并核验]
 K -->|成功| C
 K -->|异常| F
```


## G5 清除验证修订
remove 成功后直接读取唯一键并验证是否存在，残留损坏对象同样返回 E_CLEAR；读取异常 E_READ。仅确认键缺失才算清除成功。不改变存储 schema。
