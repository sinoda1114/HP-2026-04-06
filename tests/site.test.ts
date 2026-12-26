// @vitest-environment node
import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { JSDOM } from "jsdom";
import { describe, expect, it } from "vitest";
import { posts } from "../src/content/blog";

const DIST = path.resolve(import.meta.dirname, "../dist");
const ORIGIN = "https://www.waalsforce.com";
const EMAIL = "shinoda.y@waalsforce.com";

const PAGES = {
  "/": "index.html",
  "/services": "services.html",
  "/works": "works.html",
  "/company": "company.html",
  "/contact": "contact.html",
  "/blog": "blog.html",
  ...Object.fromEntries(posts.map(({ slug }) => [`/blog/${slug}`, `blog/${slug}.html`])),
  "/privacy": "privacy.html",
  "/terms": "terms.html",
  "/legal/tokushoho": "legal/tokushoho.html",
} as const;

const read = (file: string) => readFileSync(path.join(DIST, file), "utf8");
const parse = (file: string) => new JSDOM(read(file)).window.document;
const textOf = (doc: Document) => (doc.body.textContent ?? "").replace(/\s+/g, "");
const css = readdirSync(path.join(DIST, "assets"))
  .filter((file) => file.endsWith(".css"))
  .map((file) => read(`assets/${file}`))
  .join("");
const htmlFiles = () =>
  readdirSync(DIST, { recursive: true, encoding: "utf8" }).filter((f) => f.endsWith(".html"));

function resolvesTo(pathname: string): string | undefined {
  if (pathname in PAGES) return PAGES[pathname as keyof typeof PAGES];
  const file = pathname.slice(1);
  return existsSync(path.join(DIST, file)) ? file : undefined;
}

describe("ページの出力", () => {
  it.each(Object.entries(PAGES))("%s が本文入りの HTML で出る", (route, file) => {
    const doc = parse(file);
    expect(doc.documentElement.lang).toBe("ja");
    expect(doc.querySelectorAll("h1")).toHaveLength(1);
    expect(doc.querySelector("main")?.textContent?.trim().length).toBeGreaterThan(40);
    expect(doc.querySelector('link[rel="canonical"]')?.getAttribute("href")).toBe(
      route === "/" ? ORIGIN : `${ORIGIN}${route}`,
    );
    expect(doc.querySelector('meta[name="robots"][content*="noindex"]')).toBeNull();
  });

  it("各ページの title と description が重複しない", () => {
    const docs = Object.values(PAGES).map(parse);
    const titles = docs.map((d) => d.title);
    const descriptions = docs.map((d) =>
      d.querySelector('meta[name="description"]')?.getAttribute("content"),
    );
    expect(new Set(titles).size).toBe(titles.length);
    expect(descriptions.every(Boolean)).toBe(true);
    expect(new Set(descriptions).size).toBe(descriptions.length);
  });

  it("OGP 画像とアイコンの実体がある", () => {
    for (const file of Object.values(PAGES)) {
      const doc = parse(file);
      const image = doc.querySelector('meta[property="og:image"]')?.getAttribute("content");
      expect(image).toBe(`${ORIGIN}/og-image.png`);
      for (const rel of ["icon", "apple-touch-icon"]) {
        const href = doc.querySelector(`link[rel="${rel}"]`)?.getAttribute("href");
        expect(existsSync(path.join(DIST, href ?? "missing"))).toBe(true);
      }
    }
    expect(existsSync(path.join(DIST, "og-image.png"))).toBe(true);
  });

  it("404 は検索対象から外れ、トップへ戻れる", () => {
    const doc = parse("404.html");
    expect(doc.querySelector('meta[name="robots"]')?.getAttribute("content")).toContain("noindex");
    expect(doc.querySelector('link[rel="canonical"]')).toBeNull();
    expect(doc.querySelector('main a[href="/"]')).not.toBeNull();
  });
});

