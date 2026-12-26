import { createHash } from "node:crypto";
import { generateHydrationScript, NoHydration, renderToString } from "solid-js/web";
import { IconSprite } from "./components/Icon";
import { Island } from "./components/Island";
import { ContactSection, Footer } from "./components/parts";
import { escapeMarkup, feedXml, llmsTxt, robotsTxt, sitemapXml } from "./feeds";
import { notFoundPage, pages, type Page } from "./routes";
import { absoluteUrl, site } from "./site";

/** ビルド済みクライアントの URL。 */
export interface Assets {
  scripts: readonly string[];
  styles: readonly string[];
}

export interface OutputFile {
  /** 配信ルートからの相対パス。 */
  file: string;
  body: string;
}

// Solid の出力をそのまま配置し、CSP のハッシュには script 内の文字列だけを使う。
const HYDRATION_MARKUP = generateHydrationScript();
const SCRIPT_OPEN = "<script>";
const scriptEnd = HYDRATION_MARKUP.indexOf("</script>");
if (!HYDRATION_MARKUP.startsWith(SCRIPT_OPEN) || scriptEnd <= SCRIPT_OPEN.length) {
  throw new Error("Solid の初期化スクリプトの形式を確認してください。");
}
const HYDRATION_SCRIPT = HYDRATION_MARKUP.slice(SCRIPT_OPEN.length, scriptEnd);

function renderBody(page: Page): string {
  return renderToString(() => (
    <NoHydration>
      <IconSprite />
      <Island name="header" path={page.path} />
      <main>
        {page.component()}
        {page.path === "/contact" ? null : <ContactSection />}
      </main>
      <Footer />
    </NoHydration>
  ));
}

function renderHead(page: Page, assets: Assets): string {
  const title = escapeMarkup(
    page.path === "/" ? page.title : `${page.title} | ${site.brandName}`,
  );
  const description = escapeMarkup(page.description);
  const url = absoluteUrl(page.path);
  const address =
    page === notFoundPage
      ? `<meta name="robots" content="noindex">`
      : `<link rel="canonical" href="${url}">
<meta property="og:url" content="${url}">`;

  return `<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title>
<meta name="description" content="${description}">
${address}
<meta property="og:type" content="${page.published ? "article" : "website"}">
<meta property="og:locale" content="ja_JP">
<meta property="og:site_name" content="${site.brandName}">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${description}">
<meta property="og:image" content="${absoluteUrl("/og-image.png")}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Waalsforce - AIで未来を創造する">
${page.published ? `<meta property="article:published_time" content="${page.published}">\n` : ""}<meta name="twitter:card" content="summary_large_image">
<link rel="alternate" href="/feed.xml" type="application/rss+xml" title="${site.brandName}">
<link rel="icon" href="/icon.png" type="image/png" sizes="32x32">
<link rel="apple-touch-icon" href="/apple-icon.png" sizes="180x180">
${assets.styles.map((href) => `<link rel="stylesheet" href="${href}">`).join("\n")}
${HYDRATION_MARKUP}
${assets.scripts.map((src) => `<script type="module" src="${src}"></script>`).join("\n")}`;
}

export function renderPage(page: Page, assets: Assets): string {
  return `<!doctype html>
<html lang="ja">
<head>
${renderHead(page, assets)}
</head>
<body id="top">
${renderBody(page)}
</body>
</html>
`;
}

function headersFile(): string {
  const scriptHash = createHash("sha256").update(HYDRATION_SCRIPT).digest("base64");
  const policy = [
    "default-src 'none'",
    `script-src 'self' 'sha256-${scriptHash}'`,
    "style-src 'self'",
    "img-src 'self'",
    "base-uri 'none'",
    "form-action 'none'",
    "frame-ancestors 'none'",
  ].join("; ");

  return `/*
  Content-Security-Policy: ${policy}
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=()

/assets/*
  Cache-Control: public, max-age=31536000, immutable

/feed.xml
  Content-Type: application/rss+xml; charset=utf-8

https://:project.pages.dev/*
  X-Robots-Tag: noindex
`;
}

/** 末尾スラッシュなしの URL を保つため、ディレクトリではなく `<path>.html` に出す。 */
const htmlFileFor = (page: Page): string =>
  page.path === "/" ? "index.html" : `${page.path.slice(1)}.html`;

export function renderSite(assets: Assets): OutputFile[] {
  return [
    ...[...pages, notFoundPage].map((page) => ({
      file: htmlFileFor(page),
      body: renderPage(page, assets),
    })),
    { file: "sitemap.xml", body: sitemapXml() },
    { file: "robots.txt", body: robotsTxt() },
    { file: "feed.xml", body: feedXml() },
    { file: "llms.txt", body: llmsTxt() },
    { file: "_headers", body: headersFile() },
    { file: "_redirects", body: "/profile / 307\n/profile/ / 307\n" },
  ];
}
