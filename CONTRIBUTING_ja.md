# コントリビューション ガイド

[简体中文](https://github.com/yushichadao/bdy-context/blob/main/README.md) · [English](https://github.com/yushichadao/bdy-context/blob/main/README_en.md) · [日本語](https://github.com/yushichadao/bdy-context/blob/main/README_ja.md) · [Español](https://github.com/yushichadao/bdy-context/blob/main/README_es.md) · [Français](https://github.com/yushichadao/bdy-context/blob/main/README_fr.md) · [Deutsch](https://github.com/yushichadao/bdy-context/blob/main/README_de.md) · [Русский](https://github.com/yushichadao/bdy-context/blob/main/README_ru.md) · [Português](https://github.com/yushichadao/bdy-context/blob/main/README_pt.md)

問題の報告、ドキュメントの修正、コードの改善をお送りください。本プロジェクトに参加すると、コントリビューション内容が Apache License 2.0 で提供されることに同意したものとみなされます。提出前に、コンプライアンスの境界 [COMPLIANCE_ja.md](./COMPLIANCE_ja.md) とリリース前チェック [PUBLISHING_ja.md](./docs/PUBLISHING_ja.md) をお読みください。

## 開発のレッドライン

- `upstream/` 配下のファイルを直接編集しないでください。アップストリーム スナップショットは Apache-2.0 に従ってそのまま保持され、署名とライセンス義務の一部です。インターフェースの動作や文言を変更する場合は、`vite.config.mjs` のビルド時 transform、`shims/` の替身、または `app/` の宿主適応レイヤーを経由し、[DIFFERENCES_ja.md](./docs/DIFFERENCES_ja.md) を同時に更新してください。
- アップストリームのライセンスや [NOTICE_ja.md](./NOTICE_ja.md) の署名を書き換えず、bowenliang123 のアップストリーム作品を本プロジェクトのオリジナルだと主張しないでください。
- 新しいデータ アクセスを追加する前に、[COMPLIANCE_ja.md](./COMPLIANCE_ja.md) の否定レッドラインを確認してください：他人のデータにアクセスしない、認証を破らない、プライバシーを外部に出さない、バックドアのテレメトリを入れない。
- サードパーティ プラグインを移植する前に、コンプライアンス ドキュメントの拒否チェックリストを確認し、相手のライセンスと署名を保持してください。強い伝染性のあるライセンスは個別に評価し、分離してください。
- 文言は WorkBuddy / WorkBuddy Code の実際の身分に従って記述し、広告法の最上級表現を使わず、アップストリームの誇張した宣伝をそのまま引き継がないでください。
- AI セッション内で収集を代行して実行しないでください。収集は CLI と監視プロセスの役割であり、本機セッション処理をセッション プロセス ツリーにぶら下げないようにします。

## ローカル開発

```bash
npm install                # 仅在需要重新构建前端时
npm run build              # Vite 构建，产物写入 dist/web/
node bin/cli.mjs collect --days 365 --limit 600
node bin/cli.mjs serve --port 4178
```

`bin/runtime/node.exe` はパッケージに同梱の Node 22 ランタイムです。開発時はシステムの Node 22 以上でもかまいません。ポータブル パッケージの日常的な動作に `node_modules` は不要です。`dist/web/assets/` のビルド成果物はバージョン管理に入れず、Release 公開時にビルドされてパッケージに同梱されます。

セッション ルート ディレクトリに関わる変更は `bin/lib/transcript.mjs` に集約されています。製品設定ディレクトリ、設定ワークスペース、セッション データベースの cwd、本機の履歴メモリ、ユーザーの明示的な設定は、同じ正規化と重複排除を共有し、同期出口は watcher に、非同期出口は収集に渡されます。ルート ディレクトリのロジックを複数のファイルに分割して個別に書かないでください。

## 提出前チェック

- [ ] 管理された移植の例外ファイルを除き、`upstream/` を変更していない。[PUBLISHING_ja.md](./docs/PUBLISHING_ja.md) のツリー ハッシュがまだ一致している（現在 217 ファイル）。
- [ ] 追加・変更したビルド時 transform に明確な用途のコメントがあり、アップストリームの構造が変化したときに黙って失效するのではなく明示的に露出する。
- [ ] バージョン番号は `package.json` の `version` でのみ変更。UI のバッジ、ドキュメント、Release はすべてそこから派生し、本文に具体的なバージョンを手書きしない。
- [ ] 実際のセッション、クレジット明細、Cookie、Token、tmp ファイル、`node_modules` をバージョン管理に追加していない。
- [ ] ユーザーに見える動作に関わる変更は README、3 か所の SKILL 入口本文、docs を同期更新している。frontmatter のプラグイン表示情報は変更しない。
- [ ] セキュリティやデータ境界に関わる変更は [SECURITY_ja.md](./SECURITY_ja.md) と [COMPLIANCE_ja.md](./COMPLIANCE_ja.md) を同期更新している。
- [ ] フロントエンドの変更を再ビルドし、`dist/web/index.html` が参照する bundle がポータブル パッケージ内に存在する。
- [ ] すべてのドキュメント相対リンクが解決でき、旧版の入口、旧版のリスト高さ、旧版の公開境界に関する記述がすべて消えている。

## ドキュメントの分担

| ドキュメント | 書く内容 |
| --- | --- |
| [README_ja.md](./README_ja.md) | 正面玄関とナビゲーション。動作の詳細は重複しない |
| [PROJECT_ja.md](./docs/PROJECT_ja.md) | 位置づけ、身分、能力、境界、ライセンスの概要 |
| [OPERATIONS_ja.md](./docs/OPERATIONS_ja.md) | 起動、常駐、停止、トラブルシューティング、収集、資格情報、システムで開く、の唯一の権威 |
| [DIFFERENCES_ja.md](./docs/DIFFERENCES_ja.md) | 原版との項目別の差異 |
| [EDGE-CASES_ja.md](./docs/EDGE-CASES_ja.md) | エッジケースと非コミット項目の総表 |
| [UPSTREAM_ja.md](./docs/UPSTREAM_ja.md) | アップストリームの身分、ライセンス義務、アップグレード手順 |
| [PUBLISHING_ja.md](./docs/PUBLISHING_ja.md) | リリース チェックリスト、ツリー ハッシュ、リポジトリ境界の唯一の権威 |
| [SECURITY_ja.md](./SECURITY_ja.md) / [COMPLIANCE_ja.md](./COMPLIANCE_ja.md) | セキュリティとプライバシー、コンプライアンスのレッドライン |
