import { render } from "solid-js/web";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { Header } from "../src/components/Header";

let dispose: () => void;

beforeEach(() => {
  dispose = render(() => <Header path="/works" />, document.body);
});
afterEach(() => {
  dispose();
  document.body.replaceChildren();
});

const menu = () => document.querySelector<HTMLButtonElement>("button[aria-controls]")!;
const nav = () => document.getElementById(menu().getAttribute("aria-controls")!)!;
const isOpen = () => {
  const expanded = menu().getAttribute("aria-expanded") === "true";
  expect(nav().classList.contains("open")).toBe(expanded);
  return expanded;
};
const press = (key: string) =>
  document.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true }));

describe("モバイルナビ", () => {
  it("キーボードで開くと最初のリンクにフォーカスする", () => {
    menu().focus();
    menu().click();
    expect(document.activeElement).toBe(nav().querySelector("a"));
  });

  it("ボタンで開閉する", () => {
    expect(isOpen()).toBe(false);
    menu().click();
    expect(isOpen()).toBe(true);
    menu().click();
    expect(isOpen()).toBe(false);
  });

  it("Escape で閉じ、フォーカスをボタンへ戻す", () => {
    menu().click();
    nav().querySelector("a")!.focus();
    press("Escape");
    expect(isOpen()).toBe(false);
    expect(document.activeElement).toBe(menu());
  });

  it("閉じているときの Escape はフォーカスを動かさない", () => {
    press("Escape");
    expect(document.activeElement).toBe(document.body);
  });

  it("メニューの外を押すと閉じる", () => {
    menu().click();
    document.body.click();
    expect(isOpen()).toBe(false);
  });

  it("Tab でヘッダーの外へ出ると閉じ、ヘッダーの中の移動では閉じない", () => {
    const outside = document.body.appendChild(document.createElement("button"));
    menu().click();
    nav().querySelector("a")!.focus();
    document.querySelector<HTMLElement>(".contact-link")!.focus();
    expect(isOpen()).toBe(true);
    outside.focus();
    expect(isOpen()).toBe(false);
    expect(document.activeElement).toBe(outside);
  });

  it("現在のページだけに aria-current を付ける", () => {
    const current = [...document.querySelectorAll('[aria-current="page"]')];
    expect(current.map((a) => a.getAttribute("href"))).toEqual(["/works"]);
  });
});
