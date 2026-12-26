// @vitest-environment node
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { JSDOM } from "jsdom";
import { describe, expect, it } from "vitest";

const DIST = path.resolve(import.meta.dirname, "../dist");
const read = (file: string) => readFileSync(path.join(DIST, file), "utf8");
const parse = (file: string) => new JSDOM(read(file)).window.document;
const FOLLOWS = 4; // Node.DOCUMENT_POSITION_FOLLOWING

const APPS = [
  {
    name: "MatchFav",
    title: "サッカーの試合日程・結果と優勝予想",
    image: "/apps/matchfav.webp",
    facts: [
      "2026年",
      "サッカーワールドカップ",
      "非公式ファンサイト",
      "グループリーグから決勝まで",
      "お気に入りのチーム",
      "優勝予想",
      ...["日本語", "英語", "スペイン語", "ポルトガル語", "中国語", "5言語"],
    ],
  },
  {
    name: "マイ経理 for freee",
    title: "経費・請求書の管理",
    image: "/apps/accounting.webp",
    facts: ["未処理明細", "自動登録ルール", "経費", "定型請求書の作成", "公式製品ではありません"],
  },
  {
    name: "Patent Search Assistant",
    title: "AIを使った特許検索・調査",
    image: "/apps/patents.webp",
    facts: ["類義語や関連語", "人が", "公開特許", "引用文献", "現在は提供していません"],
  },
  {
    name: "市バスかんたん検索",
    title: "市バスの直通ルート検索",
    image: "/apps/bus.webp",
    facts: ["名古屋", "横浜", "乗り換えずに", "発車時刻", "お気に入り"],
  },
  {
    name: "AI Usage Monitor",
    title: "AIツールの利用状況を一括表示",
    image: "/apps/usage.webp",
    facts: ["Claude", "Codex", "Cursor", "リセット時刻", "Chrome拡張"],
  },
];

describe("開発したアプリ", () => {
  const section = () => parse("works.html").getElementById("projects");
  const items = () => [...(section()?.querySelectorAll("li") ?? [])];

  it("MatchFavを先頭に5件を決めた順に、用途がわかる見出しと、すぐ下の（元のアプリ名）で載せる", () => {
    const headings = items().map((item) => item.querySelector("h3"));
    expect(headings.map((h3) => [h3?.textContent, h3?.nextElementSibling?.textContent])).toEqual(
      APPS.map((app) => [app.title, `（${app.name}）`]),
    );
    for (const [index, app] of APPS.entries()) {
      for (const text of app.facts) {
        expect(items()[index]?.textContent, app.name).toContain(text);
      }
    }
  });

  it("各項目を画像から始め、見出しとの間に用途ラベルなどの文字を置かない", () => {
    expect(items()).toHaveLength(APPS.length);
    for (const [index, item] of items().entries()) {
      expect(item.firstElementChild?.querySelector("img")).toBeTruthy();
      expect(item.textContent?.startsWith(APPS[index]!.title)).toBe(true);
    }
  });

  it("先頭のMatchFavだけを注目例として大きく見せる", () => {
    const featured = items().map((item) => item.classList.contains("project-featured"));
    expect(featured).toEqual([true, false, false, false, false]);
  });

  it("アプリの画像を、同じ画像を別タブで開くリンクにする", () => {
    for (const [index, app] of APPS.entries()) {
      const image = items()[index]?.querySelector("img");
      const link = image?.closest("a");
      expect(image?.getAttribute("src")).toBe(app.image);
      expect(image?.getAttribute("alt")).toContain(app.title);
      expect(image?.getAttribute("loading")).toBe("lazy");
      const [width, height] = ["width", "height"].map((name) => Number(image?.getAttribute(name)));
      expect(width! / height!).toBe(16 / 10);
      expect(link?.getAttribute("href")).toBe(app.image);
      expect(link?.getAttribute("target")).toBe("_blank");
      expect(link?.getAttribute("rel")).toBe("noopener");
      expect(link?.getAttribute("aria-label")).toContain(app.title);
      expect(link?.getAttribute("aria-label")).toContain("別タブ");
    }
  });

  it("どの項目からもコードへ案内せず、外部リンクはMatchFavの公開サイトだけにする", () => {
    const links = items().map((item) =>
      [...item.querySelectorAll("a")].map((link) => link.getAttribute("href")),
    );
    expect(links).toEqual([
      ["/apps/matchfav.webp", "https://matchfav.com/"],
      ...APPS.slice(1).map((app) => [app.image]),
    ]);
    expect(section()?.innerHTML.match(/github|コードを見る/gi)).toBeNull();
    const site = section()?.querySelector('a[href="https://matchfav.com/"]');
    expect(site?.textContent).toBe("MatchFavを見る");
  });

  it("一部の画面がデモ用であることと、提供していないアプリがあることを断る", () => {
    expect(section()?.textContent).toContain("一部の画面にはデモ用のデータを使用しています。");
    expect(section()?.textContent).toContain("現在は提供していないアプリも含みます。");
  });

  it("公開画面もあるため、画像の読み上げで一律に「デモ」と呼ばない", () => {
    const labels = items().flatMap((item) => [
      item.querySelector("img")?.getAttribute("alt"),
      item.querySelector("a")?.getAttribute("aria-label"),
    ]);
    expect(labels.filter((label) => label?.includes("デモ"))).toEqual([]);
  });

  it("以前の名前「公開プロジェクト」が残らない", () => {
    const pages = ["index.html", "works.html", "services.html"];
    expect(pages.filter((file) => read(file).includes("公開プロジェクト"))).toEqual([]);
  });

  it("受託・代表参画の実績とは混ぜない", () => {
    expect(section()?.querySelector("h2")?.textContent).toBe("開発したアプリ");
    expect(section()?.querySelector("article")).toBeNull();
    expect(section()?.closest("#genai, #agent, #cloud")).toBeNull();
    expect(parse("works.html").querySelectorAll("article")).toHaveLength(14);
  });

  it("実績ページの冒頭から、最初の実績より前にある導線で移動できる", () => {
    const works = parse("works.html");
    const jump = works.querySelector('main a[href="#projects"]');
    expect(jump?.textContent).toBe("開発したアプリ");
    expect(jump!.compareDocumentPosition(works.getElementById("genai")!) & FOLLOWS).toBeTruthy();
  });

  it("トップの実績欄で「すべての実績を表示」の次に導線を置く", () => {
    const links = [...parse("index.html").querySelectorAll("#works a")].map((link) => [
      link.textContent,
      link.getAttribute("href"),
    ]);
    expect(links).toEqual([
      ["すべての実績を表示", "/works"],
      ["開発したアプリを表示", "/works#projects"],
    ]);
  });
});

