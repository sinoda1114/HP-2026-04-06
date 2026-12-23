import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { playOnceInView, replayOnHover } from "../src/play-once";

let reducedMotion: boolean;
let scrollTo: (target: Element, visibleRatio: number) => void;

const played = () =>
  [...document.querySelectorAll(".pic")].flatMap((pic) =>
    pic.classList.contains("is-played") ? [pic.id] : [],
  );
const pic = (id: string) => document.getElementById(id)!;
const start = () => playOnceInView(document.querySelectorAll(".pic"));

beforeEach(() => {
  vi.useFakeTimers();
  reducedMotion = false;
  vi.stubGlobal("matchMedia", () => ({ matches: reducedMotion }));
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      ratios = new Map<Element, number | undefined>();
      /** 実物と同じく、最初の1回と threshold をまたいだときだけ知らせる。 */
      constructor(
        callback: (entries: Partial<IntersectionObserverEntry>[]) => void,
        { threshold = 0 }: { threshold?: number } = {},
      ) {
        const isPast = (ratio: number) => ratio > 0 && ratio >= threshold;
        const move = (target: Element, ratio: number) => {
          const before = this.ratios.get(target);
          this.ratios.set(target, ratio);
          if (before !== undefined && isPast(before) === isPast(ratio)) return;
          callback([{ target, intersectionRatio: ratio, isIntersecting: ratio > 0 }]);
        };
        scrollTo = (target, ratio) => {
          if (!this.ratios.has(target)) return;
          const from = this.ratios.get(target) ?? ratio;
          for (let step = 1; step <= 20; step++) move(target, from + ((ratio - from) * step) / 20);
        };
      }
      observe(target: Element) {
        this.ratios.set(target, undefined);
      }
      unobserve(target: Element) {
        this.ratios.delete(target);
      }
    },
  );
  scrollTo = () => {};
  document.body.innerHTML = `<div class="pic" id="a"></div><div class="pic" id="b"></div>`;
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  document.body.replaceChildren();
});

describe("挿絵を見えたときに1回だけ動かす", () => {
  it("見えてから約0.2秒待って動き、見えていない絵は動かない", () => {
    start();
    scrollTo(pic("a"), 1);
    scrollTo(pic("b"), 0);
    vi.advanceTimersByTime(150);
    expect(played()).toEqual([]);
    vi.advanceTimersByTime(100);
    expect(played()).toEqual(["a"]);
    vi.advanceTimersByTime(5000);
    expect(played()).toEqual(["a"]);
  });

  it("あとからスクロールで見えた絵も動く", () => {
    start();
    scrollTo(pic("b"), 0);
    vi.advanceTimersByTime(5000);
    scrollTo(pic("b"), 1);
    vi.advanceTimersByTime(250);
    expect(played()).toEqual(["b"]);
  });

  it("端が少し見えただけでは動かない", () => {
    start();
    scrollTo(pic("a"), 0.1);
    vi.advanceTimersByTime(5000);
    expect(played()).toEqual([]);
  });

  it("待つ間に通り過ぎた絵は動かず、戻ってきたときに動く", () => {
    start();
    scrollTo(pic("a"), 1);
    vi.advanceTimersByTime(100);
    scrollTo(pic("a"), 0);
    vi.advanceTimersByTime(5000);
    expect(played()).toEqual([]);
    scrollTo(pic("a"), 1);
    vi.advanceTimersByTime(250);
    expect(played()).toEqual(["a"]);
  });

  it("動いたあとは画面を出入りしても巻き戻らない", () => {
    start();
    scrollTo(pic("a"), 1);
    vi.advanceTimersByTime(250);
    scrollTo(pic("a"), 0);
    vi.advanceTimersByTime(5000);
    expect(played()).toEqual(["a"]);
  });

  it("動きを減らす設定では動かない", () => {
    reducedMotion = true;
    start();
    scrollTo(pic("a"), 1);
    vi.advanceTimersByTime(5000);
    expect(played()).toEqual([]);
  });
});

describe("IntersectionObserver が無いブラウザ", () => {
  it("止まらず、絵を元の姿のまま見せる", () => {
    vi.stubGlobal("IntersectionObserver", undefined);
    expect(start).not.toThrow();
    expect(played()).toEqual([]);
  });
});

describe("実績の行にマウスを重ねたときの再生", () => {
  /** 絵の部品1つ分の動き。実物と同じく、終わったあとの play() は最初から動かす。 */
  const createMotion = () => {
    const motion = {
      playState: "running",
      runs: 1,
      play: () => {
        if (motion.playState === "finished") motion.runs++;
        motion.playState = "running";
      },
    };
    return motion;
  };
  let motions: ReturnType<typeof createMotion>[];
  const row = () => document.querySelector(".work")!;
  const art = () => document.querySelector(".art")!;
  const move = (type: string, pointerType = "mouse") =>
    row().dispatchEvent(new PointerEvent(type, { pointerType }));
  const finish = () => motions.forEach((motion) => (motion.playState = "finished"));
  const runs = () => motions.map((motion) => motion.runs);

  beforeEach(() => {
    document.body.innerHTML = `<article class="work"><svg class="art"></svg><p>本文</p></article>`;
    motions = [];
    Object.assign(art(), { getAnimations: () => motions });
    replayOnHover(document.querySelectorAll(".work"));
  });

  it("動き終えた絵は、重ねるたびに最初から1回動く", () => {
    motions = [createMotion(), createMotion()];
    finish();
    move("pointerenter");
    expect(runs()).toEqual([2, 2]);
    finish();
    move("pointerenter");
    expect(runs()).toEqual([3, 3]);
  });

  it("マウスを外しても動かない", () => {
    motions = [createMotion()];
    finish();
    move("pointerenter");
    finish();
    move("pointerleave");
    expect(runs()).toEqual([2]);
  });

  it("一部がまだ動いている間に重ねても、途中で巻き戻さない", () => {
    motions = [createMotion(), createMotion()];
    motions[0]!.playState = "finished";
    move("pointerenter");
    expect(runs()).toEqual([1, 1]);
  });

  it("まだ動いていない絵は、重ねたときに動き始める", () => {
    move("pointerenter");
    expect(art().classList.contains("is-played")).toBe(true);
  });

  it("指で触れても動かない", () => {
    motions = [createMotion()];
    finish();
    move("pointerenter", "touch");
    expect(runs()).toEqual([1]);
  });
});
