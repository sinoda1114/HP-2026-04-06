# SolidJS 静的サイトへの刷新 計画と判断の記録

この文書は初期の実装計画です。確定した仕様は[デザイン決定記録](2026-12-23-design-handoff.md)、配信方法は[README](../../README.md)にあります。

## 完了の条件

1. `npm run build` が `dist/` に全ページの HTML を出し、JavaScript なしでも本文とリンクが読める。
2. 既存 URL（`/` `/company` `/services` `/works` `/blog` `/blog/welcome` `/contact` `/privacy` `/terms` `/legal/tokushoho` `/profile` `/sitemap.xml` `/robots.txt` `/feed.xml` `/llms.txt`）が Cloudflare Pages の配信規則で同じ場所に出る。
3. 実績 14 件（現行 13 件と金融分野の実証実験 1 件）が載り、代表の担当事例 3 件に区別の表示がある。
4. フォーム、Server Action、Resend が残らず、連絡手段がメールにそろう。
5. 型、lint、テスト、ビルド、内部リンク、実ブラウザでの動作がすべて通る。

## 棚卸し

| 対象 | 現行 | 移行後 |
| --- | --- | --- |
| 描画 | Next.js 16 / React / HeroUI / Tailwind | SolidJS 1.9 をビルド時に HTML 化 |
| 動く部品 | ほぼ全面が React | ヘッダーのメニューとトップの立体だけを hydrate |
| ブログ | MDX（JSX の使用は 0 件） | 同じファイルを Markdown として変換 |
| 問い合わせ | Server Action と Resend | mailto リンク |
| アイコン | リクエスト時に生成 | 現行の生成結果を PNG として固定 |
| `/profile` | `redirect()`（307） | `_redirects` の 307 |

## 設計の比較

| 案 | 内容 | 判断 |
| --- | --- | --- |
| A | 全ページを SolidJS で hydrate し、画面遷移もルーターで扱う | 不採用。本文をHTMLとJSで二重に配り、記事データの受け渡しも要る |
| B | HTML はビルド時に確定し、動く部品だけを hydrate する | 採用。本文は JS に依存せず、クライアントのコードは2部品分で済む |

- ルートの一覧は `src/routes.tsx` の1か所。HTML、サイトマップ、canonical をここから作る。
- サービスと実績は同じ `ServiceId` で結ぶ。`/services#<id>` と `/works#<id>` が対になる。
- 実績は `ledBy: "company" | "representative"` を必須にし、区別の書き忘れを型エラーにする。
- `solid-js` は 1.9 系を使う。2.0 が公開済みだが、`vite-plugin-solid` の安定バージョンが 1.x だけに対応しているため。

## 作業の順序

1. 移行前サイトをビルドし、本文とアイコンを比較基準として保存する。
2. 主要動作のテストを書き、失敗することを確かめる。
3. 骨組み（ビルド、ルート、共通部品）を作る。
4. トップ、`/services`、`/works` を実装する。
5. 残りのページと配信用ファイルを移し、旧コードを削除する。
6. 静的出力、配信規則、実ブラウザを検証し、第三者レビューを受ける。

## 途中で決めたこと

- デザイン原本が作業中に更新されたため、`/company` と `/contact` は追加された `.block.about` の構成に合わせた。
- 利用規約の「最終更新日」はビルドした日が出る実装だったため、自動で日付を入れるのをやめた。
- サイトマップの固定ページから、ビルド日時を入れていた `lastmod` を外した。
- `parse5` の脆弱性（GHSA-wp8c-jm64-5g84）は `overrides` で 8.1.1 に固定して解消した。ビルド時の依存で、配信物には含まれない。
- 実装後にブラウザとCloudflare Pagesで表示と動作を確認した。メールの実送信は行っていない。
