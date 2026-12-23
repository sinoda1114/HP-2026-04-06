// @vitest-environment node
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { JSDOM, VirtualConsole } from "jsdom";
import { describe, expect, it } from "vitest";

const DIST = path.resolve(import.meta.dirname, "../dist");
const ROW = 20;
const VIEWPORT = 800;

interface Options {
  viewport?: number;
  hasObserver?: boolean;
}

/**
 * ビルド済みの HTML と JS を、要素が文書順に 20px ずつ下へ並ぶ仮の配置で動かす。
 * IntersectionObserver は実物と同じく、最初の1回と、交差の有無が変わったときだけ知らせる。
 */
function open(file: string, { viewport = VIEWPORT, hasObserver = true }: Options = {}) {
  const { window } = new JSDOM(readFileSync(path.join(DIST, file), "utf8"), {
    runScripts: "dangerously",
    pretendToBeVisual: true,
    virtualConsole: new VirtualConsole(),
  });
  const { document } = window;
  const order = new Map([...document.querySelectorAll("*")].map((element, i) => [element, i]));
  let scrolled = 0;
  const topOf = (element: Element) => (order.get(element) ?? 0) * ROW - scrolled;

  window.Element.prototype.getBoundingClientRect = function (this: Element) {
    return { top: topOf(this), bottom: topOf(this) + ROW } as DOMRect;
  };

  const updates: (() => void)[] = [];
  class FakeObserver {
    seen = new Map<Element, boolean | undefined>();
    constructor(
      callback: (entries: Partial<IntersectionObserverEntry>[]) => void,
      { rootMargin = "0px 0px 0px" }: IntersectionObserverInit = {},
    ) {
      const [above = 0, , below = 0] = rootMargin.split(" ").map(parseFloat);
      updates.push(() => {
        const entries = [...this.seen].flatMap(([target, before]) => {
          const top = topOf(target);
          const isIntersecting = top < viewport + below && top + ROW > -above;
          this.seen.set(target, isIntersecting);
          if (before === isIntersecting) return [];
          return [{ target, isIntersecting, intersectionRatio: isIntersecting ? 1 : 0 }];
        });
        if (entries.length > 0) callback(entries);
      });
    }
    observe(target: Element) {
      this.seen.set(target, undefined);
    }
    unobserve(target: Element) {
      this.seen.delete(target);
    }
    disconnect() {
      this.seen.clear();
    }
  }
  Object.assign(window, {
    innerHeight: viewport,
    matchMedia: () => ({ matches: false, addEventListener() {}, removeEventListener() {} }),
    ...(hasObserver ? { IntersectionObserver: FakeObserver } : {}),
  });

  const scrollTo = (y: number) => {
    scrolled = y;
    for (const update of updates) update();
  };
  const script = document.querySelector<HTMLScriptElement>('script[type="module"]')!;
  const code = readFileSync(path.join(DIST, script.getAttribute("src")!), "utf8");
  window.eval(`(() => {${code}\n})()`);

  return {
    document,
    topOf,
    scrollTo,
    end: order.size * ROW,
    waiting: () => [...document.querySelectorAll(".is-waiting")],
    revealed: () => [...document.querySelectorAll(".is-revealed")],
  };
}

