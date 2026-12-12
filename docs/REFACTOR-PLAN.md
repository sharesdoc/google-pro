# Google Pro Personal 改造实施总纲 v2.0

状态：详细设计，未实施、待独立审查。原始业务基线：05b1f57d30c6358c9de231532f7a36a40c6b242c。上一方案提交：ed412f0934a334372fc2878683bd81cf91b11915。本批仅更新文档。
本项目为个人使用的本地管理工具。原优惠资格相关源码作为 Git 历史中的静态研究资料保持原样，不进入新程序执行链，不承诺绕过效果；新运行版本仅提供官方适用优惠与订阅流程，不是原自动优惠注入的等价替代。

## 决策与目标
- 不保留批量账号、任务队列、代理配置、本地 HTTP 服务、Python 自动化后端。
- 原生 Chrome MV3，零新增第三方运行库；仅本地存储权限。
- 不读取或保存账号密码、TOTP、银行卡、Cookie。用户在官方网页登录、确认资格与付款。
- 本地数据仅语言、手动续订日期，不同步、不读取官方订阅状态。
- 原始 Git 历史不重写，运行树裁剪与原始代码保存分离；不删除用户设备数据。
- 不控制操作系统全局代理、Chrome 内部通信、其他扩展。不能承诺整个设备绝无外部通信。

## 详细设计入口
| 文档 | 职责 |
|---|---|
| [A-REQUIREMENTS](design/A-REQUIREMENTS.md) | 产品需求与业务边界 |
| [B-ARCHITECTURE](design/B-ARCHITECTURE.md) | 系统架构与技术选型 |
| [C-SOURCE-INVENTORY](design/C-SOURCE-INVENTORY.md) | 原始文件逐项裁剪 |
| [D-MODULE-CONTRACTS](design/D-MODULE-CONTRACTS.md) | 模块接口与状态机 |
| [E-PRIVACY-SECURITY](design/E-PRIVACY-SECURITY.md) | 隐私、安全与威胁模型 |
| [F-UI-I18N](design/F-UI-I18N.md) | 交互与国际化 |
| [G-LOCAL-DATA](design/G-LOCAL-DATA.md) | 本地数据与生命周期 |
| [H-INSTALL-OPERATIONS](design/H-INSTALL-OPERATIONS.md) | 安装、升级、运行和卸载 |
| [I-TEST-ACCEPTANCE](design/I-TEST-ACCEPTANCE.md) | 测试与验收 |
| [J-IMPLEMENTATION](design/J-IMPLEMENTATION.md) | 任务分解与实施计划 |

A 定义范围，B 定义架构，C 定义文件处置，D 定义内部契约，E 定义安全红线，F 定义交互，G 定义唯一数据契约，H 定义操作规程，I 定义测试，J 定义实施顺序。变更需要同时更新需求、设计与测试映射，禁止隐式扩大权限。
M1 基线保护与裁剪，M2 基础模块与安全，M3 UI 双语与文档，M4 实际验收与交付。J 为实施顺序，I 为验收标准。各阶段不得提前宣布运行验收通过。
本轮未取得项目协作提示词全文，未能进行独立子代理评审，未运行 Chrome、测试或抓包。跨平台支持、页面尺寸、日期记录为设计选择，待实际验证。
