// @vitest-environment node
import { readFileSync } from "node:fs";
import path from "node:path";
import { JSDOM, VirtualConsole } from "jsdom";
import { describe, expect, it } from "vitest";

const DIST = path.resolve(import.meta.dirname, "../dist");

/** ビルド済みの HTML に、その HTML が指す JS を適用する。 */
function open(file: string) {
  const errors: unknown[] = [];
  const virtualConsole = new VirtualConsole();
  virtualConsole.on("jsdomError", (error) => {
    const isNotImplemented = "type" in error && error.type === "not-implemented";
    if (!isNotImplemented) errors.push(error);
  });
  virtualConsole.on("error", (message) => errors.push(message));
  virtualConsole.on("warn", (message) => errors.push(message));

  const { window } = new JSDOM(readFileSync(path.join(DIST, file), "utf8"), {
    runScripts: "dangerously",
    pretendToBeVisual: true,
    virtualConsole,
  });
  const observed: Element[] = [];
  Object.assign(window, {
    matchMedia: () => ({ matches: false, addEventListener() {}, removeEventListener() {} }),
    IntersectionObserver: class {
      observe(target: Element) {
        observed.push(target);
      }
      disconnect() {}
    },
  });
  const { document } = window;
  const script = document.querySelector<HTMLScriptElement>('script[type="module"]')!;
  const code = readFileSync(path.join(DIST, script.getAttribute("src")!), "utf8");
  return { document, errors, observed, runClient: () => window.eval(`(() => {${code}\n})()`) };
}

describe("ビルド済みページの hydrate", () => {
  it("メニューは配信された要素のまま動き出す", () => {
    const { document, errors, runClient } = open("works.html");
    const before = document.querySelector<HTMLButtonElement>("#menu")!;
    const links = document.querySelectorAll("a").length;
    runClient();
    expect(document.querySelector("#menu")).toBe(before);
    expect(document.querySelectorAll("a")).toHaveLength(links);
    before.click();
    expect(before.getAttribute("aria-expanded")).toBe("true");
    expect(document.querySelector("#nav")?.classList.contains("open")).toBe(true);
    expect(errors).toEqual([]);
  });

  it("ヒーローは配信された canvas のまま動き出し、操作ボタンを足さない", () => {
    const { document, errors, runClient } = open("index.html");
    const canvas = document.querySelector(".hero .visual canvas");
    expect(canvas).not.toBeNull();
    runClient();
    expect(document.querySelectorAll("canvas")).toHaveLength(1);
    expect(document.querySelector("canvas")).toBe(canvas);
    expect(document.querySelector(".hero button")).toBeNull();
    expect(errors).toEqual([]);
  });

  it("サービスページの大きな挿絵3件は JS なしで描かれており、JS は3件だけを見張る", () => {
    const { document, errors, observed, runClient } = open("services.html");
    const pictures = ["genai", "agent", "cloud"].map((id) =>
      document.querySelector(`#${id} .pic`),
    );
    expect(pictures.every((picture) => picture?.querySelector("svg path"))).toBe(true);
    runClient();
    expect(observed).toEqual(pictures);
    expect(errors).toEqual([]);
  });

  it.each([
    ["index.html", 3],
    ["works.html", 14],
  ])("%s は実績の記事ではなく絵を %i 件とも見張り、マウスを重ねた行の絵を動かす", (file, count) => {
    const { document, errors, observed, runClient } = open(file);
    const pictures = [...document.querySelectorAll(".work > svg")];
    expect(pictures).toHaveLength(count);
    for (const picture of pictures) Object.assign(picture, { getAnimations: () => [] });
    runClient();
    expect(observed.filter((element) => element.closest(".work"))).toEqual(pictures);

    const { PointerEvent } = document.defaultView!;
    const row = pictures[1]!.closest(".work")!;
    row.dispatchEvent(new PointerEvent("pointerenter", { pointerType: "mouse" }));
    expect(document.querySelectorAll(".is-played")).toHaveLength(1);
    expect(pictures[1]!.classList.contains("is-played")).toBe(true);
    expect(errors).toEqual([]);
  });
});
