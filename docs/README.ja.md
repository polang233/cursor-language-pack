# Cursor Language Pack

Cursor（Grok Build）の日本語・簡体字中国語・繁体字中国語の言語パックです。エディターに加え、設定やエージェント画面を翻訳します。

実行前に Grok Build / Cursor を完全に終了し、インストール後に起動し直してください。Node.js 22 以降を推奨します。最低バージョンは 18.17 です。

次のコマンドで日本語をインストールできます。

```bash
npx @polang233/cursor-language-pack@latest --locale=ja
```

引数を省略すると、システムの表示言語から選びます。日本語は `ja`、中国語の繁体字は `zh-tw`、それ以外は `zh-cn` です。`--locale=ja`、`--locale=zh-cn`、`--locale=zh-tw` で指定できます。アプリを更新した後は、同じコマンドを再実行してください。

- `preview`：変更内容を確認
- `status`：適用状況を確認
- `restore`：アプリのファイルを復元
- `--dir="インストール先"`：インストール先を指定。macOS では `Grok Build.app` または `Cursor.app` を指定できます。

インストール成功後は、現在のバージョンと直近 2 バージョンのバックアップを保持します。`--keep-backups=N` で合計数を変更できます。復元が未完了の記録は追加で保持します。`status` は実行中のアプリも確認します。

拡張機能の ID は `polang233.cursor-language-pack` です。言語設定と拡張機能は `restore` の対象外です。拡張機能だけを入れた場合、プログラムに直接書かれた英語の翻訳にはコマンドの実行が必要です。

Grok Build（旧 Cursor）3.32.24 と 3.32.25 のエディターとワークベンチに対応しています。新しい Agents Window にはアプリ独自の言語リソースが使われます。AI の回答言語は、表示言語とは別に Rules で設定できます。

[简体中文](../README.md) · [English](README.en.md) · [ソースコード](https://github.com/polang233/cursor-language-pack)
