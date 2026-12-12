# Google Pro Personal
[English](README.en.md) · [安全说明](SECURITY.md) · [详细设计](docs/REFACTOR-PLAN.md)

个人、本地、双语 Chrome 扩展：打开 Google 官方套餐及适用优惠、账号、会员、订阅和订单页面，并在本地手动记录续订日期。**候选版不自动修改资格、交易请求或领取优惠**，原研究源码仅保存在 Git 历史。官方资格、价格、订阅状态与付款以官方页面为准。非 Google 官方产品。

## 安装候选版
1. 获取本分支源码，核对 commit 与安全说明；停止旧批量程序并禁用旧扩展。
2. Chrome 打开 chrome://extensions/，启用开发者模式，加载本版本的 extension 目录。
3. 核对权限仅为 storage；如有额外权限或加载错误请停止。
4. 点击扩展图标，切换语言，用虚构续订日期保存、重开核验或清除。
无需 Python、npm、后台服务、管理员权限、第三方应用代理。支持 MV3 的 Chrome；Windows/macOS/Linux 兼容性需实测。

## 使用与维护
用户在官方页面自行登录、核实资格及付款。扩展不读取网页、密码、验证码、银行卡、Cookie 或订阅结果。日期为手动记录，不同步、无后台提醒；换账号后自行更新或清除。清除设置不影响官方账号和订阅，卸载前可先清除再从扩展管理页移除。升级核对权限和 schema；目录变更可能导致扩展 ID 变化。故障时检查 Chrome 版本、加载目录、扩展错误、本地存储；官方页面不可用时检查浏览器环境，不引入第三方代理或关闭 TLS。
## 开发测试
Node 22+ 仅开发测试用：`node --test tests/*.test.mjs`（Windows 可逐一指定测试文件），无需 npm install。真实浏览器、跨平台及动态网络是独立验收门禁，见 docs/design/I-TEST-ACCEPTANCE.md。候选版不等于正式发布。