describe("トップの第一画面", () => {
  it("人とAIの見出しのすぐ下で、Waalsforce の事業を説明する", () => {
    const heading = parse("index.html").querySelector("main h1");
    expect(heading?.textContent).toMatch(/人とAI.*未来/);

    const lead = heading?.nextElementSibling;
    expect(lead?.tagName).toBe("P");
    expect(lead?.textContent).toContain("Waalsforce");
    expect(lead?.textContent).toContain("一人ひとりの経験を、みんなの力に。");
    expect(lead?.textContent).toContain("現場の知恵をチームで生かす");
  });

  it("導線は「サービス」と「実績」の2つで、動きの操作ボタンは置かない", () => {
    const hero = parse("index.html").querySelector(".hero")!;
    const links = [...hero.querySelectorAll(".actions a")].map((link) => [
      link.textContent?.trim(),
      link.getAttribute("href"),
    ]);
    expect(links).toEqual([
      ["サービス", "#services"],
      ["実績", "#works"],
    ]);
    expect(hero.querySelector("button")).toBeNull();
    expect(hero.querySelectorAll(".actions a.primary")).toHaveLength(2);
    expect(hero.textContent).not.toContain("SCROLL");
  });

  it("絵のぼかしは canvas ではなく、canvas を囲む .visual に掛ける", () => {
    const masked = [...css.matchAll(/([^{}]+)\{[^{}]*mask-image:/g)].map((match) => match[1]);
    expect(masked).toEqual([".visual", ".visual", ".visual"]);
  });
});

describe("ヒーローの代替画像", () => {
  it("JavaScript が無効なときだけ読み込み、動き出す前に完成図を見せない", () => {
    const withoutFallback = css.replaceAll(
      /@media \(scripting:none\)( and \([^)]*\))?\{\.visual canvas\{[^}]*\}\}/g,
      "",
    );
    for (const image of ["/city.webp", "/city-mobile.webp"]) {
      expect(css).toContain(image);
      expect(withoutFallback).not.toContain(image);
    }
  });
});

describe("リンク", () => {
  it("内部リンクとページ内リンクに行き先がある", () => {
    const broken: string[] = [];
    for (const file of htmlFiles()) {
      const doc = parse(file);
      for (const el of doc.querySelectorAll("a[href], link[href], script[src], img[src]")) {
        const raw = el.getAttribute("href") ?? el.getAttribute("src") ?? "";
        if (raw.startsWith("mailto:")) continue;
        if (raw.startsWith("#")) {
          if (!doc.getElementById(raw.slice(1))) broken.push(`${file}: ${raw}`);
          continue;
        }
        const url = new URL(raw, ORIGIN);
        if (url.origin !== ORIGIN) continue;
        const target = resolvesTo(url.pathname);
        const hashOk = !url.hash || (target && parse(target).getElementById(url.hash.slice(1)));
        if (!target || !hashOk) broken.push(`${file}: ${raw}`);
      }
    }
    expect(broken).toEqual([]);
  });

  it("プレビュー用のハッシュ経路が残らない", () => {
    for (const file of htmlFiles()) {
      expect(read(file)).not.toMatch(/href="#(service|cases)(\/|")/);
    }
  });

  it("3つの支援内容と実績の分類が互いに移動できる", () => {
    const services = parse("services.html");
    const works = parse("works.html");
    const topics = ["生成AIの導入支援", "AIエージェント・検索システム開発", "クラウドの設計・運用"];
    for (const topic of topics) {
      const block = [...services.querySelectorAll(".block")].find(
        (b) => b.querySelector("h2")?.textContent === topic,
      );
      const toWorks = block?.querySelector<HTMLAnchorElement>('a[href^="/works#"]');
      const group = works.getElementById(toWorks?.getAttribute("href")?.split("#")[1] ?? "");
      expect(group?.querySelector("h2")?.textContent).toBe(topic);
      expect(group?.querySelector(`a[href="/services#${block?.id}"]`)).not.toBeNull();
    }
  });
});

