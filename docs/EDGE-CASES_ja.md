# エッジケースと解決策の総表

[简体中文](https://github.com/yushichadao/bdy-context/blob/main/README.md) · [English](https://github.com/yushichadao/bdy-context/blob/main/README_en.md) · [日本語](https://github.com/yushichadao/bdy-context/blob/main/README_ja.md) · [Español](https://github.com/yushichadao/bdy-context/blob/main/README_es.md) · [Français](https://github.com/yushichadao/bdy-context/blob/main/README_fr.md) · [Deutsch](https://github.com/yushichadao/bdy-context/blob/main/README_de.md) · [Русский](https://github.com/yushichadao/bdy-context/blob/main/README_ru.md) · [Português](https://github.com/yushichadao/bdy-context/blob/main/README_pt.md)

本文はエッジケースの総表です。すでに遭遇し解決した問題、および明示的に非コミットと宣言した部分のみを扱い、「現象 / 原因 / 処理方法 / 落とし所」の順で列挙します。差異の対照は [DIFFERENCES_ja.md](./DIFFERENCES_ja.md)、動作機序は [OPERATIONS_ja.md](./OPERATIONS_ja.md)、検証の口径は [PUBLISHING_ja.md](./PUBLISHING_ja.md) を参照してください。

校正日：2026-12-05。適応バージョンは `package.json` を参照してください。

## 一、実行環境と配布

| エッジケース | 原因 | 解決策 | 落とし所 |
| --- | --- | --- | --- |
| 対象マシンに Node、npm、Python、node_modules が入っていない | ポータブル パッケージはすぐに使える必要がある | Node 22 と縮小 Python 3.14 を内蔵し、システム PATH を読まず、レジストリも書かない。日常動作に node_modules は不要 | `bin/runtime/node.exe`、`bin/runtime/python/` |
| 内蔵 Python がネイティブ依存 DLL が足りず起動しない | `_ctypes` に libffi、`_ssl` に libcrypto/libssl が必要 | libffi-8、libcrypto-3-x64、libssl-3-x64、zlib1、sqlite3 をまとめて同梱 | `bin/runtime/python/DLLs/` |
| `python314._pth` の `import` 行が無視されてエラーになる | この形式はパスのみを認識し、import を実行しない | import 行を削除し、代わりに `sitecustomize.py` で pywin32_bootstrap を起動 | `bin/runtime/python/` |
| クレジット アシスタントの中文出力が Node 側で文字化けする | 内蔵 Python が既定で GBK で stdout に書き込む | スクリプト内で `sys.stdout.reconfigure(encoding='utf-8')`、呼び出し側でも `PYTHONIOENCODING=utf-8` を渡す | `live-credits.py`、`credits.mjs` |
| 数回実行するとパッケージが 31MB から 34MB に増える | Python が `__pycache__` を書き込む | 呼び出し時に `PYTHONDONTWRITEBYTECODE=1` を設定し、`.gitignore` でキャッシュを除外 | `credits.mjs`、`.gitignore` |
| 内蔵ランタイムが欠落している | ユーザーが不完全なディレクトリを手に入れた | システム Python、さらに旧版 `live-credits.exe` へフォールバック。exe にはアカウント識別子がなく、UI では「未照合」として扱う | `credits.mjs` |
| 常駐ラッパー スクリプトに本機の絶対パスが含まれ、別のコンピューターでは誤指向する | スクリプト内容にインストール ディレクトリがハードコードされていた | `writeLauncherVbs()` がタスク登録時に現在の `process.execPath` と ROOT から動的に生成し、パッケージには入れない | `bin/lib/autostart.mjs` |
| ビルドを重ねるとポータブル パッケージに古い hash の JS/CSS が残る | ビルドがディレクトリを消去しない | ビルド終了時に `index.html` とメイン bundle の動的 import からホワイトリストを作り、リスト外の古い成果物を 1 つずつ削除。Shiki 言語パックは参照があれば保持 | `vite.config.mjs`、PUBLISHING チェックリスト |
| アップストリーム更新後にビルド時 transform が黙って失効する | transform が文字列と正規表現による照合に依存 | 27 本の transform がヒット数を一括記録し、ビルド終了時に必須リストと照合、ヒット 0 は即エラー。`upstream/` はバイト単位で変更しない | `vite.config.mjs`、UPSTREAM |
| macOS、Linux、純ブラウザー デプロイ | コード パスが Windows プロセス、レジストリ風ディレクトリ、システム プログラムに依存 | 明示的に非対応とし、クロスプラットフォームを装わない | README サポート範囲 |

- 更新チェックが誤ってオフラインと報告: GitHub API の単回 6 秒タイムアウトが脆弱だった; 1 回再試行し releases/latest ページに降格、自前ソースも追加; `bin/lib/update-check.mjs`


## 二、起動、サービス、常駐

| エッジケース | 原因 | 解決策 | 落とし所 |
| --- | --- | --- | --- |
| 静的ファイル サーバーで開くと空の殻しか見えない | 全データが `/api/dsh-context/*` を通り、静的サーバーにはこのルートがない | `open` または `serve` からローカル サービスを起動する必要がある | README、OPERATIONS トラブルシューティング表 |
| ポートが占有されている | 他のプログラムが 4178 を使用 | システムが空きポートを割り当てる。`keepalive status` で実際のポートを確認し、`.bdy-guard.log` で外部占有を判断 | `bin/cli.mjs`、監視 |
| サービスが起動しない | フォアグラウンドではエラーが見えない | 端末で `serve --port 4178` を実行して例外を直接露出 | OPERATIONS トラブルシューティング表 |
| `open` を繰り返して複数のサービスが起動した | 再利用判定がなかった | 状態ファイルのポート一致、pid 生存、`/ping` が `service==='bdy-context'` を返す、の 3 つをすべて満たす場合のみ再利用 | `bin/cli.mjs` |
| 起動後ブラウザーにページがなかなか出ない | サービスが生死確認ウィンドウより遅く起動する | 8 秒間 200ms ごとに確認し、タイムアウトで `serve --port` によるエラー確認を通知 | `bin/cli.mjs` |
| サービスが強制終了やクラッシュで落ちた | プロセスが消えた | 監視が 60 秒ごとにチェックし、必要なら再構築して 8 秒待って確認。`stdio:'ignore'` と `unref()` で端末にぶら下がらない | `bin/guard.mjs` |
| ディスク上のコードは更新されたが古いサービスが動いている | プロセスが古いコードを読み込んでいる | `codeVersion` フィンガープリントで変化を検出し、次のラウンドで自動再構築。手動再起動不要 | `bin/guard.mjs` |
| 複数の監視プロセスが同時に動く | 重複登録や手動起動 | 単一インスタンス ロックで監視を 1 つだけに保つ | `bin/guard.mjs` |
| 旧「スタートアップ」フォルダーの開始項目と新しいタスク スケジューラのタスクが重複 | 過去バージョンの残骸 | `keepalive on` のときに旧開始項目を自動退役 | `bin/lib/autostart.mjs` |
| タスク スケジューラのタスク登録に失敗 | 権限不足、会社ポリシーが `schtasks.exe` や `wscript.exe` を禁止、タスク スケジューラ サービスが無効、ユーザー未ログイン、セキュリティ ソフトウェアのブロック | CLI が具体的な理由を出力。ダッシュボードは手動 `open` が可能で、常駐が有効と偽らない | `bin/lib/autostart.mjs`、各ドキュメント |
| ユーザーが常駐を望まない | 常駐は能動的に登録する機能 | `stop` はサービスのみ停止してタスクを保持。`keepalive off` でタスクを削除してサービスを停止 | README、OPERATIONS |
| `stop` 後に残った監視が再びサービスを起動する | 監視が古い状態を読んだ | `stop` が `.bdy-stopped` を書き込み監視をそのラウンド静默に。次の `open` がフラグをクリア | `bin/cli.mjs`、`bin/guard.mjs` |
| 任意のコンピューターで絶対的に常駐する | 外部の権限とポリシーが支配する | 明示的に非コミットとし、登録失敗時にありのまま出力することだけを約束 | SECURITY、README |
| 更新バッジが永遠に点かない | アップストリーム クライアントには `/version` チェックと updatePill があるが、ポータブル パッケージのローカル サービスにはそのルートがなく、shim が `updateAvailable:false` をハードコードしていた | サーバー側に `/version` を追加し、Node 内蔵 https で releases latest を照会、1 時間キャッシュ。shim はサーバーに転送し、静的スナップショット モードでも実行可能な更新通知を表示 | `bin/lib/update-check.mjs`、`bin/cli.mjs`、`app/api-shim.js` |
| バッジに `vv0.99.0` と表示される | アップストリームの updatePill が自ら `v` を補うため、インターフェースが `v` 付き tag を返すと二重接頭辞になる | サーバーは純粋な数字のバージョン番号を出力し、クライアントのデコード時に先頭の `v` をさらに 1 回剥がす。ネットワーク、キャッシュ、失敗時の格下げの 3 経路すべてで正規化 | `bin/lib/update-check.mjs`、`vite.config.mjs` |
| GitHub に到達できない | 更新チェックが GitHub releases API に依存し、VM や内部ネットワークから接続できないことがある | サーバーが `failed=true` と `note` を返し、バッジが「更新チェック失敗」と表示して経路を提示：WorkBuddy または WorkBuddy Code の会話でスキルの更新を依頼できる。GitHub のリリースページを開いて手動ダウンロードも可能 | `bin/lib/update-check.mjs`、`vite.config.mjs`、`app/api-shim.js` |
| 更新通知が通知だけでインストールしない | ポータブル パッケージ内にローカルのプラグイン マーケットがなく、自リポジトリがまだ releases を公開していない | チェックとバッジ リンクを `yushichadao/bdy-context` の releases latest に統一。未公開時は偽のバージョンを表示せず、ダウンロードもローカル ファイルの置換もしない | `bin/lib/update-check.mjs`、`vite.config.mjs` |
| 自リポジトリにバージョンがないのに `v0.99.0` と表示される | 自リポジトリに切り替えた後、本機キャッシュにアップストリーム dsh-context の `latest=0.99.0` が残っていた。古いキャッシュはリポジトリ出所を記録せず、404 格下げ経路で再利用され続けた | キャッシュに `repo` フィールドを書き込み、読み取り時にリポジトリが一致しなければ無効化。404 未公開時はキャッシュを削除し、古い latest を再利用せず、`updateAvailable:false` かつ `failed:false` を返してバッジを非表示に | `bin/lib/update-check.mjs` |
| バッジをクリックしても GitHub に飛ばない | アップストリームの `openPluginSettings` が宿主の `openBundle` に命中し、`<a>` リンクを `preventDefault` していた | ビルド時にこのクリック傍受を削除し、バッジが GitHub のリリース ページを直接開く | `vite.config.mjs`、`app/main.jsx` |
| 制御された更新のアップストリーム タイムラインが未同期 | アップストリーム 0.87.2/0.99.0 はホイール ズーム、常駐スクロール バー、タイムライン アニメーションの再再生を追加したが、本移植版はクリーンなアップストリームではなく、多数のビルド時書き換えと WorkBuddy クレジットのカスタマイズがあるため、パッケージ全体を上書きできない | `wheel.ts`、`timelineZoom.ts`、`overscroll.ts`、`tip.tsx`、2 つのタイムライン コンポーネント、`timelineChart.css` のみを取得。各言語は `timeline.overviewTip`/`zoomReset` だけをマージする。`overviewPanel.tsx`、残高コンポーネントと文言はローカルを維持し、2 出所のドロップダウンを避ける | `upstream/client/`、`dist/web/` |

- 日本語・中国語パスのタスクが 80070002 を報告: VBS が BOM なし UTF-8 で書かれ、WSH が ANSI として解釈してパスを壊す; BOM 付き UTF-16LE で書き込む; `bin/lib/autostart.mjs`

- タスク登録失敗時のメッセージが文字化け: 中国語 Windows の `schtasks` は GBK を出力するが UTF-8 として解釈していた; Buffer を GBK として読みアクセス拒否を正規化; `bin/lib/autostart.mjs`

- PowerShell が繰り返しポップアップ: Cookie 復号の子プロセスがウィンドウを隠していなかった; 子プロセスに `windowsHide: true` を追加; `bin/lib/browser-cookie.mjs`


## 三、セッション ディレクトリと出力ファイル

| エッジケース | 原因 | 解決策 | 落とし所 |
| --- | --- | --- | --- |
| ユーザーが会話ディレクトリを既定以外に置いた | 製品設定とワークスペースが変わる | 5 種類の情報源を一元的に検出：設定ディレクトリの環境変数、`app-config.json` の `defaultWorkspacePath`、セッション データベースの cwd、`.bdy-roots.json` の履歴、ユーザーの明示的な設定 | `bin/lib/transcript.mjs` |
| ユーザーがキャッシュ ディレクトリを変更した | 製品が古いパスを保存しないことがある | 収集ごとに自動解析したルート ディレクトリを `.bdy-roots.json` に書き込み、上限 400 件、古い位置もスキャンを継続 | `bin/lib/transcript.mjs` |
| スキル インストール前に変更され、製品が痕跡を残さない | 古いパスが本機にまったく記録されず、プログラムが知る術がない | 自動復元は不可能。ユーザーが `session-roots.txt` を書くか、一度だけ `--roots` を指定する必要がある | README、OPERATIONS トラブルシューティング表 |
| 一度きりの `--roots` が履歴を汚染する | 一時ディレクトリが長期的にスキャンされるべきでない | `--roots` はディスクに残さず、自動解析されたディレクトリだけが履歴メモリに入る | `bin/collect.mjs` |
| ディスク全体の検索が遅く、越権の恐れもある | ディレクトリ検出を推測に頼るべきでない | 読み取り専用かつ cwd 数を制限し、`.workbuddy/sessions`、`.codebuddy/sessions`、`.codebuddy/logs` のみを追加 | `bin/lib/transcript.mjs` |
| ユーザーが出力ファイルを好きな場所に置く | 出力パスがプロジェクト内にない | transcript のファイル操作の絶対パスで特定し、出力ディレクトリ設定項目を設けない | README |
| 本機の私人パスがコミットされる | 履歴ディレクトリ設定にセンシティブなパスを含む可能性 | `.bdy-roots.json`、`session-roots.txt` を `.gitignore` に入れ、リポジトリに含めない | `.gitignore` |
| セッション データベースが読み取り専用で cwd が異常に多い | スキャンを遅くし越権を避けるため | cwd 数を制限し、読み取り専用で開く | `bin/lib/transcript.mjs` |

## 四、収集とデータ整合性

| エッジケース | 原因 | 解決策 | 落とし所 |
| --- | --- | --- | --- |
| 初回起動時にスナップショットがない | リリース パッケージには空のスタブしかない | `open` 内で収集を 1 回同期実行してからサービスを起動 | `bin/cli.mjs` |
| 大会話の解析が遅い | 毎回最初から解析するコストが高い | バイト オフセットでキャッシュを追記し、未変更セッションはヒットさせる | `~/.workbuddy/cache/bdy-context-analysis-v2` |
| 個々の transcript の解析に失敗 | ファイルが壊れている | そのファイルをスキップし、収集全体は中断しない | `bin/collect.mjs` |
| 収集サブプロセスが固まる | ファイル異常や停止 | 180 秒タイムアウトと stage 停滞検出 | `bin/collect.mjs` |
| 書き込み途中のクラッシュで半端なスナップショットができる | 直接上書きすると古いデータが壊れる | 結果を一時ファイルに書いてから原子的に rename | `bin/collect.mjs` |
| セッションがまだ増えている | 一度きりのスナップショットは陳腐化する | dirty フラグと 15 秒スロットルで差分収集、ファイル監視は 1.5 秒デバウンス | サービスと watcher |
| ユーザーが手動リフレッシュを頻繁に押す | 手動経路が全量再スキャンである | `--full` が通常リフレッシュに不向きであることを明記し、自動経路が差分であることを示す | DIFFERENCES 既知項 |
| 子 Agent セッションが重複したりアンカーが衝突したりする | 親子がそれぞれ番号を振るとぶつかる | 子 Agent を親セッションに統合し、連続して重複しない seq 空間を使う | `bin/collect.mjs` |
| 初回表示が完全スナップショット待ちで遅い | 詳細データが多い | `/live` がまず `tier=base` 軽量インデックスを返し、バックグラウンドで詳細を補い、10 秒ごとにポーリング | フロントエンド、`bin/cli.mjs` |
| 詳細到着前に空白期間ができる | 遅延読み込みに途中状態がある | ビルド時 transform で明確な読み込み通知に変更 | `vite.config.mjs` |
| サービスやデータがない | 静的な殻や空アカウント | 空の殻を維持し実際の状態を保持して、偽データを表示しない | `app/api-shim.js` |
| アップストリームがサーバー側 delta を要求する | 本プロジェクトにサーバー側の差分情報源がない | `delta` を常に null で返し、アップストリームをローカル スナップショット差分にフォールバックさせる | DIFFERENCES 既知項 |
| 事業者の数値と再構成値が混同される | 2 つの口径の出所が異なる | セッション ファイルに保存済みの prompt/output を実際値として個別表示し、事業者に要求しない。約 4 文字 ≈ 1 token と固定オーバーヘッドで再構成した構成項目は推定と明示 | README |
| フッターに DeepSeek Harness tokenMeter と書かれている | アップストリーム i18n の `footer` 原文が内蔵 tokenMeter と事業者報告を説明しており、本移植版のデータ ソースと一致しない。ビルド時に書き換えていなかった | `native-token-footer-transform` を追加し、8 言語すべてをローカルの固定密度推定とセッション保存済み使用量に書き換え。README も同じ口径に同期 | `vite.config.mjs`、`README.md` |
| WorkBuddy のアーカイブ セッションを認識できない | アーカイブ セッションの本文 JSONL は `~/.workbuddy/projects` 配下で通常どおり収集されるが、「アーカイブ済み」状態はセッション データベースの `status='archived'` にしかなく、ダッシュボードは `archived:false`、アーカイブ数 0、「アーカイブのみ表示」が空を返すようハードコードしていた | 収集時にデータベースを読み取り専用で照会してアーカイブ id の集合を取得し、`toTimeline` がセッションに `archived` フラグを付与。shim がフラグで絞り込みとカウントを行い、概要カードに「アーカイブ済み」を表示 | `bin/lib/transcript.mjs`、`bin/collect.mjs`、`app/api-shim.js` |
| アーカイブが 6 件なのに 2 件と表示される | 概要の既定時間ウィンドウが直近 30 日で、アップストリームが `archivedScoped` を「アーカイブを含む N 件」のサブタイトルとして扱っていた。6 件のうち 2 件だけがそのウィンドウに該当し、状態自体は正しかった | アーカイブ数を全アーカイブ セッション数に変更し、ウィンドウ内の件数は `archivedInRange` として保持。「アーカイブのみ表示」が既定時間ウィンドウで切られないようにし、明示的に選んだ日付やカレンダーは引き続き有効 | `app/api-shim.js` の `rowMatchesScope`、`summaryValue` |

- セッション カードの最後のメッセージが空: ユーザー本文は `system-reminder` の終了タグの後ろにあり、旧ロジックは `user_query` しか認識しなかった; 終了タグ後の本文を認識し `lastUser` を出力; `bin/lib/transcript.mjs`、`bin/collect.mjs`

- 修正済みデータが古い値のまま: 詳細キャッシュが無効化されていなかった; `collect --full` で詳細キャッシュを強制再構築; `bin/cli.mjs`


## 五、インターフェース、幾何、システム操作

| エッジケース | 原因 | 解決策 | 落とし所 |
| --- | --- | --- | --- |
| 長いリストがカードを押し破り、ページ分割器が追い出される | アップストリーム コンポーネント自身の高さ戦略 | `vh` 固定ビューポート、内部スクロール、同行 flex stretch。余った高さをリストのビューポートが吸収 | `app/shell.css` |
| ページ分割器とリスト下端の間が空きすぎる | カードの高さがページ分割器に押し上げられる | ページ分割器をカード下部に密着させ、リストとの間は 6px だけ。`margin-top:0` | `app/shell.css` |
| ブラウザー列とタイムラインの下部が揃わない | 2 列のカード構造が異なる | フロントエンドが両者の bottom 差を読み取って CSS 変数に書き込み、カード構造変更後に再確認 | `app/main.jsx` |
| ページ下部から上へスクロールすると繰り返し最下部に戻る | Chromium のスクロール アンカーが仮想リストの scrollTop 補正と重なる | CSS でスクロール コンテナに `overflow-anchor:none` を設定。ビルド時 transform でアンカー補正を force リフレッシュ時のみに制限 | `app/shell.css`、`vite.config.mjs`、2 か所の dist |
| タイムライン詳細に不要な横スクロール バーと縦スクロール バーが出る | 宿主レイヤーが `.lc-detail` に 168px の高さ上限を付けており、`overflow-y:auto` が `overflow-x` を auto と計算させ、要約行の負のマージンが横方向のはみ出しを生んでいた | 高さ上限を外して詳細を自然に展開。内容は単行の要約と凡例で高さに上限がある | `app/shell.css`、2 か所の dist |
| ズーム時にカクつく | ResizeObserver の自己励起 | タイムライン カードのみを監視し、rAF でスロットル | `app/main.jsx` |
| 日をまたぐ長時間セッションの時間が読みにくい | ネイティブ形式だと `94d` のようになる | タイムスタンプをブラウザー言語でローカライズし、アクティブ時間は無限 `H:MM:SS`、30 分超のアイドルは除外 | `app/main.jsx` |
| Token の口径で結果と呼び出しの占有が見えない | アップストリームの toolCalls 区分 | toolResults と toolCalls の 2 行に分割 | `app/main.jsx` |
| コンテキスト積み上げバーの合計がウィンドウ全体の量と一致しない | 分類のスケール方法が一貫しない | 5 類を最大剰余法でスケール | `app/main.jsx` |
| 軌跡ページの入口が失効 | アップストリームが宿主機能に依存 | ページ全体を削除し、bundle に入口の残骸を残さない | `vite.config.mjs` |
| プロンプト前後接尾辞の設定が効かない | WorkBuddy/WorkBuddy Code に対応する宿主インターフェースがない | 設定項目を 8 言語から削除し、ビルド時に該当キーを整理。アップストリーム ソースは変更しない | `app/main.jsx`、`vite.config.mjs` |
| カレンダー ポップアップがスクロールと共に漂う | portal が body にぶら下がっていた | トリガーの横に固定される inline panel に変更 | `app/main.jsx` |
| `.md` などの拡張子をクリックしても反応しない | システムが隠れた「プログラムを選択」ダイアログを出す | 先頭 8KB を sniff し、純テキストは `notepad.exe` に渡す | `bin/cli.mjs` |
| フォルダー ウィンドウが見えない | `windowsHide:true` が explorer まで隠していた | ディレクトリを開くときは隠しウィンドウ パラメーターを渡さない | `bin/cli.mjs` |
| `&`、`%`、`+` を含む添付パスが切れる | URL が二重にデコードされる | 添付アドレスは `searchParams.get('path')` による 1 層のデコードのみ | `bin/cli.mjs` |
| パスが存在しないのに黙って飛ぶ | フロントエンドでは判定できない | 明確に失敗を返してユーザーに通知 | `bin/cli.mjs`、`app/main.jsx` |
| 8 言語の文言が欠落 | 新しい説明が同期されていない | 追加したキーは 8 言語辞書すべてに補う | `app/main.jsx` |
| プラグイン情報が通常の変更で歪む | frontmatter の表示フィールドが敏感 | 通常の UI 変更に伴って調整せず、署名とアップストリーム リンクを保持 | `SKILL.md`、adapters、COMPLIANCE |

## 六、クレジット、アカウント、同一人物チェック

| エッジケース | 原因 | 解決策 | 落とし所 |
| --- | --- | --- | --- |
| ブラウザーが WorkBuddy に未ログイン | 残高インターフェースがログイン状態を取得できない | 由来に応じてスナップショットやローカル記録に格下げし、由来と「未ログイン」を明記して、空欄で推測させない | `credits.mjs`、設定ページの説明 |
| デスクトップはログイン済みだがブラウザーは未ログイン | 2 つのログイン状態は互いに独立 | デスクトップ プロセスの token 経路ならリアルタイム残高を取得でき、ブラウザーの影響を受けない | `credits.mjs` |
| クレジット インターフェースの 401 がタイムアウトと誤報告される | 補助スクリプトが HTTPError を飲み込んで出力せず、外側の deadline が先に発火 | 補助スクリプトは構造化エラー（ステータス コードと非センシティブな宣言）のみを出力し、収集器が実際の理由を保持してログと設定ページの説明に書き込む | `live-credits.py`、`credits.mjs`、`collect.mjs` |
| VM に WorkBuddy しかないのに `app_type=codebuddy` の token が来る | 2 つのデスクトップ クライアントが同じ Keycloak クライアント識別子を共有しており、これでは資格情報の出所を判定できない。この token 自体は有効で、実測では同じ token にデスクトップ UA を付けるとインターフェースが 200 を返す | `aud/app_type` で JWT を事前選別せず、失効していない token をすべて集め、宣言ごとに重複排除してから順に試す。エラー要約で各宣言の分布を返す | `live-credits.py`、`credits.mjs` |
| メモリ内の token が有効なのに 401/403 が返る | APISIX ゲートウェイが `User-Agent` でデスクトップ クライアントを識別する。UA が欠けると Bearer が正しくても 403、`X-User-Id` が欠けると 401 を返す | 補助スクリプトが `User-Agent: WorkBuddy/1.0`（実測で通過）と `X-User-Id` を固定で付与。パスは `/v2` なしの `/billing/meter/get-user-resource-summary` を使用 | `live-credits.py` |
| 別マシンでは全 token が 401 なのに、元のマシンでは同じコードが成功する | デスクトップ クライアントの `X-User-Id` は JWT の `sub` ではなく、`GET /console/accounts` が返す `account.uid`（リクエスト インターセプターが注入）に由来する。元のマシンでは両者が偶然一致し、VM では一致しないため毎回誤ったユーザー id を送っていた | 同じ token でまず `/console/accounts` を呼んで実際の uid（個人アカウントを優先）を取得し、それを `X-User-Id` に使用。このインターフェースが 401/403 を返す token はリクエストを 1 回節約するためスキップ。ネットワークや解析の失敗時にのみ JWT の `sub` にフォールバック。成功とエラーの要約の両方で uid の出所を返し、効いているか診断可能に | `live-credits.py` |
| デスクトップ Electron の Cookie ストアを読み取り専用で読めない | WorkBuddy の実行中に `app/session/Network/Cookies` が排他ロックされ、そのマシンでは Edge/Chrome のパスが存在しない | 既存の格下げを維持し、残高を捏造しない。ログに試した資格情報の種類を明記し、「種類が違う」のか「資格情報がない」のかを区別できるように | `browser-cookie.mjs`、`live-credits.py` |
| 1 台に複数アカウント | token、ブラウザー Cookie、ローカル データベースが別人に属する可能性 | 両側のアカウントを SHA-256 キーに変換し、下 4 桁のみ残す。キーが違えば残高と本機消費を並べず、理由を明記し、本機の他アカウントの消費は除外 | `credits.mjs` の `attachIdentity` |
| 1 アカウントで複数台（クラウドを含む） | ローカル データベースはこのマシンしか記録しない | 文言を「本機累計消費」に変更し、他のデバイスとクラウドは含まないと明記 | 8 言語辞書 |
| 残高と本機消費が別人 | 強い照合が通らない | `history` を削除し、`localOnly` と明確な理由に書き換え、絶対に紐付けない | `credits.mjs` |
| スナップショットにアカウント識別子がない | 古いスナップショットの再利用時に照合できない | スナップショットにはキーと下 4 桁のみを保存。古いスナップショットに照合フィールドがなければ「未照合」として扱い、消費を並べない | `credits.mjs`、フロントエンド互換 |
| バックグラウンド ポーリング後、同一人物状態が same から mismatch に変わりアカウント末尾が消える | キャッシュ ヒット時の再照合でハッシュ キーのみを渡し、スナップショットの `account.tail` を一緒に渡していなかったため末尾が空になった。キーも一致しなければ mismatch と表示される | キャッシュ経路とスナップショット経路の両方で `account.key` と `account.tail` を `attachIdentity` に一緒に渡す。キーがヒットした場合は末尾が欠けていれば本機記録の末尾で補い、本当に不一致なら両側の末尾を表示 | `credits.mjs`、`bin/collect.mjs` |
| 「クレジット インターフェースのタイムアウト」と報告されるがゲートウェイは 401 を返していた | 補助スクリプトが 1 回 12s、最大 40 回試行し、約 7s のメモリ スキャンを重ねて Node 収集器の 20s deadline を超過し、プロセスが殺される前に構造化エラーを出力できなかった | 補助スクリプトが 14s の総予算、1 リクエスト 4s かつ残予算以内を自律管理し、予算切れなら早期停止。エラー要約でスキャンと総所要時間、予算状況を返し、ログに時間配分を直接表示 | `live-credits.py`、`credits.mjs` |
| 遅いマシンでスキャン予算が早く切れ、token が有効なのに全て 401 になる | 10 プロセスの全量スキャンに約 18.6s。旧ロジックは 9s でスキャンし 12 個掴んだ時点で終了し、正規表現上限 1500 文字が約 1658 文字の実際の token を切断し、外側の 20s deadline が内部の 30s タイムアウトより短かった。token の種類、期限切れ、uid の誤りが原因ではない | スキャン予算 9→25s、リクエスト 5→8s。正規表現を 4000 に緩めて `%` も許可し、12 個での早期終了を削除。token を `/realms/copilot` + `aud=account` で優先並べ替え。外側 deadline 20→42s、内部タイムアウト 30→38s（`cli.mjs` の明示値も同期変更）。errors が空でも構造化 scan エラーを出力 | `live-credits.py`、`collect.mjs`、`credits.mjs`、`bin/cli.mjs` |
| 1 回の失敗リフレッシュでページのクレジットがゼロになる | 401/タイムアウト後 `loadCredits` が remaining=0、balanceKnown=false の格下げオブジェクトを返し、`collect` が無条件に `credits.json` と `live-index.json` へ書き込んで有効な実際のスナップショットを上書きしていた。ダッシュボードは live-index のみを読むためクレジットがゼロになった | 格下げ結果が有効スナップショットを上書きしないように変更。本機スナップショットは `api:snapshot` として再利用し、元の値と updatedAt を保持してリアルタイムではないと明記。実際の API レスポンスのみをリアルタイム由来として書き込む | `credits.mjs` の `reuseSnapshot`、`collect.mjs` の `loadCreditsCached` |
| 同じアカウントの別マシンが拒否され、別アカウントの同じマシンが許可される | machineKey が「マシン」を身分として扱っていた。クローン パッケージは別マシンでキーが異なり自分の残高も読めない。逆に同じマシンでアカウントを切り替えるとキーが同じで前のアカウントの残高を冒用していた | スナップショットの身分をアカウントに変更。`sessions.user_id`（現セッション優先、次に最近アクティブ、さらに `storage/user-<uid>` にフォールバック）からキーを導出し、スナップショットの `account.key` が現在のアカウント キーと一致する必要がある。同アカウントの別マシンは再利用可、別アカウントの同一マシンは拒否、古いキーのないスナップショットはすべて拒否 | `credits.mjs` の `currentAccountId`/`snapshotBelongsHere`、`reuseSnapshot`、`collect.mjs` |
| スナップショットの再利用がリアルタイム データとして装われる | 旧ロジックがスナップショット再利用時に `api:desktop-live` の origin 文言（「リアルタイム データ」）を流用し、残高が今取得したものか数時間前のものか利用者が判別できなかった | 再利用は一律 `api:snapshot` と明記し、「本機で最後に正常取得したクレジット スナップショット（リアルタイムではない）」を表示してスナップショット時刻を優先。`balanceKnown` は true を維持するが由来は正直に表現 | `credits.mjs`、`app/main.jsx`、2 か所の dist |
| CLI のリアルタイム上書きが照合を迂回する | overlay が本機の全消費を無条件に history へ書き戻していた | `overlayLiveSpend` とキャッシュ ヒット分岐の両方で `attachIdentity` を再利用 | `bin/cli.mjs` |
| データがまったくない | 未ログイン、資格情報なし、ローカル データベースなし | 「残高を利用できません」と表示し、数字を捏造しない | `credits.mjs` |
| クラウドにデスクトップ プロセスもローカル データベースもない | 明示的な設定にしか頼れない | 取得できなければ利用可能なクレジット データがないと明記 | `credits.mjs` |
| 自動資格情報はセンシティブな実装 | 通常の資格情報入力画面をバイパス | 2 経路とも SECURITY/COMPLIANCE に記載し、`WORKBUDDY_NO_AUTO_CREDENTIALS=1` でワンクリック無効化を提供 | SECURITY、COMPLIANCE |
| クレジットが通貨として扱われる | 単位の意味が異なる | クレジットであることを明記し、DeepSeek のモデル価格で bdy の費用数値を説明しない | README、DIFFERENCES |
| トラブルシューティングで誤ったコマンドを打ち収集が走る | 未知のパラメーターが `all` 分岐に落ちていた | 読み取り専用の `status` を追加し、未知のパラメーターは即エラー終了として暗黙の収集を止めた | `bin/cli.mjs` |

- WorkBuddy Code クレジットが低すぎる（36.20）: 各ターンで最大のモデル呼び出しのみを採用し、同ターンの再試行や追加呼び出しを漏らしていた; 全呼び出しの `rawUsage.credit` を合計; `bin/lib/transcript.mjs`

- WorkBuddy Code クレジットが高すぎる（724.32）: 無料枠の `original_credit` は割引前の参考値だが、公式サイトでは 0 と記録される; `original_credit` を 0 として記録し、実際の消費に含めない; `bin/lib/transcript.mjs`


## 七、コンプライアンス、署名、リリース

| エッジケース | 原因 | 解決策 | 落とし所 |
| --- | --- | --- | --- |
| 本機のセッション、ファイル、資格情報が外部に出る | プライバシーのレッドライン | 解析と表示はすべて本機。唯一の外向きはクレジット残高の読み取り専用照会で、サービスはループバックのみをリッスン | SECURITY、COMPLIANCE |
| Token/Cookie がディスクやログに残る | センシティブな資格情報を保持しない | token は今回の照会のみに使用し、ディスクにもログにも残さず、外部にも出さない | `live-credits.py`、`browser-cookie.mjs` |
| 本プロジェクトと無関係なブラウザー サイトを読み書きする | 越権アクセス | workbuddy.cn ドメインの Cookie のみに一致し、読み取りのみで書き戻さない | `browser-cookie.mjs` |
| 隠蔽された常駐やシステム コンポーネントへの偽装 | コンプライアンスのレッドライン | タスク スケジューラのタスクは明示的に登録し、失敗時は理由を出力。`keepalive off` で完全削除可能 | `autostart.mjs`、COMPLIANCE |
| アップストリーム ソースを変更して著作権を回避 | Apache-2.0 の署名義務 | `upstream/` をバイト単位で保持し、変更は宿主レイヤー、shims、ビルド時 transform に置く | NOTICE、UPSTREAM |
| クジラ娘と Tencent buddy のイメージ | 前者はアップストリーム Apache-2.0 由来、後者の著作権は Tencent に帰属 | クジラ娘を保持して出所を明記し、buddy の美術素材は使用しない | COMPLIANCE、NOTICE |
| 広告法の最上級表現と誇張した宣伝 | アップストリームの表現を流用すると失真する | WorkBuddy/WorkBuddy Code の実際の身分で記述し、アップストリームの推薦文言をコピーしない | README、COMPLIANCE |
| 強い伝染性ライセンスのサードパーティ プラグイン | コンプライアンス リスク | 移植前に拒否チェックリストで審査し、通過したものだけを移植 | COMPLIANCE |
| 実際のセッションやクレジット スナップショットが公開リポジトリに入る | 配布パッケージが誤って共有される可能性 | `.gitignore` で `app/data/` の実際データ、実行時ファイル、ディレクトリ設定を除外し、リリース前に 1 項ずつ確認 | `.gitignore`、PUBLISHING |
| ポータブル パッケージとリポジトリの境界が曖昧 | ソースは小さく、ポータブル パッケージは完全に | リポジトリはソース、アップストリーム スナップショット、2 セットのランタイム、空のスタブを保持。ポータブル パッケージにはさらにビルド済み bundle を同梱 | README、PUBLISHING |
| ドキュメントに古い口径が残る | 変更を重ねると陳腐化しやすい | 10 のドキュメントを全体書き換えしてコードへ 1 項ずつ監査し、リリース チェックリストで再確認 | PUBLISHING ドキュメント整合性 |

## 非コミットと既知の非等価

以下は「解決済みのエッジケース」ではなく、明示的に提供しない、あるいは保証できない部分です。ドキュメントや UI で既に備えていると説明してはなりません：

1. システム プロンプトの前後接尾辞は効かず、設定項目は削除済み。
2. `delta` は常に null で、サーバー側の差分ではない。
3. 手動強制リフレッシュは全量スキャンで、頻繁なクリックには向かない。
4. 内蔵 Python は固定バージョンの標準ライブラリ スナップショットであり、Python のマイナー バージョンを上げる場合は依存の閉包を再確認する必要がある。
5. ブラウザー列とタイムラインの下部揃えは JS による CSS 変数書き込みに依存し、カード構造の変化には再確認が必要。
6. タスク スケジューラの登録は Windows 権限に依存し、任意のコンピューターでの絶対的な常駐は保証しない。
7. スキルのインストール前に変更され、製品が痕跡を残さなかった古いセッション ディレクトリは自動復元できない。
8. クレジットは通貨ではなく、本機累計にはクラウドや他のデバイスは含まれない。
9. システムのファイルを開く機能は本機でのみ有効で、Web デプロイにはこの能力がない。
10. macOS、Linux、純ブラウザー デプロイは非対応。

結論：新しい状況がエッジケースかどうかは、UI に現在のアカウントや現在のマシンに属さないデータを表示させていないか、本機データを本機の外へ出していないか、ランタイムの入っていないマシンでパッケージが起動しなくなるか、の 3 点で判断します。3 つすべて問題なければ、通常の機能として扱います。
