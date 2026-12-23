# 構成

SolidJS + TypeScript のページをビルド時に HTML へ変換し、`dist/` を Cloudflare Pages で配信する静的サイト。
サーバー処理、データベース、フォーム送信は持たない。

- ページを足すときは `src/routes.tsx` の `pages` に加える。HTML、canonical、sitemap.xml はここから作られる。
- サービスと実績の文言は `src/content/`、会社情報は `src/site.ts` に置く。
- 実績の `ledBy` は、会社の受注なら `company`、代表個人の参画なら `representative` にする。
- ブラウザで動かす部品だけを `src/islands.tsx` に登録する。それ以外の部品のイベント処理は配信後に動かない。
- `src/styles/design.css` はデザイン原本の写し。追加の指定は `src/styles/site.css` に書く。
- `solid-js` は 1.9 系を使う。2 系の API は使わない。

## テストの絞り込み実行（Vitest）

- `npm test` はテスト用のビルドを行い、`dist/` の中身も検査する。公開用の `npm run build` は必ずテスト後に行う。
- 作業中の確認は、影響を受けるテストだけに絞ってよい。
  - `npx vitest run --changed`: 未コミットの変更が影響するテスト
  - `npx vitest run --changed origin/HEAD`: 既定ブランチとの差分が影響するテスト
  - Vitest 5.1 以上のみ: `npx vitest run --since-last-run`（前回実行以降の変更と前回の失敗。実験的機能。4.x 以下では `Unknown option` で止まる）
- push 前・CI では絞らず全件を流す。
