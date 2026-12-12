# C 文件级裁剪与静态归档

## C1 固定原始基线
05b1f57d30c6358c9de231532f7a36a40c6b242c，原 tree 68ef64305a2c522bc5efb597ee72e692603865c6，21 个 blob。当前文档变更不代表业务实现变更。每个删除均仅针对后续目标运行树；原始 Git 对象保留。

| 路径 | 职责 | 处置 | 验证 |
|---|---|---|---|
| .gitignore | 旧配置忽略 | 重写 | T01/T28 |
| README.md | 原安装/业务说明 | 重写 | T30 |
| batch/1_首次运行_安装依赖并启动.bat | 依赖安装与启动 | 删除 | T01/T02 |
| batch/2_启动控制台.bat | 本地服务启动 | 删除 | T01/T02 |
| batch/README.md | 批量文档 | 删除 | T01 |
| batch/app.py | 账号、卡、API、配置、截图 | 移出运行树 | T01/T03 |
| batch/automation_engine.py | 自动化、代理、IP 查询等 | 移出运行树 | T01/T04 |
| batch/requirements.txt | 四个直接 Python 库 | 删除 | T02 |
| batch/templates/index.html | 批量表单 | 删除 | T03 |
| batch/tests/test_config_storage.py | 旧存储测试 | 删除并替换 | T12 |
| batch/tests/test_frontend_stability.py | 旧界面测试 | 删除并替换 | T24 |
| batch/tests/test_proxy_resolution.py | 旧代理测试 | 删除并替换 | T04 |
| extension/content.js | 旧内容脚本 | 仅历史保存 | T05 |
| extension/icons/128.png | 图标 | 审查后自绘替换或移除 | T30 |
| extension/icons/16.png | 图标 | 同上 | T30 |
| extension/icons/48.png | 图标 | 同上 | T30 |
| extension/inject.js | 原优惠相关脚本 | 仅历史保存，不改原 blob | T05 |
| extension/manifest.json | 原主机权限及内容脚本 | 重写 | T05/T06 |
| extension/play_guard.js | 旧支付页面辅助 | 仅历史保存 | T05 |
| extension/popup.html | 旧界面 | 重写 | T24 |
| extension/popup.js | 旧配置与交互 | 重写 | T24 |

## C2 风险证据和处置依据
原始 batch/app.py L44–69 明文配置保存；L112–137 本地接口返回账号和卡信息；L140–149 更新卡数据；L203–293 导入凭据。automation_engine.py L276–320 代理与外部 API Key 处理，L323–388 屏蔽部分后台服务，L403–444 上游连接，L1673–1695 外部 IP 查询，L984–1034 敏感表单处理，L1275–1337 验证相关日志风险。templates/index.html L1840–1937 敏感字段与 DOM 拼接，L2021–2052 配置提交。requirements.txt 无精确版本与哈希锁定。原扩展含 host permissions 和内容脚本。以上来自此前静态审计，非作者恶意后门证据。

## C3 归档与运行边界
research/ORIGINAL-SOURCE.md 仅记录基线 commit、原始范围、风险及非执行性质。不要复制、加载旧优惠代码到新扩展，不创建可运行 legacy 副本。原始 blob SHA 与基线一致即可证明保留，不证明旧工具兼容或绕过效果。不得强推、重写历史或删除用户本地文件。

## C4 目标白名单
运行目录：manifest.json、popup.html/css/js、modules/{storage,date,i18n,services,controller,result}.mjs、locales/{zh,en}.mjs、可选已审查本地图标。非运行目录：docs、research、tests、README.md、README.en.md、SECURITY.md、.gitignore。无 package-lock、安装脚本、二进制驱动、旧数据导入工具。增加文件须说明职责及安全影响。
裁剪前核对最新 head、避免覆盖用户修改；全部删除及新文件通过非强制提交完成。旧 config.json、profiles、screenshots、日志及环境变量不自动处理。回退到上一批准的安全运行版本；若不存在则禁用新扩展，不默认运行旧工具。