describe("開発チームのAI活用支援", () => {
  it("生成AIの導入支援の中で、手順と関連実績のリンクの後に紹介する", () => {
    const genai = parse("services.html").getElementById("genai");
    const support = genai?.querySelector("#development");
    expect(support?.querySelector("h3")?.textContent).toBe("開発チームのAI活用支援");
    expect(genai?.querySelectorAll("ol li")).toHaveLength(3);
    const related = genai?.querySelector('a[href="/works#genai"]');
    expect(related?.textContent).toBe("関連する実績を見る");
    expect(related!.compareDocumentPosition(support!) & FOLLOWS).toBeTruthy();
  });

  it("日々使うツールを挙げ、開発したアプリと互いに移動できる", () => {
    const support = parse("services.html").getElementById("development");
    for (const tool of ["Claude Code", "Codex", "Cursor"]) {
      expect(support?.textContent).toContain(tool);
    }
    const apps = support?.querySelector('a[href="/works#projects"]');
    expect(apps?.textContent).toBe("開発したアプリを見る");
    const back = parse("works.html").querySelector('#projects a[href="/services#development"]');
    expect(back?.textContent).toBe("開発チーム向けの支援を見る");
  });

  it("トップの生成AIの導入支援で、開発業務も対象だとわかる", () => {
    const card = parse("index.html").querySelector('a[href="/services#genai"]');
    expect(card?.textContent).toContain("開発業務");
  });
});

it("追加した枠の見た目が、配信する CSS に入っている", () => {
  const css = readdirSync(path.join(DIST, "assets"))
    .filter((file) => file.endsWith(".css"))
    .map((file) => read(`assets/${file}`))
    .join("");
  const added = [
    ".support",
    ".project-list",
    ".project-featured",
    ".projects-jump",
    ".projects-more",
  ];
  expect(added.filter((name) => !css.includes(name))).toEqual([]);
  expect(css.includes(".repository")).toBe(false);
});
