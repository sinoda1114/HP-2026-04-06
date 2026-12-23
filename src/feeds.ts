import { posts } from "./content/blog";
import { pages } from "./routes";
import { absoluteUrl, site } from "./site";

export const escapeMarkup = (text: string): string =>
  text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");

export const robotsTxt = (): string =>
  `User-Agent: *\nAllow: /\n\nSitemap: ${absoluteUrl("/sitemap.xml")}\n`;

export function sitemapXml(): string {
  const urls = pages.map(
    (page) =>
      `<url><loc>${escapeMarkup(absoluteUrl(page.path))}</loc>${
        page.published ? `<lastmod>${page.published}</lastmod>` : ""
      }</url>`,
  );
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join("\n")}
</urlset>
`;
}

export function feedXml(): string {
  const items = posts.map((post) => {
    const url = escapeMarkup(absoluteUrl(`/blog/${post.slug}`));
    return `    <item>
      <title>${escapeMarkup(post.title)}</title>
      <link>${url}</link>
      <guid>${url}</guid>
      <pubDate>${new Date(post.date).toUTCString()}</pubDate>
      <description>${escapeMarkup(post.description)}</description>
    </item>`;
  });
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>${escapeMarkup(site.brandName)}</title>
    <link>${site.url}</link>
    <description>${escapeMarkup(site.description)}</description>
    <language>ja</language>
${items.join("\n")}
  </channel>
</rss>
`;
}

export const llmsTxt = (): string => `# ${site.brandName}

> ${site.description}

## 会社・サービス

- [会社概要](${absoluteUrl("/company")}): 基本情報・所在地
- [サービス](${absoluteUrl("/services")}): 生成AIの導入支援、AIエージェント・検索システム開発、クラウドの設計・運用

## お問い合わせ

- [お問い合わせ](${absoluteUrl("/contact")}): メールでのお問い合わせ先
- メールアドレス: ${site.contactEmail}

## 法務・ポリシー

- [特定商取引法に基づく表記](${absoluteUrl("/legal/tokushoho")})
- [プライバシーポリシー](${absoluteUrl("/privacy")})
- [利用規約](${absoluteUrl("/terms")})

## ブログ

- [ブログ一覧](${absoluteUrl("/blog")})
- [RSS フィード](${absoluteUrl("/feed.xml")})

## Optional

- [実績（匿名事例）](${absoluteUrl("/works")}): Waalsforceと代表の参画事例の担当範囲（社名非公開）
`;
