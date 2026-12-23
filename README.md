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

サイトの開発とビルドに環境変数は不要です。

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

[本番サイト](https://www.waalsforce.com/) は Cloudflare Pages の `waalsforce-hp` で配信します。
[デザイン決定記録](docs/plans/2026-12-23-design-handoff.md) にページの仕様をまとめています。

1. PRでは[共通CI](https://github.com/sinoda1114/ci-standard/blob/main/.github/workflows/node-ci.yml)が型検査、lint、テスト、ビルド、依存関係の監査を行います。PRの作成や更新では本番に公開しません。
2. PRを `main` にマージすると、[GitHub Actions](https://github.com/sinoda1114/HP-2026-04-06/actions/workflows/ci.yml)が同じCIを実行します。成功した場合に限り、公開用の `dist/` を作り直し、Wranglerで直接アップロードします。VercelのGit自動配信は `vercel.json` で無効にしています。
3. 公開後はPagesの本番デプロイのコミットと公開状態をAPIで確認し、Pagesの配信URLでトップページのHTMLも照合します。照合の失敗は自動ロールバックを意味しません。問題があればCloudflareで公開中のバージョンを確認してください。

### 公開先の確認

Cloudflareの「Workers & Pages」で `waalsforce-hp` を選びます。
「デプロイ」には公開したコミットが、「カスタムドメイン」には下記の2件が表示されます。

| 名前 | 宛先 | 用途 |
| --- | --- | --- |
| www.waalsforce.com | waalsforce-hp.pages.dev（プロキシ済み） | 本番サイトの配信 |
| waalsforce.com | waalsforce-hp.pages.dev（プロキシ済み） | パスとクエリを維持してwww付きへ307転送 |

両方のレコードが必要です。通常の更新でDNSを編集する必要はありません。
MX・SPF・DKIMなどのメール用レコードは維持します。

### 運用設定

GitHubのEnvironment `cloudflare-production` は `main` ブランチからだけ利用できます。
公開ステップは同環境の `CLOUDFLARE_ACCOUNT_ID` と `CLOUDFLARE_API_TOKEN` を参照します。
トークンの権限は対象アカウントのCloudflare Pages編集に限定します。

再実行する場合はActionsで `main` の最新の実行を選びます。旧コミットの再実行による上書きは防止しています。
ローカルで確認する場合も `npm test` が出力を作り直すため、公開用の `npm run build` はテスト後に実行します。

`_headers` に Content-Security-Policy を含めています。
Cloudflare Web Analytics など外部のスクリプトを使う場合は、`src/entry-server.tsx` の許可先に追加してください。

## ライセンス

プライベート。株式会社Waalsforce。
