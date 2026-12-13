# Cursor Language Pack

## Grok Build では日本語と簡体字中国語を選べます

Cursor は Grok Build に名称が変わりました。[バージョン 3.33 の更新情報](https://grok.com/product/build/changelog)では対応言語の追加が案内されています。**3.34.14** では **Settings → General → Language** から **日本語** または **简体中文** を選べます。この画面の翻訳に言語パックは不要です。

![Grok Build 3.34.14 の言語設定で簡体字中国語を選択した例](https://raw.githubusercontent.com/polang233/cursor-language-pack/main/media/grok-build-language.png)

この言語パックが役に立ったら、ぜひ[ほかのプロジェクト](https://github.com/polang233?tab=repositories)もご覧ください。気に入ったものがあれば、スターで応援していただけるとうれしいです！

## 新しい Agents Window に繁体字中国語を追加する

Grok Build を完全に終了してから `npx @polang233/cursor-language-pack@latest preview --agents`、`npx @polang233/cursor-language-pack@latest install --agents` の順に実行します。再起動後、**Settings → General → Language → 繁體中文** を選択します。OpenCC で簡体字のリソースを変換し、元の簡体字も残します。

状態の確認には `npx @polang233/cursor-language-pack@latest status --agents` を使います。更新前に内蔵言語に戻してアプリを終了し、`npx @polang233/cursor-language-pack@latest restore --agents` を実行してください。Windows 版 Grok Build 3.34.14 では再起動後も繁体字中国語の設定が保持されることを確認しました。

![繁体字中国語を選択した例](https://raw.githubusercontent.com/polang233/cursor-language-pack/main/media/grok-build-zh-tw.png)

## 旧版 Cursor とエディター用の言語パック

以下はエディターとワークベンチ向けの手順です。新しい Agents Window には上記の `--agents` を使用してください。

実行前に Grok Build / Cursor を完全に終了し、インストール後に起動し直してください。Node.js 22 以降を推奨します。最低バージョンは 18.17 です。

次のコマンドで日本語をインストールできます。

```bash
npx @polang233/cursor-language-pack@latest --locale=ja
```

引数を省略すると、システムの表示言語から選びます。日本語は `ja`、中国語の繁体字は `zh-tw`、それ以外は `zh-cn` です。`--locale=ja`、`--locale=zh-cn`、`--locale=zh-tw` で指定できます。

- `preview`：変更内容を確認
- `status`：適用状況を確認
- `restore`：アプリのファイルを復元
- `--dir="インストール先"`：インストール先を指定。macOS では `Grok Build.app` または `Cursor.app` を指定できます。

インストール成功後は、現在のバージョンと直近 2 バージョンのバックアップを保持します。`--keep-backups=N` で合計数を変更できます。復元が未完了の記録は追加で保持します。`status` は実行中のアプリも確認します。

拡張機能の ID は `polang233.cursor-language-pack` です。言語設定と拡張機能は `restore` の対象外です。拡張機能だけを入れた場合、プログラムに直接書かれた英語の翻訳にはコマンドの実行が必要です。

Grok Build（旧 Cursor）3.32.24 と 3.32.25 のエディターとワークベンチに対応しています。新しい Agents Window にはアプリ独自の言語リソースが使われます。AI の回答言語は、表示言語とは別に Rules で設定できます。

[简体中文](../README.md) · [English](README.en.md) · [ソースコード](https://github.com/polang233/cursor-language-pack)
