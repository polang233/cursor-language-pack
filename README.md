# Grok Build 社区语言包 · Cursor Language Pack

## Grok Build 已内置简体中文

Cursor 已更名为 Grok Build。[官方 3.33 更新日志](https://grok.com/product/build/changelog)介绍了新增的界面语言。下图是 **3.34.14** 的设置页面，切换到简体中文已经不需要安装本项目了。

打开 **Settings → General → Language**（设置 → 常规 → 语言），选择 **简体中文**，界面就会切换成中文。

![Grok Build 3.34.14 常规设置中的语言菜单，已选中简体中文](https://raw.githubusercontent.com/polang233/cursor-language-pack/main/media/grok-build-language.png)

也在用 Kiro？我还维护了 [Kiro 中文语言包](https://github.com/polang233/kiro-language-pack)，支持简体和繁体，可翻译编辑器、会话、设置、Specs 和 Steering。在 Kiro 扩展面板搜索 **Kiro Language Pack**，认准 **polang233**。

如果这个语言包曾经帮到过你，欢迎来看看[我的其他项目](https://github.com/polang233?tab=repositories)，没准就有你需要的！喜欢的话，给它点个 Star 就是对我的支持。

## 给新版智能体窗口添加繁體中文

从 1.4.0 起，`--agents` 会从本机的简中资源生成繁中译文，在原有语言菜单中添加 **繁體中文**。简体中文仍可用。此模式不安装 VSIX，也不更改编辑器或账号的语言偏好。

推荐使用 Node.js 22 或更高版本。完全退出 Grok Build 后，在终端运行以下命令。

```bash
npx @polang233/cursor-language-pack@latest preview --agents
npx @polang233/cursor-language-pack@latest install --agents
```

重新打开新版智能体窗口，进入 **Settings → General → Language**，选择 **繁體中文**。如果检测到多份安装，在命令末尾加上 `--dir="安装目录"`。

- 查看状态用 `npx @polang233/cursor-language-pack@latest status --agents`。
- 恢复前先切回内置语言，完全退出应用，再执行 `npx @polang233/cursor-language-pack@latest restore --agents`。
- 更新客户端前建议先恢复，更新后重新预览。遇到已有繁中资源、无法识别的映射或外部改动时，工具会停止，避免覆盖文件。

![Grok Build 3.34.14 同时保留简体中文和繁體中文，已选中繁體中文](https://raw.githubusercontent.com/polang233/cursor-language-pack/main/media/grok-build-zh-tw.png)

在 Windows 版 Grok Build 3.34.14 上实测，切换到繁體中文后，重启应用仍会保留选择。译文由 OpenCC 自动转换，欢迎[反馈用词问题](https://github.com/polang233/cursor-language-pack/issues)。

## 旧版 Cursor 和编辑器语言包

如果你还在用旧版 Cursor，或需要给编辑器和工作台切换语言，可以参考下方说明。本项目提供简体中文、繁体中文和日语译文。下方不带 `--agents` 的命令仅适用于编辑器和工作台。

[English](https://github.com/polang233/cursor-language-pack/blob/main/docs/README.en.md) · [日本語](https://github.com/polang233/cursor-language-pack/blob/main/docs/README.ja.md)

<p align="center">
  <img src="https://raw.githubusercontent.com/polang233/cursor-language-pack/main/media/icon.png" width="96" height="96" alt="Cursor Language Pack 图标" />
</p>
<p align="center">
  <a href="https://open-vsx.org/extension/polang233/cursor-language-pack"><img alt="Open VSX 下载量" src="https://img.shields.io/open-vsx/dt/polang233/cursor-language-pack?label=Open%20VSX&color=C160EF" /></a>
  <a href="https://www.npmjs.com/package/@polang233/cursor-language-pack"><img alt="npm 下载量" src="https://img.shields.io/npm/dt/%40polang233%2Fcursor-language-pack?logo=npm&logoColor=white&label=npm&color=CB3837" /></a>
  <a href="https://github.com/polang233/cursor-language-pack/stargazers"><img alt="GitHub stars" src="https://img.shields.io/github/stars/polang233/cursor-language-pack?logo=github&label=stars&color=181717" /></a>
  <a href="https://github.com/polang233/cursor-language-pack/releases/latest"><img alt="当前版本" src="https://img.shields.io/github/v/release/polang233/cursor-language-pack?label=version&color=1f6feb" /></a>
</p>

| 简体中文设置 | 英文设置 |
| --- | --- |
| ![简体中文](https://raw.githubusercontent.com/polang233/cursor-language-pack/main/media/settings-zh.png) | ![English](https://raw.githubusercontent.com/polang233/cursor-language-pack/main/media/settings-en.png) |

![简体中文智能体侧栏](https://raw.githubusercontent.com/polang233/cursor-language-pack/main/media/agents-zh.png)

## 命令行安装

推荐 Node.js 22+，最低 18.17。先完全退出 Grok Build / Cursor。

```bash
npx @polang233/cursor-language-pack@latest
```

默认执行 `install`，安装语言包并翻译程序内的文案。包内自带本版本 VSIX，无需下载源码或构建。手动切换语言，或指定安装目录：

```bash
npx @polang233/cursor-language-pack@latest --locale=zh-cn
npx @polang233/cursor-language-pack@latest --locale=zh-tw
npx @polang233/cursor-language-pack@latest --locale=ja
npx @polang233/cursor-language-pack@latest --dir="安装目录"
```

| 子命令 | 用途 |
| --- | --- |
| `preview` | 预览改动 |
| `status` | 查看状态 |
| `restore` | 只恢复程序文件 |

日语系统自动选择 `ja`，TW/HK/MO 或 zh-Hant 选择 `zh-tw`，其他选择 `zh-cn`。可用 `--locale` 手动指定语言。`--dir` 指向应用安装目录，macOS 可直接指定 `Grok Build.app` 或 `Cursor.app`。

安装后重新打开 Grok Build / Cursor。扩展和显示语言可在应用内切换，`restore` 不会卸载扩展或重置显示语言。

安装成功后默认保留当前版本和最近两个版本的备份，可用 `--keep-backups=N` 调整总数。未完成的恢复记录会额外保留。`status` 会检查应用进程；恢复时若只有旧版本记录，会提示确认原安装目录。

可在仓库内联调源码入口，准备步骤见 [npm 维护说明](https://github.com/polang233/cursor-language-pack/blob/main/docs/npm.md)：

```bash
node bin/cli.mjs preview --locale=zh-tw
```

## 扩展安装

1. 卸载其他语言包，避免与官方 VS Code 语言包冲突。
2. 在扩展中搜索 **Cursor Language Pack**、**Grok Build** 或 **汉化**，也可从 [GitHub Releases](https://github.com/polang233/cursor-language-pack/releases) 下载 VSIX，通过 **Extensions: Install from VSIX…** 安装。
3. 命令面板运行 **Language Pack: Select Display Language**，选简体、繁体或日语，完全退出 Grok Build / Cursor 后重新打开。

扩展 id 保持 `polang233.cursor-language-pack`。也可用设置 `cursorLanguagePack.language` 选择 `auto`、`zh-cn`、`zh-tw`、`ja` 或 `en`，切换后重启。仅安装扩展时，部分写死在程序里的英文需要命令行安装才能翻译。

当前译文适配 Grok Build（原 Cursor）**3.32.24 和 3.32.25** 的编辑器和工作台。新版 Agents Window 使用客户端自带的语言资源。

## 开发与许可

[维护与源码测试](https://github.com/polang233/cursor-language-pack/blob/main/docs/npm.md) · [发布](https://github.com/polang233/cursor-language-pack/blob/main/docs/publishing.zh-CN.md) · [架构](https://github.com/polang233/cursor-language-pack/blob/main/docs/architecture.zh-CN.md) · [贡献](https://github.com/polang233/cursor-language-pack/blob/main/docs/CONTRIBUTING.md)

MIT。工作台译文来自 [microsoft/vscode-loc](https://github.com/microsoft/vscode-loc)，见 [NOTICE](https://github.com/polang233/cursor-language-pack/blob/main/NOTICE)。社区项目，与 Anysphere、Microsoft 无隶属关系。
