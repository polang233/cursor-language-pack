# Cursor Language Pack

## Grok Build now includes Simplified Chinese

Cursor is now Grok Build. The [3.33 release notes](https://grok.com/product/build/changelog) describe expanded language support. In **3.34.14**, open **Settings → General → Language** and select **简体中文** (Simplified Chinese). No extension or patch is needed for this window.

![Simplified Chinese selected in Grok Build 3.34.14](https://raw.githubusercontent.com/polang233/cursor-language-pack/main/media/grok-build-language.png)

If this pack helped you, take a look at [my other projects](https://github.com/polang233?tab=repositories). You might find something useful, and a star is always appreciated!

## Traditional Chinese for the new Agents Window

Quit Grok Build, then run `npx @polang233/cursor-language-pack@latest preview --agents` and `npx @polang233/cursor-language-pack@latest install --agents`. Reopen the new Agents Window and choose **Settings → General → Language → 繁體中文**. The installer converts local Simplified Chinese resources with OpenCC and keeps both languages available. It leaves editor preferences and extensions alone.

Use `npx @polang233/cursor-language-pack@latest status --agents` to check the installation. Before updating, select a built-in language, quit the app and run `npx @polang233/cursor-language-pack@latest restore --agents`. On Windows, Grok Build 3.34.14 retained Traditional Chinese after a restart.

![Traditional Chinese selected in Grok Build 3.34.14](https://raw.githubusercontent.com/polang233/cursor-language-pack/main/media/grok-build-zh-tw.png)

## Legacy Cursor and editor translations

The instructions below cover Simplified Chinese, Traditional Chinese and Japanese for the editor and workbench. Commands without `--agents` apply only to the editor and workbench.

[简体中文](../README.md) · [日本語](README.ja.md)

<p align="center">
  <img src="https://raw.githubusercontent.com/polang233/cursor-language-pack/main/media/icon.png" width="96" height="96" alt="Cursor Language Pack icon" />
</p>
<p align="center">
  <a href="https://open-vsx.org/extension/polang233/cursor-language-pack"><img alt="Open VSX downloads" src="https://img.shields.io/open-vsx/dt/polang233/cursor-language-pack?label=Open%20VSX&color=C160EF" /></a>
  <a href="https://www.npmjs.com/package/@polang233/cursor-language-pack"><img alt="npm downloads" src="https://img.shields.io/npm/dt/%40polang233%2Fcursor-language-pack?logo=npm&logoColor=white&label=npm&color=CB3837" /></a>
  <a href="https://github.com/polang233/cursor-language-pack/stargazers"><img alt="GitHub stars" src="https://img.shields.io/github/stars/polang233/cursor-language-pack?logo=github&label=stars&color=181717" /></a>
  <a href="https://github.com/polang233/cursor-language-pack/releases/latest"><img alt="version" src="https://img.shields.io/github/v/release/polang233/cursor-language-pack?label=version&color=1f6feb" /></a>
</p>

| Settings in Simplified Chinese | Settings in English |
| --- | --- |
| ![Simplified Chinese](https://raw.githubusercontent.com/polang233/cursor-language-pack/main/media/settings-zh.png) | ![English](https://raw.githubusercontent.com/polang233/cursor-language-pack/main/media/settings-en.png) |

![Agent sidebar in Simplified Chinese](https://raw.githubusercontent.com/polang233/cursor-language-pack/main/media/agents-zh.png)

## Command-line installation

Node.js 22+ is recommended; the minimum is 18.17. Quit Grok Build / Cursor completely first.

```bash
npx @polang233/cursor-language-pack@latest
```

The default command is `install`. It installs the language pack and translates text in the app files. Each npm version includes its matching VSIX, so users do not need to download or build the source. To switch languages or specify the install directory:

```bash
npx @polang233/cursor-language-pack@latest --locale=zh-cn
npx @polang233/cursor-language-pack@latest --locale=zh-tw
npx @polang233/cursor-language-pack@latest --locale=ja
npx @polang233/cursor-language-pack@latest --dir="path/to/install"
```

| Subcommand | Purpose |
| --- | --- |
| `preview` | Preview changes |
| `status` | Report the current state |
| `restore` | Restore only the app files |

Japanese system languages select `ja`, TW/HK/MO or zh-Hant select `zh-tw`, and other system languages select `zh-cn`. Override this with `--locale`. Use `--dir` to select the installation directory, or select `Grok Build.app` or `Cursor.app` on macOS.

Reopen Grok Build / Cursor after installation. Switch extensions and display language inside the app; `restore` does not uninstall the extension or reset the display language.

Successful installs retain backups for the current build and two recent builds. Use `--keep-backups=N` to set the total. Incomplete recovery records are kept separately. `status` checks for running app processes; restore reports when only older build records exist.

Test the source entry point from the repository. See [npm maintenance](npm.md) for preparation:

```bash
node bin/cli.mjs preview --locale=zh-tw
```

## Extension installation

1. Uninstall other language packs to avoid conflicts with the official VS Code language packs.
2. Search Extensions for **Cursor Language Pack**, **Grok Build** or **汉化**, or download a VSIX from [GitHub Releases](https://github.com/polang233/cursor-language-pack/releases) and use **Extensions: Install from VSIX…**.
3. Run **Language Pack: Select Display Language**, choose Simplified Chinese, Traditional Chinese or Japanese, then quit Grok Build / Cursor completely and reopen it.

The extension id remains `polang233.cursor-language-pack`. The setting `cursorLanguagePack.language` also accepts `auto`, `zh-cn`, `zh-tw`, `ja` and `en`; restart after changing it. Translating some text compiled into the app requires the command-line installation above.

The translations cover the editor and workbench in Grok Build (formerly Cursor) **3.32.24 and 3.32.25**. The new Agents Window uses the app’s own language resources.

## Development and license

[Maintenance and source tests](npm.md) · [Publishing](publishing.md) · [Architecture](architecture.md) · [Contributing](CONTRIBUTING.md)

MIT. Workbench translations come from [microsoft/vscode-loc](https://github.com/microsoft/vscode-loc); see [NOTICE](../NOTICE). A community project, unaffiliated with Anysphere or Microsoft.
