# F 交互和国际化设计

## F1 信息结构
单一 popup，建议宽 360–380px，窄屏收缩、垂直滚动、无横向滚动。
```text
Google Pro Personal    中文 / EN
个人订阅管理
隐私说明：官方页面登录、付款
官方服务
  套餐与适用优惠          ↗
  Google 账号             ↗
  Google One 会员         ↗
  Play 订阅               ↗
  订单记录                ↗
本地续订记录
  [日期] [保存]
  记录状态/剩余日数
  清除本地设置
  错误/成功/重试提示
本地 · 无应用代理 · 非官方产品
```
无代理、账号密码、银行卡、优惠资格参数、任务执行、批量表格、自动付款组件。

## F2 组件行为
| 组件 | 类型 | 事件与反馈 |
|---|---|---|
| language | select | zh/en，成功后刷新文案，失败恢复已确认值 |
| links | a | 固定官方 URL、新标签、键盘可达 |
| date | input type=date | 空转换 null，非法不写 |
| save | button | 无变化/非法/忙碌禁用 |
| status | aria-live polite | 记录、进度、错误 |
| clear | button | 明确确认，不影响官方账号 |
| retry/discard | button | 按状态恢复 |
LOADING 仍显示链接，存储操作禁用；READY 显示空/日期状态；SAVING/CLEARING 禁止重复设置；WRITE_ERROR 保留草稿；READ_ERROR 禁止普通写但允许重读和明确清除；确认对话默认焦点取消，Escape 取消，恢复原焦点；CLEAR_ERROR 可重试。未保存的日期不改变已确认日差，显示未保存。原生日期控件语言取决于 Chrome/OS。

## F3 双语词典基线
| Key | 中文 | English |
|---|---|---|
| appTitle | Google Pro Personal | Google Pro Personal |
| subtitle | 个人订阅管理 | Personal subscription dashboard |
| language | 语言 | Language |
| privacyTitle | 账号始终由你掌控 | Your account stays yours |
| privacyBody | 请在 Google 官方页面登录和确认付款，本扩展不读取凭据。 | Sign in and confirm payments on Google's official pages. This extension does not read credentials. |
| services | Google 官方服务 | Google services |
| plans | 套餐与适用优惠 | Plans and eligible offers |
| plansHint | 以官方价格与资格为准 | Check official prices and eligibility |
| account | Google 账号 | Google account |
| accountHint | 登录与账号安全 | Sign in and manage account security |
| membership | Google One 会员 | Google One membership |
| membershipHint | 查看及管理会员 | View and manage membership |
| subscriptions | Play 订阅 | Play subscriptions |
| subscriptionsHint | 在官方页面核实续订或取消 | Review renewals or cancel on the official page |
| orders | 订单记录 | Order history |
| ordersHint | 核对购买与扣款 | Review purchases and charges |
| localTitle | 本地续订记录 | Local renewal note |
| dateLabel | 下次续订日期（选填） | Next renewal date (optional) |
| manualNote | 手动记录，不同步，无后台提醒。 | Manual note; no sync or background reminders. |
| accountNote | 更换账号后请自行更新或清除日期。 | Update or clear the date when switching accounts. |
| save | 保存 | Save |
| clear | 清除本地设置 | Clear local settings |
| confirmClear | 清除本扩展设置？不影响官方账号或订阅。 | Clear extension settings? Your Google account and subscriptions are unaffected. |
| confirm | 确认清除 | Confirm clear |
| cancel | 取消 | Cancel |
| retry | 重试 | Retry |
| discard | 放弃修改 | Discard changes |
| loading | 正在读取本地设置… | Reading local settings… |
| saving | 正在保存… | Saving… |
| clearing | 正在清除… | Clearing… |
| noDate | 尚未记录日期。 | No date saved. |
| datePast | 记录日期已过。 | The recorded date has passed. |
| dateToday | 记录日期为今天。 | The recorded date is today. |
| dateFuture | 距记录日期还有 {days} 天。 | Days until the recorded date: {days}. |
| unsaved | 修改尚未保存。 | Changes not saved. |
| saved | 已保存到本地。 | Saved locally. |
| cleared | 本地设置已清除。 | Local settings cleared. |
| errorRead | 无法读取本地设置，请重试。 | Could not read local settings. Retry. |
| errorSchema | 设置格式无效，可确认清除后重设。 | Invalid settings. Confirm clearing to start again. |
| errorVersion | 设置版本不兼容，请升级或确认清除。 | Unsupported settings version. Upgrade or confirm clearing. |
| errorWrite | 保存失败，原记录未确认变更。 | Save failed. The previous record has not been confirmed changed. |
| errorClear | 清除失败，请重试或重读。 | Clear failed. Retry or reload settings. |
| errorDate | 请选择有效日期。 | Choose a valid date. |
| errorLanguage | 不支持该语言。 | Unsupported language. |
| errorI18n | 界面文案不可用。 | Interface text unavailable. |
| errorService | 无法打开该服务入口。 | Service link unavailable. |
| footer | 仅本地 · 无应用代理 · 非 Google 官方产品 | Local only · No application proxy · Not affiliated with Google |
键集合一致、非空、{days} 整数插值、纯文本渲染。所有状态均有双语；清除成功使用清除后默认语言。

## F4 视觉与无障碍
系统字体，正文 13–14px，辅助文字≥11px，标题15–17px，行高约1.45；低饱和强调色，浅深色随系统，错误不只靠颜色；主要链接建议44px 高，次要操作≥32px。输入有 label、焦点可见、Tab 顺序合理、aria-live 不抢焦点。测试 200% 缩放、深色、键盘操作和文案溢出。无外部字体、动效或资源。

## F5 复核后细化
日期控件半输入时禁止保存；恢复/清除时即便 value 为空也清理原生 badInput。优先提示当前输入无效，保留原确认快照。清除确认取消及异步成功/失败后恢复清除按钮焦点；异步期间不重复触发。读/清除异常保留最后已知显示语言；成功清除恢复默认。状态文本独立于静态翻译标签，只有文本变化时才更新 aria-live。上述交互有 mock DOM 回归测试，但实际浏览器原生行为仍待实测。
