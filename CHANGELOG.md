# Changelog

## 1.4.0 — 2026-12-13

- 新版 Grok Build 智能体窗口可用 `npx @polang233/cursor-language-pack@latest install --agents` 添加繁體中文，保留内置简体中文。
- 在 Windows 版 Grok Build 3.34.14 上实测，切换后重启仍保留语言选择。
- 支持单独预览、检查和恢复繁中补丁。原有编辑器语言包和工作台命令保持不变。

## 1.3.2 — 2026-12-07

- 安装提示、扩展说明和商店简介同时标出 Grok Build 与 Cursor。
- Linux 安装识别 `grokbuild` 可执行文件和 `grok-build` 命令。

## 1.3.1 — 2026-12-04

- 适配 Grok Build（原 Cursor）3.32.24 和 3.32.25 工作台，补齐简繁日的 Agents、Projects 和更新菜单文案。感谢 doudouHubs 在 #8 提供的译文和适配。
- 在 macOS 上支持新装的 Grok Build.app 和从 Cursor 升级的现有安装。
- 增加对 anysphere-ui 工作台文件的翻译、备份和恢复。新增硬编码规则只匹配显示文案，保留内部标识符。

## 1.3.0 — 2026-11-18

- 安装成功后按版本保留备份，默认保留当前版本与最近两个版本，支持 `--keep-backups=N`。
- 安装与恢复共用写入锁，目录联接和真实路径共享备份记录。
- 识别应用更新后残留的旧补丁，恢复时继续处理有可靠备份的文件，并提示未完成的部分。
- 确认目标应用正在运行时暂停安装或恢复，退出应用后可重试。

## 1.2.0 — 2026-11-16

- 增加日语界面，覆盖 Cursor 自有 NLS、设置、Agent、菜单、用量和付款文案。
- npx 支持日语系统自动识别及 `--locale=ja`，可与简繁体反复切换并恢复。
- 更新中文、英文和日文说明，验证实际本地 npm 包及三种语言的安装流程。

## 1.1.6 — 2026-11-15

- 适配 Cursor 3.30.14，补齐部署应用、拉取请求列表、项目任务和隔离舱相关的 94 条简繁体译文，并校对 11 条变更文案。
- 补齐 Agents 窗口的菜单助记符、模块名称、运行位置和终端数量提示，保留搜索关键字及快捷键。
- 核对 38 个移除键与内置扩展资源，验证简繁体安装、语言切换及恢复。

## 1.1.5 — 2026-11-13

- 支持 Cursor 3.29.15，补齐项目会话导入状态和本地反馈入口的简繁体译文。
- 完善动作面板的搜索、分屏和固定操作，修复设置侧栏及拉取请求页面标题的翻译匹配。
- 统一 README 的安装说明和版本入口。

## 1.1.4 — 2026-11-06

- Adapt translations to Cursor 3.29.9. Add the new Agent window, project, file and airlock strings in Simplified and Traditional Chinese, and update ten strings whose English changed.
- Center the README icon and show Open VSX downloads, npm downloads and GitHub stars. The same page is the npm package README.

## 1.1.3 — 2026-10-31

- Require a matching current-version entry in `extensions.json` and the registered extension's manifest before treating the language pack as installed. Leftover files after uninstall no longer satisfy this check.
- Verify extension registration after the Cursor CLI exits successfully. Report an incomplete installation with exit code 1 and preserve existing language packs when verification fails.

- Follow custom extension directories selected by VSCODE_EXTENSIONS or VSCODE_PORTABLE when verifying installation.

## 1.1.2 — 2026-10-29

- Include the merged installer fix: ignore ordinary files in the extensions directory and explain macOS App Management write failures.
- Verify Cursor 3.27.22 against 3.27.12. Core and built-in localization resources are unchanged; maintained hardcoded and commerce translations pass real-bundle checks.

## 1.1.1 — 2026-10-25

- Replace first-publication notices with working npm instructions and document both locale overrides.
- Add public-registry and actual npx installation checks for automatic locale selection, manual language switching and restore.
- Enable the authorized GitHub Actions trusted publisher and verify public npx installs on Windows, macOS and Linux after each npm release.

## 1.1.0 — 2026-10-25

- Make all built-in manifest translations available in both locales by correcting package override sections and restoring filtered TypeScript/authentication messages. Correct the OCaml labels copied from Julia in Cursor.
- Validate authored manifest overrides in generated builds and the VSIX inside the npm tarball.

- Adapt translations to Cursor 3.27.12. Add 15 localized strings for attachments, queued messages, managed deployments and named reconnection errors in Simplified and Traditional Chinese.
- Fill hardcoded UI gaps in queued-message controls, voice settings, network diagnostics, private inference and computer access.
- Translate the credits and top-up interface through its translation resources, retaining the original message keys and amount placeholders.
- Extend upgrade checks to detect English text changes, module moves and built-in extension string changes, and retain the previous metadata baseline for review.
- Add `@polang233/cursor-language-pack` for one-command installation, with the matching VSIX bundled in the npm package.
- Choose Simplified or Traditional Chinese from the system language, with `--locale` overrides.
- Support preview, status, repeated installation, language switching and restoring application files from backups in the user profile.
- Build and test npm and VSIX artifacts together. npm publication is disabled until the publisher is configured.