describe("スクロールで初めて見えるまとまりの出現", () => {
  it.each(["index.html", "services.html", "works.html"])(
    "%s は最初の画面の本文を隠さず、その下のまとまりだけを待たせる",
    (file) => {
      const { waiting, revealed, topOf } = open(file);
      expect(waiting().length).toBeGreaterThan(0);
      expect(waiting().filter((element) => topOf(element) < VIEWPORT)).toEqual([]);
      expect(revealed()).toEqual([]);
    },
  );

  it("画面に入ったまとまりだけが現れ、出入りしても隠れ直さない", () => {
    const { waiting, revealed, topOf, scrollTo } = open("works.html");
    scrollTo(0);
    expect(revealed()).toEqual([]);

    const first = waiting()[0]!;
    const last = waiting().at(-1)!;
    scrollTo(topOf(first) - VIEWPORT / 2);
    expect(revealed()).toContain(first);
    expect(waiting()).not.toContain(first);
    expect(waiting()).toContain(last);

    const shown = revealed();
    scrollTo(0);
    expect(revealed()).toEqual(shown);
  });

  it("ページの途中や末尾へ一気に飛んでも、通り過ぎた本文が隠れたまま残らない", () => {
    const { waiting, scrollTo, end } = open("works.html");
    scrollTo(0);
    expect(waiting().length).toBeGreaterThan(0);
    scrollTo(end - VIEWPORT);
    expect(waiting()).toEqual([]);
  });

  it("Tab で移った先のまとまりは、位置によらずすぐ現れる", () => {
    const { document, waiting, revealed, scrollTo } = open("index.html");
    scrollTo(0);
    const link = document.querySelector<HTMLAnchorElement>('#contact a[href^="mailto:"]')!;
    expect(link.closest(".is-waiting")).not.toBeNull();
    link.focus();
    expect(link.closest(".is-waiting")).toBeNull();
    expect(revealed()).toHaveLength(1);
    expect(waiting().length).toBeGreaterThan(0);
  });

  it("IntersectionObserver が無いブラウザでは何も隠さない", () => {
    expect(open("works.html", { hasObserver: false }).waiting()).toEqual([]);
  });

  it("トップの各区画、下層のサービスと実績、開発アプリを1件ずつの単位で扱う", () => {
    const expected = {
      "index.html": [
        "#services .sectTitle",
        "#services .service",
        "#works .sectTitle",
        "#works .work",
        "#company .sectTitle",
        "#company dl",
        "#contact .sectTitle",
        "#contact .email",
      ],
      "services.html": [".pic", ".detail h2", ".detail ol", ".support", "#contact .email"],
      "works.html": [".block .work", ".projects h2", ".project-list > li", "#contact .email"],
    };
    for (const [file, selectors] of Object.entries(expected)) {
      const { document, waiting } = open(file, { viewport: 0 });
      const groups = waiting();
      for (const selector of selectors) {
        const elements = [...document.querySelectorAll(selector)];
        expect(elements.length, selector).toBeGreaterThan(0);
        expect(elements.filter((el) => !groups.includes(el)), selector).toEqual([]);
      }
    }
  });

  it("まとまりが入れ子にならず、二重に浮き上がらない", () => {
    for (const file of ["index.html", "services.html", "works.html", "company.html"]) {
      const groups = open(file, { viewport: 0 }).waiting();
      const nested = groups.filter((element) => element.parentElement?.closest(".is-waiting"));
      expect(groups.length, file).toBeGreaterThan(0);
      expect(nested, file).toEqual([]);
    }
  });
});

describe("フェードの見た目", () => {
  const css = readdirSync(path.join(DIST, "assets"))
    .filter((file) => file.endsWith(".css"))
    .map((file) => readFileSync(path.join(DIST, "assets", file), "utf8"))
    .join("");
  const MOTION_ALLOWED =
    /@media screen and \(prefers-reduced-motion:\s*no-preference\)\{((?:[^{}]+\{[^{}]*\})+)\}/g;
  const allowed = [...css.matchAll(MOTION_ALLOWED)].map((match) => match[1]).join("");

  it("下層ページの本文だけが、動きを許可した画面でフェードする", () => {
    expect(allowed).toMatch(/main:not\(:has\(\.hero\)\)\{[^}]*animation:[^}]*page-enter/);
    expect(css.replaceAll(MOTION_ALLOWED, "")).not.toMatch(/animation:[^}]*page-enter/);
  });

  it("トップの見出し、説明文、ボタンが順にずれて現れる", () => {
    const delays = [".intro>h1", ".intro>p", ".intro>.actions"].map((selector) => {
      const rules = allowed.split("}").filter((rule) => rule.split("{")[0]?.includes(selector));
      expect(rules.join(), selector).toContain("animation");
      return parseFloat(rules.join().match(/animation-delay:([\d.]+)/)?.[1] ?? "0");
    });
    expect(delays).toEqual(delays.toSorted((a, b) => a - b));
    expect(new Set(delays).size).toBe(3);
  });

  it("隠す指定は動きを減らさない画面表示だけに限り、それ以外では本文が見える", () => {
    expect(allowed).toMatch(/\.is-waiting\{opacity:0\}/);
    expect(allowed).toMatch(/\.is-revealed\{[^}]*animation/);
    const always = css.replaceAll(MOTION_ALLOWED, "");
    expect(always).not.toMatch(/\.is-waiting|\.is-revealed|\.intro>/);
  });
});