describe("サービス・実績・アプリの説明文", () => {
  it.each([
    ["index.html", ".service p", 3],
    ["services.html", ".block ol li", 9],
    ["services.html", "#development p", 2],
    ["works.html", "article.work p", 14],
    ["works.html", ".project-name + p", 5],
  ] as const)("%s の %s は体言止めで簡潔にまとめる", (file, selector, count) => {
    const descriptions = parse(file).querySelectorAll(selector);
    expect(descriptions).toHaveLength(count);
    for (const description of descriptions) {
      expect(description.textContent?.trim()).toMatch(/。$/);
      expect(description.textContent).not.toMatch(/(?:ます|ました|です|でした)。/);
    }
  });
});

describe("実績", () => {
  const articles = () => [...parse("works.html").querySelectorAll("article")];

  it("実績を14件掲載し、代表の担当事例というラベルを表示しない", () => {
    expect(articles()).toHaveLength(14);
    for (const file of ["index.html", "works.html"]) {
      expect(parse(file).body.textContent).not.toContain("代表の担当事例");
    }
  });

  it("基盤刷新の事例は要件調査と検討資料の作成を示し、調査と確認を順に描く", () => {
    const study = articles().find((a) => a.textContent?.includes("データ基盤の刷新"));
    expect(study?.textContent).toContain("非機能要件");
    expect(study?.textContent).toContain("検討資料");
    expect(study?.querySelector(".art-move .art-glass")).not.toBeNull();
    expect(study?.querySelectorAll(".art-move.art-pop")).toHaveLength(2);
  });

  it("金融分野の事例を実証実験として示し、導入済みと書かない", () => {
    const finance = articles().find((a) => a.textContent?.includes("金融機関向け"));
    expect(finance?.textContent).toContain("実証実験");
    expect(finance?.textContent).not.toMatch(/導入済|導入しました|本番|稼働/);
  });
});

describe("実績の挿絵", () => {
  const FEATURED = [
    "銀行手続きを支援するAIエージェントの実証実験",
    "素材の自動タグ付けと検索の検証",
    "生成AI向けAWS基盤の設計・構築",
  ];
  const picturesByTitle = (file: string) =>
    new Map(
      [...parse(file).querySelectorAll("article")].map((article) => [
        article.querySelector("h3")?.textContent ?? "",
        article.querySelector("svg")?.outerHTML,
      ]),
    );

  it("全14件の本文の前に、読み上げず文字も含まない絵が1つずつ付く", () => {
    const articles = [...parse("works.html").querySelectorAll("article")];
    expect(articles).toHaveLength(14);
    for (const article of articles) {
      const svgs = article.querySelectorAll("svg");
      expect(svgs).toHaveLength(1);
      expect(article.firstElementChild).toBe(svgs[0]);
      expect(svgs[0]?.getAttribute("aria-hidden")).toBe("true");
      expect(svgs[0]?.querySelectorAll("path").length).toBeGreaterThan(5);
      expect(svgs[0]?.querySelector("text, title, image")).toBeNull();
    }
  });

  it("事例ごとに描き分け、同じ事例にはトップと実績ページで同じ絵を使う", () => {
    const works = picturesByTitle("works.html");
    expect(new Set(works.values()).size).toBe(14);

    const home = picturesByTitle("index.html");
    expect([...home.keys()]).toEqual(FEATURED);
    for (const [title, picture] of home) expect(picture).toBe(works.get(title));
  });

  it("サービスの挿絵が持つ動く部品を含まない", () => {
    for (const file of ["index.html", "works.html"]) {
      const moving = "article :is(.art-flag, .art-lens, .art-cloud, animate, animateTransform)";
      expect(parse(file).querySelector(moving)).toBeNull();
    }
  });
});

