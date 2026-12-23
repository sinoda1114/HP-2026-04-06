# Waalsforce コーポレートサイト

SolidJS + TypeScript で書き、ビルド時に静的 HTML へ変換するコーポレートサイトです。
配信先は Cloudflare Pages です。

## 開発

Node.js 22.22.2 以上を使います。

```bash
npm ci
npm run dev
```

| コマンド | 内容 |
| --- | --- |
| `npm run dev` | 開発サーバー（http://localhost:5173） |
| `npm run build` | `dist/` に静的ファイルを出力 |
| `npm run preview` | `dist/` を Cloudflare Pages に近い規則で配信（http://localhost:4173） |
| `npm test` | ビルドしてから全テストを実行 |
| `npm run typecheck` / `npm run lint` | 型検査 / lint |

環境変数は使いません。

## ブログ

`content/blog/` に `.md` または `.mdx` を追加します。
本文は Markdown として変換します。
`.mdx` でも JSX と `import` は使えません。

```yaml
---
title: 記事タイトル
date: "2026-04-06"
description: 抜粋
draft: false
---
```

`title`、`date`、`description` は必須です。
`draft: true` の記事は出力されません。

## ページ

- `/` `/services` `/works` `/company` `/contact`
- `/blog` `/blog/<slug>`
- `/privacy` `/terms` `/legal/tokushoho`
- `/profile`（トップへ 307 で転送）
- `/sitemap.xml` `/robots.txt` `/feed.xml` `/llms.txt`

問い合わせはメールだけで受け付けます。

## Cloudflare Pages への配信

配信先はドメインを管理するアカウントの Pages プロジェクト `waalsforce-hp` です。
Direct Upload を使用します。Git の push では Pages は更新されません。
デザインの決定内容は [引き継ぎ記録](docs/plans/2026-12-23-design-handoff.md) にあります。

- Node.js は 22.22.2 以上です。
- ビルド結果は `dist/` です。会話記録や作業ディレクトリは配信しません。
- `npm test` はテスト用に出力を作り直します。公開用の `npm run build` は必ずテストの後に実行します。

```sh
npm ci
npm run lint
npm run typecheck
npm test
npm run build
```

複数の Cloudflare アカウントがある場合は、対象アカウントを `CLOUDFLARE_ACCOUNT_ID` で指定します。
以下は確認用デプロイと本番デプロイの各コマンドです。本番は確認用URLでの検証後に実施します。

```sh
wrangler pages deploy dist --project-name waalsforce-hp --branch preview
```

```sh
wrangler pages deploy dist --project-name waalsforce-hp --branch main
```

正規URLは https://www.waalsforce.com/ です。www なしの転送は Cloudflare のリダイレクトルールで管理します。
通常の更新で DNS を編集する必要はありません。MX・SPF・DKIM などのメール用レコードは維持します。

`_headers` に Content-Security-Policy を含めています。
Cloudflare Web Analytics など外部のスクリプトを使う場合は、`src/entry-server.tsx` の許可先に追加してください。

## ライセンス

プライベート。株式会社Waalsforce。
