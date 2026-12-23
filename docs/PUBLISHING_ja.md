# GitHub リリース準備

[简体中文](https://github.com/yushichadao/bdy-context/blob/main/README.md) · [English](https://github.com/yushichadao/bdy-context/blob/main/README_en.md) · [日本語](https://github.com/yushichadao/bdy-context/blob/main/README_ja.md) · [Español](https://github.com/yushichadao/bdy-context/blob/main/README_es.md) · [Français](https://github.com/yushichadao/bdy-context/blob/main/README_fr.md) · [Deutsch](https://github.com/yushichadao/bdy-context/blob/main/README_de.md) · [Русский](https://github.com/yushichadao/bdy-context/blob/main/README_ru.md) · [Português](https://github.com/yushichadao/bdy-context/blob/main/README_pt.md)

本文はリリース前の唯一のチェックリストであり、`upstream/` ツリー ハッシュの権威ある出所でもあります。他のドキュメントがこの値に言及するときはすべてここを指し、複数の箇所で数字が食い違うのを防ぎます。リポジトリ URL は https://github.com/yushichadao/bdy-context 、ライセンスは Apache-2.0 です。アップストリームの身分と署名義務は [UPSTREAM_ja.md](./UPSTREAM_ja.md)、コンプライアンスのレッドラインは [COMPLIANCE_ja.md](../COMPLIANCE_ja.md) を参照してください。


## 現在の状態

| 項目 | 状態 |
| --- | --- |
| Git | ローカル リポジトリを初期化済みで連続したコミット履歴がある。リモートは origin / https://github.com/yushichadao/bdy-context.git |
| ブランチ | ローカルでは main を使用。リリース時に `git push -u origin main` |
| バージョン | 唯一の情報源は `package.json` の `version`。UI バッジとドキュメントはそこから派生し、本文に書き込まない |
| サポート範囲 | Windows + WorkBuddy / WorkBuddy Code。クロスプラットフォームを主張しない |
| セッション データ | `app/data/` が追跡するのは `sessions.js` の空の実行時シェルのみ。live-index、credits、details はない |
| ビルド成果物 | `dist/web/assets/` はリポジトリに入れず、`npm run build` で生成する。ポータブル Release には現在の bundle を同梱する必要がある |
| 内蔵ランタイム | `bin/runtime/node.exe` と `NODE-LICENSE`、および `bin/runtime/python/` の縮小 Python ランタイムはリポジトリで追跡され、Release でも提供される |
| アップストリーム スナップショット | 217 個のソース ファイル（制御された更新によるタイムライン操作ファイルを含む）と `LICENSE`。ツリー ハッシュは下記を参照 |
| 常駐 | Windows タスク スケジューラによる実装でコードは完了。実際の登録はユーザー権限に依存し、任意のコンピューターでの絶対的な常駐は約束しない |

本リポジトリの `upstream/` ツリー ハッシュは「相対パス + ファイル内容」で算出されます：`b4c651d49ba4843256549ebb8faba615c19c9eba5c8c44f5e04dee850643b1e2`。このスナップショットは dsh-context プロジェクトのソースで構成され、タイムライン操作ファイルは今後の制御された更新によるもの（EDGE-CASES_ja.md を参照）であるため、いかなる単一のアップストリーム tag ともバイト単位で一致しません。3 か所のインストール ディレクトリとポータブル パッケージは互いに一致しているべきです。検証コマンド：

```bash
python - <<'PY'
from pathlib import Path
import hashlib
root = Path('upstream')
files = sorted(
    [p for p in root.rglob('*') if p.is_file() and p.name != 'LICENSE'],
    key=lambda p: p.relative_to(root).as_posix(),
)
h = hashlib.sha256()
for p in files:
    h.update(p.relative_to(root).as_posix().encode('utf-8'))
    h.update(p.read_bytes())
print(len(files), h.hexdigest())
PY
```

期待される出力は `217 b4c651d49ba4843256549ebb8faba615c19c9eba5c8c44f5e04dee850643b1e2` です。

プロジェクト バージョンは 0.99.0、スキル パッケージは 0.99.0 です。Release v0.99.0 には現在 2 つの添付があります：ポータブル パッケージ `bdy-context-v0.99.0.zip`（SHA-256 `08324adeb25ac04ae7f85b100771e6351714c782fffd72117d1c6f011cecfe58`）とスキル パッケージ `bdy-context-skill-bootstrap-v0.99.0.zip`（SHA-256 `fcb769ca78588ba9e9839dcec06175934deea8f0eafd5cb6e789c513cdac3ca6`）です。両ダウンロードは 2 つのランディング ページ、8 言語の README、Release 本文に記載され、インストーラーの期待ハッシュも新しいポータブル パッケージに同期済みです。パッケージ内の 12.5 の実質変更は `bin/lib/transcript.mjs`（クレジット基準、最後のメッセージ）、`bin/lib/update-check.mjs`（2 ソース）、`bin/lib/autostart.mjs`（VBS エンコーディング）、`bin/lib/browser-cookie.mjs`（ウィンドウ非表示）、`bin/lib/live-credits.py`（プロセス名）、`upstream/client/styles/stats.css`（疑問符 1px）、`bin/cli.mjs`（`--full` 強制再構築）にあります。 同日、編隊タスクの親子対応・担当者・状態、空フィルター時の誤ロード、子セッション名の表示、上流ブランド残存と重複ボタンも修正し、カードを内容に合わせて縮小した。 12.23 にアップストリーム v0.99.0 へ同期し、対外名を WorkBuddy Code に統一、writeAtomic の一時ファイル名へ連番を追加して rename 競合を解消した。ポータブル パッケージとスキル パッケージはともに 0.99.0 で、ランディング ページとインストーラーのハッシュも同期済み。


## リポジトリと Release の境界

公開リポジトリは小さく、クリーンで、再構築可能であるべきですが、インストール不要に必要なランタイムは自前で持っています：

- ソース、`upstream/` スナップショット、`shims/`、`app/`、`bin/`、`adapters/`、`docs/`、`dist/web/index.html`、静的ロゴを追跡します。
- `bin/runtime/node.exe` と `bin/runtime/NODE-LICENSE`、および `bin/runtime/python/` 配下の縮小 Python ランタイム（`python.exe`、コア DLL、標準ライブラリの閉包、pywin32 拡張、`python314._pth`、ライセンス）を追跡します。ソースをダウンロードすれば Node や Python を別途インストールせずに直接実行できます。
- 5 つの Windows バッチ スクリプトを追跡します：`打开看板.bat`、`停止看板.bat`、`开启保活.bat`、`关闭保活.bat`、`安装技能.bat`。
- `node_modules/` は追跡しません。
- `app/data/live-index.json`、`base-index.json`、`sessions.json`、`credits.json`、`details/`、`*.tmp-*` は追跡しません。
- `.bdy-server.json`、`.bdy-guard.pid`、`.bdy-guard.log`、`.bdy-stopped`、`.bdy-roots.json`、`session-roots.txt`、`bin/keepalive.vbs` は追跡しません。
- `dist/web/assets/` は追跡しませんが、`dist/web/index.html` と静的ロゴは保持します。

ポータブル Release パッケージは、リポジトリの内容に加えて以下を含みます：

- ビルド済み `dist/web/assets/`。`index.html` が現在参照するメイン JS / CSS と Shiki 言語パックのみを残し、過去のビルドの古い bundle を残しません。
- 空のスタブ `app/data/`。誰かの実際のセッションやクレジット スナップショットを含めてはなりません。

ソースからフロントエンドを再構築します：

```bash
npm install
npm run build
```

ビルドは `dist/web/` にのみ書き込み、`upstream/` は変更しません。フロントエンドのソースを変更した場合は、再ビルドしてはじめてポータブル パッケージに反映されます。

## リリース前チェック

### ライセンスと署名

- [ ] ルートの `LICENSE` が Apache-2.0 全文で、著作権行に `Copyright 2025 bowenliang123 (dsh-context)` と `Copyright 2026 yushichadao (bdy-context)` の両方が含まれる。
- [ ] `upstream/LICENSE` がそのままで、`Copyright 2025 bowenliang123` を含む。
- [ ] [NOTICE_ja.md](../NOTICE_ja.md) にアップストリームの帰属と適応レイヤーの変更が記載されている。
- [ ] プラグイン情報カードと設定ページに原作者の署名とアップストリーム リポジトリのリンクが引き続き表示され、frontmatter の表示フィールドが変更されていない。
- [ ] 文言が「dsh-context プロジェクト移植版」に統一され、公式な認可や推薦を主張していない。
- [ ] 広告法の最上級表現を使わず、無許可の Tencent buddy 美術素材も使用していない。

### バージョンと成果物

- [ ] バージョン番号は `package.json` の `version` でのみ更新し、`SKILL.md` frontmatter と UI バッジが一致している。本文に具体的なバージョンを書き込まず、アップストリーム リリースと同期している。
- [ ] `dist/web/index.html` が参照する JS / CSS がポータブル パッケージに存在し、メイン bundle が動的 import する Shiki 言語パックも揃っている。
- [ ] ポータブル パッケージの `dist/web/assets/` に現在の成果物のみがあり、リスト外の古い `index-*.js` / `index-*.css` が削除されている。
- [ ] `npm run build` の transform ヒット統計がすべて非零で、必須リストに欠落がなく、ビルド エラーがない。
- [ ] `bin/cli.mjs status` が読み取り専用で返し、インデックス ファイルの mtime が変わらない。未知のコマンドはエラー終了し、収集をトリガーしない。
- [ ] `bin/runtime/node.exe` と `bin/runtime/python/python.exe` がパッケージ内にあり、後者が PATH、PYTHONHOME、PYTHONPATH を空にした環境で `win32api`、`ssl` を import し、`live-credits.py` を実行して UTF-8 を出力できる。
- [ ] アップストリームのツリー ハッシュが本文と一致している。
- [ ] `git status --short` にセッション データ、Token、Cookie、tmp ファイル、`node_modules`、本機のディレクトリ設定がない。

### プライバシーと境界

- [ ] 実際のセッション本文、クレジット明細、Cookie、Token、ブラウザー データベースを含まない。
- [ ] [SECURITY_ja.md](../SECURITY_ja.md) と [COMPLIANCE_ja.md](../COMPLIANCE_ja.md) が 2 つの自動資格情報経路と無効化スイッチをありのまま説明している。
- [ ] README がデータは本機でのみ処理され、唯一の外向きリクエストは残高の読み取り専用照会であることを明記している。
- [ ] タスク スケジューラの登録に失敗した場合は理由を出力し、常駐が有効と偽らず、任意のコンピューターでの絶対的な常駐も約束しない。

### ドキュメントの整合性

- [ ] 旧版の入口、旧版のリスト高さ、旧版の公開境界、「アップストリーム UI は完全に未変更」といった記述がすべて消えている。
- [ ] ドキュメントが Windows + WorkBuddy / WorkBuddy Code のみに対応すると明記している。
- [ ] ドキュメントが初回実行時に本機データの収集が必要であることを明記している。
- [ ] 10 のドキュメントの相対リンクがすべて解決できる。

## プッシュ手順

```bash
git status --short
git add -A
git commit -m "docs: prepare repository for GitHub release"
git remote -v                 # 应看到 origin / yushichadao/bdy-context.git
git push -u origin main
```

Release を打つときはポータブル ディレクトリを zip に圧縮してアップロードし、リリース ノートに以下を明記します：

- 本プロジェクトは Apache-2.0、アップストリーム dsh-context プロジェクトは Apache-2.0、作者は bowenliang123。
- データは本機でのみ処理され、唯一の外向きリクエストはクレジット残高の照会。
- 自動資格情報の読み取りは `WORKBUDDY_NO_AUTO_CREDENTIALS=1` で無効化できる。
- 初回起動時に本機セッションを収集し、リリース パッケージには誰のスナップショットも含まない。
- 常駐は Windows タスク スケジューラの登録権限に依存し、失敗してもダッシュボードは手動で開ける。

## 今後のメンテナンス

アップストリームをアップグレードするときは、まず [UPSTREAM_ja.md](./UPSTREAM_ja.md) に従ってビルド時 transform の照合を検証し、それからページごとに成果物を比較します。セキュリティやプライバシーの報告を受けた場合は [SECURITY_ja.md](../SECURITY_ja.md) の手順で処理し、まず [COMPLIANCE_ja.md](../COMPLIANCE_ja.md) の機能レッドラインと照らし合わせてください。
