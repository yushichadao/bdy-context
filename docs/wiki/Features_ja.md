# ダッシュボードの機能
[简体中文](https://github.com/yushichadao/bdy-context/blob/main/README.md) · [English](https://github.com/yushichadao/bdy-context/blob/main/README_en.md) · [日本語](https://github.com/yushichadao/bdy-context/blob/main/README_ja.md) · [Español](https://github.com/yushichadao/bdy-context/blob/main/README_es.md) · [Français](https://github.com/yushichadao/bdy-context/blob/main/README_fr.md) · [Deutsch](https://github.com/yushichadao/bdy-context/blob/main/README_de.md) · [Русский](https://github.com/yushichadao/bdy-context/blob/main/README_ru.md) · [Português](https://github.com/yushichadao/bdy-context/blob/main/README_pt.md)

| カード | 答える問い |
| --- | --- |
| コンテキスト統計 / Token 統計 | あるセッションがどれだけのコンテキストを使ったか。システム プロンプト、ツール定義、ユーザー メッセージ、注入された内容、アシスタントの返信、ツール結果がそれぞれどれだけを占めるか。 |
| 現在のコンテキスト | 今この瞬間モデル ウィンドウに何があるか。積み上げバーがウィンドウ全体に対する各項目の占有率を表示します。 |
| コンテキスト タイムライン | 各リクエストでウィンドウがどれだけ増えたか、圧縮・剪定・スキル注入・モデル切り替えがどの段階で起きたか。 |
| コンテキスト ブラウザー | 任意のステップの原文。ツール引数、ツール結果、アシスタントの返信を展開して確認できます。 |
| イベント / ファイル活動 / コマンド実行 | Agent がどのファイルを読み書きし、どのコマンドを実行し、結果がどうだったか。 |
| 編隊と洞察 | 現在の Agent と親・子 Agent の関係。複数のセッションをまとめて見たときコンテキストがどう変化するか。 |

## 細部の読み方

- ダッシュボード内で WorkBuddy、WorkBuddy Code、または両方を合算して表示を切り替えられます。
- セッションのタイトルとパスは transcript の実際の値から取得され、Windows のバックスラッシュはそのまま保持されます。
- 子 Agent は独立的なセッションとしては表示されませんが、タイムライン、統計、編隊ビューには完全に保持されます。
- 長いリストは 1 ページ 50 件です。リスト領域はビューポートの高さに固定して内部スクロールし、ページャーはカードの下端に配置されます。
- タイムスタンプはブラウザーの言語に合わせて地域化され、稼働時間は無限大の `H:MM:SS` で表されます。30 分以上アイドルの時間は数えません。
- タイムラインはホイールでのズームと幅へのフィットに対応しています。

インターフェースの細部の経緯はリポジトリの `docs/DIFFERENCES.md` を参照してください。

[Wiki ホーム](Home) に戻る。