describe("実績の挿絵の動き", () => {
  const pictures = ["index.html", "works.html"].flatMap((file) =>
    [...parse(file).querySelectorAll("article")].map((article) => ({
      title: `${file} ${article.querySelector("h3")?.textContent}`,
      svg: article.querySelector("svg")!,
    })),
  );

  it.each(pictures)("$title は、影と土台を残して中の部品だけが動く", ({ svg }) => {
    expect(svg.querySelectorAll(".art-move").length).toBeGreaterThan(1);
    expect(svg.querySelector(".art-shadow")?.closest(".art-move")).toBeNull();
    const still = [...svg.querySelectorAll("path")].filter(
      (path) => !path.closest(".art-move, clipPath, .art-shadow"),
    );
    expect(still.length).toBeGreaterThan(0);
  });

  it("動く部品の種類と順番のすべてに、CSS の指定がある", () => {
    const names = new Set(
      pictures.flatMap(({ svg }) =>
        [...svg.querySelectorAll(".art-move")].flatMap((part) => {
          expect(part.hasAttribute("transform")).toBe(false);
          return [...part.classList].filter((name) => name !== "art-move");
        }),
      ),
    );
    expect(names.size).toBeGreaterThan(0);
    const missing = [...names].filter(
      (name) => !new RegExp(`\\.${name}\\{[^}]*--(from|step):`).test(css),
    );
    expect(missing).toEqual([]);
  });

  it("切り抜きの参照先が同じページに1つずつある", () => {
    for (const file of ["index.html", "works.html"]) {
      const doc = parse(file);
      const ids = [...doc.querySelectorAll("clipPath")].map((clip) => clip.id);
      const used = [...doc.querySelectorAll("[clip-path]")].map((element) =>
        element.getAttribute("clip-path")?.slice(5, -1),
      );
      expect(new Set(ids).size, file).toBe(ids.length);
      expect(new Set(used), file).toEqual(new Set(ids));
    }
  });

  it("動きを減らす設定と印刷では動かず、繰り返さず、待っているまとまりの中では始まらない", () => {
    const rules = [...css.matchAll(/([^{}]*)\{[^{}]*animation:[^{}]*art-arrive[^{}]*\}/g)];
    expect(rules).toHaveLength(1);
    const [rule, selector] = rules[0]!;
    expect(rule).not.toContain("infinite");
    expect(selector).toBe(".work:not(.is-waiting)>.is-played .art-move");
    expect(css).toContain(`@media screen and (prefers-reduced-motion:no-preference){${rule}`);
  });
});

describe("サービスの挿絵が動くきっかけ", () => {
  it("トップは hover と focus、サービスページは見えたときの印だけで動き、動きを減らす設定では止まる", () => {
    const triggers = [...css.matchAll(/([^{}]+)\{--on:1\}/g)].map((match) => match[1]);
    expect(triggers).toEqual([
      ".service:hover .art,.service:focus-visible .art",
      ".pic.is-played .art",
      ".pic .art",
    ]);
    expect(css).toMatch(/\(prefers-reduced-motion:no-preference\)\{\.service:hover \.art/);
    expect(css).toMatch(/\(prefers-reduced-motion:reduce\)\{\.pic \.art\{--on:1\}/);
  });

  it("階段の旗と虫眼鏡の動く幅と速さを保つ", () => {
    expect(css).toMatch(/\}\.art-flag\{[^}]*\*7px\)\);transition:transform \.5s/);
    expect(css).toMatch(/\}\.art-lens\{[^}]*transition:transform \.6s/);
  });

  it.each([
    ["index.html", 'a.service[href="/services#cloud"]'],
    ["services.html", "#cloud .pic"],
  ])("%s の雲は機器と接続し、最後にチェックが入る", (file, selector) => {
    const icon = parse(file).querySelector(selector + " svg.art")!;
    expect(icon.querySelectorAll(".art-cloud-node")).toHaveLength(3);
    expect(icon.querySelectorAll("path.art-cloud-flow")).toHaveLength(3);
    expect(icon.querySelector(".art-cloud path.art-cloud-check")).not.toBeNull();
    expect(icon.querySelector(".art-lamp-on")).toBeNull();
  });
});

describe("問い合わせ手段", () => {
  it("/contact にメールアドレスの文字と mailto リンクがある", () => {
    const link = parse("contact.html").querySelector(`main a[href="mailto:${EMAIL}"]`);
    expect(link?.textContent?.trim()).toBe(EMAIL);
  });

  it("フォームとフォームの案内がどこにも残らない", () => {
    for (const file of htmlFiles()) {
      expect(parse(file).querySelector("form, input, textarea")).toBeNull();
      expect(textOf(parse(file))).not.toContain("フォーム");
    }
    expect(read("llms.txt")).not.toContain("フォーム");
    expect(read("llms.txt")).toContain(EMAIL);
  });
});

