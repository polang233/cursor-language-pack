# Grok Build / Cursor 3.32.24

2026-12-02。语言包对照本机安装 `E:\software\cursor`（产品仍报告为 Cursor，桌面品牌为 Grok Build），Code OSS **1.147.0**，相对已验证基线 3.30.14。

- 补齐 Glass 与更新相关 NLS（简繁日）：Agent「新建项目」、PR 右键菜单、Project Brain / 任务视图、FTUX 引导、Projects 额度入口、继续到 Project 对话框、远程控制提示，以及切换测试版/内置 Agents Window 的重启菜单。
- 覆盖帮助菜单残留英文 `Cancelling Update...`（`menubarControl`、`electron-main/menubar`、`update` 三处）。
- 产品名改为 `{0}` 占位符后，校对既有简繁日译文中的硬编码 Cursor，使 `validate` 通过。
- 硬编码补丁增加 Agents Window / Computer Use / Grok Build 品牌相关文案，并将 `workbench.anysphere-ui.js` 纳入 CLI 安装目标。
- `resources/app/molten/` 新 Agents Window 自带厂商 `zh-CN.gen` 等语言资源，仍不纳入本仓库安装补丁。
- vscode-loc 无 `release/v1.147`，main 语言包版本仍为 **1.131.0**。继续钉住 engine **1.128.0** 的 `upstream.ref`，`engines.vscode` 保持 `^1.128.0` 以兼容既有已验证版本；3.32.24 在该范围内可用。
- 对照本机构建：核心 workbench 约 **99.3%**，Cursor 自有键约 **97.4%**；其余缺口主要是 VSIX 策略、macOS 旧安装包提示等非菜单文案。

已用本机元数据跑 `extract` / `check-upgrade`，并完成 `npm run verify` 与 `npm test`。
