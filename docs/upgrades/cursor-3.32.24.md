# Grok Build / Cursor 3.32.24

对照 Grok Build / Cursor 3.32.24 和 3.32.25 的工作台，Code OSS **1.147.0**，比较基线为 3.30.14。

3.32.24 的简体中文、繁体中文、日语译文和工作台适配由 [doudouHubs](https://github.com/doudouHubs) 在 [PR #8](https://github.com/polang233/cursor-language-pack/pull/8) 提交。他对照 3.32.24 安装提取了元数据，完成了覆盖率和测试验证。后续整合补上了 macOS 新旧安装路径，并用官方 3.32.25 包复核译文。

- 补齐 Glass 与更新相关 NLS（简繁日）：Agent「新建项目」、PR 右键菜单、Project Brain / 任务视图、FTUX 引导、Projects 额度入口、继续到 Project 对话框、远程控制提示，以及切换测试版/内置 Agents Window 的重启菜单。
- 覆盖帮助菜单残留英文 `Cancelling Update...`（`menubarControl`、`electron-main/menubar`、`update` 三处）。
- 产品名改为 `{0}` 占位符后，校对既有简繁日译文中的硬编码 Cursor，使 `validate` 通过。
- 硬编码补丁按显示字段和已核对的代码上下文匹配 Agents Window、Computer Use 等界面文案，并将 `workbench.anysphere-ui.js` 纳入 CLI 安装目标。
- `resources/app/molten/` 新 Agents Window 自带厂商 `zh-CN.gen` 等语言资源，仍不纳入本仓库安装补丁。
- vscode-loc 无 `release/v1.147`，main 语言包版本仍为 **1.131.0**。继续钉住 engine **1.128.0** 的 `upstream.ref`，`engines.vscode` 保持 `^1.128.0` 以兼容既有已验证版本；3.32.24 在该范围内可用。
- 对照 3.32.25 官方 Linux x64 包：三种语言的 100 个新增翻译键均能匹配，核心 workbench 翻译覆盖约 **99.4%**，Cursor 自有键覆盖约 **97.4%**。

macOS 支持自动探测新装的 `Grok Build.app` 和升级保留的 `Cursor.app`。Windows 安装仍使用原有的 `Cursor.exe`。