describe("会社情報と法務", () => {
  it("全ページのフッターに英語の社名で著作権を表示する", () => {
    for (const file of htmlFiles()) {
      expect(parse(file).querySelector("footer small")?.textContent, file).toBe("© Waalsforce Inc.");
    }
  });

  it("会社概要の項目を保つ", () => {
    const text = textOf(parse("company.html"));
    for (const value of [
      "株式会社Waalsforce",
      "篠田敬廣",
      "2024年5月7日",
      "1,000,000円",
      "サービス業（コンサルティング）",
      "〒150-0043",
      "東京都渋谷区道玄坂1丁目10番8号",
      "渋谷道玄坂東急ビル2F-C",
    ]) {
      expect(text).toContain(value);
    }
  });

  it("法務3ページの条項を保つ", () => {
    expect(parse("privacy.html").querySelectorAll(".prose h2")).toHaveLength(9);
    expect(parse("terms.html").querySelectorAll(".prose h2")).toHaveLength(4);
    expect(parse("legal/tokushoho.html").querySelectorAll("main dt")).toHaveLength(14);
    expect(textOf(parse("legal/tokushoho.html"))).toContain("080-5299-7686");
  });
});

describe("配信用ファイル", () => {
  it("sitemap は公開ページをちょうど1回ずつ載せる", () => {
    const locs = [...read("sitemap.xml").matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);
    const expected = Object.keys(PAGES).map((p) => (p === "/" ? ORIGIN : `${ORIGIN}${p}`));
    expect(locs.toSorted()).toEqual(expected.toSorted());
  });

  it("全ページの head から RSS フィードを見つけられる", () => {
    for (const file of htmlFiles()) {
      const link = parse(file).querySelector('head link[rel="alternate"]');
      expect(link?.getAttribute("type"), file).toBe("application/rss+xml");
      expect(link?.getAttribute("href"), file).toBe("/feed.xml");
    }
  });

  it("robots.txt、feed.xml、llms.txt を出す", () => {
    expect(read("robots.txt")).toContain(`Sitemap: ${ORIGIN}/sitemap.xml`);
    const feed = new JSDOM(read("feed.xml"), { contentType: "text/xml" }).window.document;
    const items = [...feed.querySelectorAll("item")];
    expect(items).toHaveLength(posts.length);
    posts.forEach(({ slug, date }, index) => {
      expect(items[index]?.querySelector("link")?.textContent).toBe(ORIGIN + "/blog/" + slug);
      expect(items[index]?.querySelector("pubDate")?.textContent).toBe(new Date(date).toUTCString());
    });
    for (const [, href = ""] of read("llms.txt").matchAll(/\]\((.*?)\)/g)) {
      expect(resolvesTo(new URL(href).pathname), href).toBeDefined();
    }
  });

  it("/profile を末尾スラッシュの有無によらずトップへ転送する", () => {
    expect(read("_redirects")).toMatch(/^\/profile\s+\/\s+307$/m);
    expect(read("_redirects")).toMatch(/^\/profile\/\s+\/\s+307$/m);
  });

  it("Content-Security-Policy が各ページのインラインスクリプトだけを許可する", () => {
    const policy = read("_headers").match(/Content-Security-Policy: (.*)/)?.[1] ?? "";
    expect(policy).not.toContain("unsafe-inline");
    for (const file of htmlFiles()) {
      const doc = parse(file);
      const inline = [...doc.querySelectorAll("script:not([src])")];
      expect(inline).toHaveLength(1);
      for (const script of inline) {
        expect(script.textContent).not.toContain("<!--xs-->");
        const hash = createHash("sha256").update(script.textContent ?? "").digest("base64");
        expect(policy).toContain(`'sha256-${hash}'`);
      }
      expect(doc.querySelector("[style], style"), file).toBeNull();
    }
  });
});
