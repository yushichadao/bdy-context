# 運用マニュアル

[简体中文](https://github.com/yushichadao/bdy-context/blob/main/README.md) · [English](https://github.com/yushichadao/bdy-context/blob/main/README_en.md) · [日本語](https://github.com/yushichadao/bdy-context/blob/main/README_ja.md) · [Español](https://github.com/yushichadao/bdy-context/blob/main/README_es.md) · [Français](https://github.com/yushichadao/bdy-context/blob/main/README_fr.md) · [Deutsch](https://github.com/yushichadao/bdy-context/blob/main/README_de.md) · [Русский](https://github.com/yushichadao/bdy-context/blob/main/README_ru.md) · [Português](https://github.com/yushichadao/bdy-context/blob/main/README_pt.md)

本文は実際のコードに基づき、起動、常駐、停止、トラブルシューティング、収集、クレジット資格情報、システムで開く、の各機序を説明します。これらに関する唯一の権威ある出所です。製品の能力は [README_ja.md](../README_ja.md)、原版との差異は [DIFFERENCES_ja.md](./DIFFERENCES_ja.md)、境界の成因は [EDGE-CASES_ja.md](./EDGE-CASES_ja.md) を参照してください。


## 2026-12-05 変更点

- 更新チェック：`bin/lib/update-check.mjs` はまず自前のダウンロード ページ `cub3d-editor.cn/bdy-context/` からバージョンを読み、不可なら GitHub releases/latest にフォールバックします。API タイムアウトは再試行し、その後リリース ページに降格します。失敗時も手動更新の導線を表示します。
- 保活と権限：5 つの `.bat` を CRLF と `chcp 65001` に統一し、起動時に管理者権限を確認して昇格を要求、拒否時はアクセス拒否を明確に表示します。`bin/lib/autostart.mjs` は `keepalive.vbs` を BOM 付き UTF-16LE で書き、`schtasks` 出力を GBK として解釈するため日本語・中国語パスで 80070002 が出ません。Cookie 復号の子プロセスに `windowsHide` を追加し、PowerShell の繰り返しポップアップも解消しました。
- クレジットとセッション：CodeBuddy セッションは `rawUsage.credit` から実際の消費を合計し、無料枠の `original_credit` は 0 として記録します。ユーザー本文は `system-reminder` 終了タグ後のテキストを認識し「最後のメッセージ」プレビューが復活しました。`bin/lib/live-credits.py` は `WorkBuddy-app.exe`、`WorkBuddy.exe`、`CodeBuddy CN` をスキャンします。修正済みデータは `collect --full` で詳細キャッシュを再構築すれば即座に再現できます。

## 権限要件

Windows では 5 つの `.bat` スクリプトすべてを管理者として実行する必要があります。常駐用のタスク登録に管理者権限が必要なためです。ダブルクリック時に権限を確認し、必要なら昇格を要求しますので UAC で承認してください。拒否すると `install` と `keepalive on` はアクセス拒否を返しますが、`open` で手動起動は可能です。中国語 Windows の `schtasks.exe` 出力は GBK として解釈され、文字化けせずに表示されます。

## 起動

### 一括起動

```bash
"$SKILL_DIR/bin/runtime/node.exe" "$SKILL_DIR/bin/cli.mjs" open --days 365 --limit 600
```

Windows では `打开看板.bat` を直接ダブルクリックできます。`open` は次の順序で処理します：

1. `.bdy-stopped` を削除し、前回の `stop` が残した停止意向をクリアします。
2. `app/data/live-index.json` または `dist/web/index.html` が欠けている場合にのみ、収集とビルドを同期的に 1 回実行します。ビルド済み成果物がある場合は再ビルドしません。
3. 再利用判定：状態ファイルのポートが一致し、記録された pid が生存し、そのポートの `/ping` が `service==='bdy-context'` を返す。3 つすべてを満たす場合はブラウザーを開いて戻ります。
4. そうでない場合はシステムに空いているポートを割り当てさせ、detached 方式で `_serve-daemon` を起動します。`stdio:'ignore'` と `unref()` を使用します。
5. 8 秒間、200ms ごとに生死確認を行い、タイムアウトした場合は `serve --port` に切り替えてエラーを確認するよう通知します。
6. `.bdy-server.json` を書き込み、システムの既定ブラウザーを開き、監視プロセスが存在することを確認します。

リリース パッケージには空のスタブ データのみが含まれます。初回起動時に本機のセッションとクレジットを収集します。既に本機スナップショットがある場合はそれを再利用し、サービス稼働中は transcript の変化に応じて差分更新します。

### コマンド一覧

| コマンド | 動作 |
| --- | --- |
| `open` | 収集、バックグラウンドでのサービス起動、ブラウザー起動を一括実行。既定コマンド。 |
| `serve --port 4178` | フォアグラウンド サービス。ブロックして実行。IDE プレビューとトラブルシューティングに適する。 |
| `status` | サービス、ポート、常駐、スナップショット時刻、クレジット照合状態を読み取り専用でチェック。収集・ビルド・起動・書き込みは行わない。 |
| `collect` | データのみを収集。サービス起動やビルドは行わない。 |
| `build` | フロントエンドのみを `dist/web` に再ビルド。 |
| `all` | 収集とビルドを実行し、静的入口のパスを出力。 |
| `stop` | バックグラウンド サービスを停止するが、タスク スケジューラのタスクは保持。 |
| `install --target both\|workbuddy\|codebuddy\|project` | ネイティブ スキルとしてインストール。 |
| `uninstall --target both` | インストール済みのコピー、コマンド、タスク スケジューラのタスク、実行時ファイルを削除。 |
| `keepalive on\|off\|status` | Windows タスク スケジューラによる常駐を管理。 |

共通パラメーター：`--days 365`、`--limit 600`、`--max-steps 400`、`--session ID`、`--project PATH`、`--port 4178`。ポータブル パッケージのコマンドはすべて `bin/runtime/node.exe` で実行され、システム PATH に依存しません。クレジット アシスタントは `bin/runtime/python/python.exe` で実行されます。

未知のコマンドは `all` 分岐に落ちなくなり、有効なコマンド一覧を出力して終了コード 2 で終了します。収集が行われるのは明示的に `all` または `collect` を実行したときだけであり、トラブルシューティングではまず `status` を使用してください。

## 常駐

Windows の常駐にはタスク スケジューラのタスク `bdy-context-keepalive` を使用します。タスクは Task Scheduler サービスによって保持され、ログイン時にトリガーされ、`wscript` を介して隠しモードの監視プロセスを起動します。端末や AI セッションのプロセス ツリーにはぶら下がりません。`install` がタスクを登録し、`keepalive on` は再登録して即座に 1 回実行し、旧「スタートアップ」フォルダーの開始項目を退役させます。`keepalive off` はタスクを削除してサービスを停止します。

監視プロセスは 60 秒ごとにチェックを実行します：孤立検出、停止意向、ping による生死確認、外部ポートの占有判定、必要に応じたサービスの再構築と 8 秒間の確認待ち。単一インスタンス ロックを持ち、`codeVersion` フィンガープリントでディスク上のコード変化を検出します。古いサービスは次のラウンドで自動的に再構築され、手動で再起動する必要はありません。

タスクの登録に失敗した場合、CLI が理由を出力します。よくある原因は、現在のユーザーの権限不足または組織ポリシーによる `schtasks.exe` / `wscript.exe` の禁止です。この場合でもダッシュボードは `open` で手動起動できますが、ログイン時の自動起動はありません。タスク スケジューラ サービスが無効、ユーザーが未ログイン、セキュリティ ソフトウェアによるブロックの場合も常駐は失效し、本プロジェクトは任意のコンピューターでの絶対的な常駐を約束しません。

`keepalive status` は JSON を出力します。フィールドには `scheduledTask`、`scheduledTaskName`、`autostart`、`autostartPath`、`guard`、`guardPid`、`service`、`port` が含まれます。`bin/keepalive.vbs` はインストール時に生成される起動ラッパーで、ソースコードには属しません。`stop` はサービスのみを停止してタスクを保持します。`keepalive off` で初めて常駐監視を完全に停止します。

## 実行時ファイル

| ファイル | 意味と書き込みのタイミング |
| --- | --- |
| `.bdy-server.json` | `{pid, port, lastOpen}`。`open` またはデーモン再起動後に書き込み、`stop` で削除。 |
| `.bdy-stopped` | `stop` がタイムスタンプを書き込み、`open` が削除。デーモンが読むとそのラウンドは黙って待機。 |
| `.bdy-guard.pid` | 監視プロセスが自身の pid を書き込み、終了時に削除。 |
| `.bdy-guard.log` | 再起動の成功、失敗、ポート占有の記録を追記。 |
| `.bdy-roots.json` | 収集時に書き込まれる履歴ルート ディレクトリ。上限 400 件。一度きりの `--roots` はディスクに残さない。 |
| `session-roots.txt` | ユーザーが明示的に追加したセッション ディレクトリ。1 行に 1 つ、`#` で始まる行はコメント。形式は `session-roots.example.txt` を参照。 |

これらのファイルはすべて `.gitignore` で除外され、公開リポジトリには入りません。`uninstall` はサービスの実行時ファイルを削除しますが、スキル外の解析キャッシュ `~/.workbuddy/cache/bdy-context-analysis-v2` は保持し、再インストール後に全量解析をやり直さなくて済むようにします。

## データ収集

収集器は同一プロセス内で WorkBuddy JSONL と CodeBuddy セッションを順番に実行し、結果を一時ファイルに原子的に書き込んでから rename します。個々の transcript の解析に失敗した場合はそのファイルをスキップするだけで、収集全体は中断しません。

ルート ディレクトリの検出は `bin/lib/transcript.mjs` に集約され、5 種類の情報源が同じ正規化と重複排除を共有します：製品設定ディレクトリ、設定内のワークスペース、セッション データベースの cwd、本機の履歴メモリ、ユーザーの明示的な設定。環境変数は既定ディレクトリより優先されます。セッション データベースは読み取り専用で、cwd の数を制限し、`.workbuddy/sessions`、`.codebuddy/sessions`、`.codebuddy/logs` のみを追加してディスク全体を検索しません。収集のたびに自動解析したルート ディレクトリを `.bdy-roots.json` に書き込み、設定を変更した後も古い位置がスキャンされます。製品が古いキャッシュ ディレクトリを記録しない場合、ユーザーがスキルをインストールする前に設定を変更し、製品が痕跡を残さなければ、古いディレクトリは自動復元できません。明示的な設定は `session-roots.txt` に 1 行 1 ディレクトリで書き、`~` に対応します。`BDY_CONTEXT_ROOTS` と `--roots` は `path.delimiter` で区切ります。`open`、`serve`、`collect`、バックグラウンド監視は同じルート ディレクトリのセットを読み込みます。出力ファイルは transcript の絶対パスで特定され、出力ディレクトリの設定項目はありません。

解析キャッシュはセッション ファイルのバイト オフセットで末尾を追記し、未変更のセッションはキャッシュにヒットします。サービスは dirty フラグと 15 秒のスロットルで差分収集し、ファイル監視は 1.5 秒のデバウンスを行います。収集サブプロセスには 180 秒のタイムアウトと stage 停滞検出があります。手動リフレッシュ ボタンは `--full` による全量再スキャンであり、通常のリフレッシュ手段には適しません。

ページの初回表示では、まず `/live` の `tier=base` 軽量インデックスを取得してマウントし、バックグラウンドで詳細を補います。通常のポーリングは 10 秒ごとです。本機サービスがない場合は空の殻のまま維持し、偽のデータを表示しません。詳細は session ごとに `app/data/details/` から遅延読み込みます。子 Agent が多いセッションに切り替えた場合、詳細が届くまで明確な読み込み通知を表示します。

## 停止

`stop` は次の順序で実行します：

1. `.bdy-guard.pid` の pid を使って監視プロセスに SIGTERM を送り、その後 pid ファイルを削除します。
2. `.bdy-server.json` の pid を使ってサービスに SIGTERM を送り、その後状態ファイルを削除します。
3. `.bdy-stopped` を書き込み、残った監視プロセスを次の `open` がクリアするまで黙って待機させます。
4. 停止したポートを出力します。

`stop` はタスク スケジューラのタスク、ログ、キャッシュ、静的ファイルを削除しません。常駐監視を完全に停止するには `keepalive off`、インストール済みのコピーを削除するには `uninstall` を使用します。`stop` は pid のみでプロセスを殺し、プロセス ツリーをたどりません。

## システムで開く

ダッシュボード内のファイルやディレクトリをクリックすると、ローカルの `/api/dsh-context/open` にリクエストします：

- ディレクトリは `explorer.exe` に渡します。隠しウィンドウ パラメーターは使いません。使うとエクスプローラーのウィンドウが見えなくなるためです。
- 先頭 8KB を sniff してテキストと判定されたファイルは `notepad.exe` に渡します。関連付けられたプログラムがない可能性のある `.md`、`.ts`、`.jsx`、`.json`、`.css` などが対象です。
- バイナリやメディア ファイルはシステムの既定プログラムに渡します。
- パスが存在しない場合は明確に失敗を返し、フロントエンドがユーザーに通知します。黙って別の場所に飛ばすことはありません。

添付ファイルのアドレスは `searchParams` によるデコードを 1 回だけ行うため、`&`、`%`、`+` を含むパスも正しく復元できます。この機能は本機でのみ有効で、Web デプロイには備わっていません。

## クレジット資格情報

クレジットは通貨ではありません。履歴消費は常に本機 `workbuddy.db` の `session_usage.credit_json` から取得し、`conversationRequestId` ごとにリクエストへ帰属させます。ログインには依存しません。残高は `POST /billing/meter/get-user-resource-summary` から取得し、`loadCredits()` の実際の優先順位は次のとおりです：

1. `WORKBUDDY_CREDITS_JSON`：クレジット明細を直接指定。最優先。
2. デスクトップ アプリのリアルタイム token：Windows では同梱の Python ランタイム `bin/runtime/python/python.exe` が `bin/lib/live-credits.py` を実行し、動作中の WorkBuddy プロセスのメモリから現在のアカウント token を読み取り、今回の照会のみに使用してディスクに残しません。スクリプトは `/console/accounts` から実際の uid を解析して同一人物チェックに使用し、`/realms/copilot` + `aud=account` の token を優先して選択し、スキャンとリクエストを 2 段の予算に分けます。同梱ランタイムが欠落している場合にのみ旧版の `live-credits.exe` にフォールバックします。この経路にはアカウント識別子がないため、インターフェースでは「未照合」として扱います。
3. 明示的な資格情報：`WORKBUDDY_ACCESS_TOKEN` / `CODEBUDDY_ACCESS_TOKEN`、または `WORKBUDDY_COOKIE` / `WORKBUDDY_COOKIE_FILE`。エンタープライズ アカウントでは `WORKBUDDY_ENTERPRISE_ID` を追加できます。
4. 保存済みの実際の API スナップショット。`api:` 由来で `balanceKnown:true` の場合のみ採用し、リアルタイムではないと明記します。
5. 本機データベースの実際の消費。残高は「利用不可」としてマークします。
6. データがまったくない場合は「利用不可」と表示します。

同一人物チェックはマシンではなくアカウント単位で行います。両側のアカウントを SHA-256 キーに変換し、下 4 桁のみを残します。キーが異なる場合は残高と本機消費を並べて表示しません。同じアカウントで別のマシンなら実際のスナップショットを再利用でき、別のアカウントが同じマシンにログインした場合は再利用を拒否します。古いキーのないスナップショットはすべて拒否します。失敗した 1 回のリフレッシュで既存の実際のスナップショットが上書きされることはありません。実際の API レスポンスのみがリアルタイム由来として書き込まれます。

`WORKBUDDY_NO_AUTO_CREDENTIALS=1` は、プロセス メモリの token とブラウザー Cookie の自動読み取りを同時に無効にします。インターフェースのアドレスは `WORKBUDDY_ENDPOINT` で上書きできます。これら 2 つの自動資格情報経路はユーザーの知情が必要なセンシティブな実装であり、制約と無効化の方法は [SECURITY_ja.md](../SECURITY_ja.md) と [COMPLIANCE_ja.md](../COMPLIANCE_ja.md) を参照してください。

## トラブルシューティング

| 現象 | 処理 |
| --- | --- |
| ポートが占有されている | `open` が自動的に別ポートに切り替えます。`status` で実際のポートを確認し、`.bdy-guard.log` に外部占有の記録がないか見てください。 |
| サービスが起動しない | 端末で `serve --port 4178` を実行してエラーを直接確認してください。 |
| ページが空の殻またはセッションがない | `open` または `serve` 経由で開いているか確認してください。静的ファイル サーバーではありません。初回は収集の完了を待つ必要があります。 |
| 古いディレクトリのセッションが漏れる | `.bdy-roots.json` にそのディレクトリが含まれているか確認してください。スキルのインストール前に変更された製品設定は記録されないため、`session-roots.txt` への記述か `--roots` の指定が必要です。 |
| 残高を利用できない | 未ログインまたは自動資格情報が無効な場合の想定される格下げです。環境変数で手動指定できます。履歴消費には影響しません。 |
| タスク スケジューラのタスクが登録されない | CLI が出力した理由を確認してください。権限不足やポリシーで無効な場合は手動起動のみ可能です。 |
| ファイルをクリックしても反応しない | パスが存在するか確認してください。純テキストはメモ帳、バイナリはシステムの既定プログラムに渡されるはずです。 |
| 常駐させたくない | `stop` でサービスを停止し、`keepalive off` でタスク スケジューラのタスクを削除します。 |

その他の履歴上の境界、成因、落とし所は [EDGE-CASES_ja.md](./EDGE-CASES_ja.md) を参照してください。
