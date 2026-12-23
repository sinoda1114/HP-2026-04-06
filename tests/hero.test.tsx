import { render } from "solid-js/web";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { HeroMotion } from "../src/components/HeroMotion";
import { draw } from "../src/hero/draw";

vi.mock("../src/hero/draw", () => ({ draw: vi.fn() }));
const { draw: drawCity } =
  await vi.importActual<typeof import("../src/hero/draw")>("../src/hero/draw");

interface Paint {
  progress: number;
  width: number;
  height: number;
}

const FRAME_MS = 50;

let dispose: (() => void) | undefined;
let frames: Map<number, FrameRequestCallback>;
let now: number;
let paints: Paint[];
let box: { width: number; height: number };
let reducedMotion: { matches: boolean; notify: () => void };
let reportIntersection: (isIntersecting: boolean) => void;
let notifyResize: () => void;

function advance(count: number) {
  for (let i = 0; i < count; i++) {
    now += FRAME_MS;
    const due = [...frames.values()];
    frames.clear();
    for (const callback of due) callback(now);
  }
}

const advanceSeconds = (seconds: number) => advance((seconds * 1000) / FRAME_MS);

function paintsDuring(count: number) {
  const before = paints.length;
  advance(count);
  return paints.length - before;
}

function resizeTo(width: number, height: number) {
  box = { width, height };
  notifyResize();
}

function setDocumentHidden(hidden: boolean) {
  vi.spyOn(document, "hidden", "get").mockReturnValue(hidden);
  document.dispatchEvent(new Event("visibilitychange"));
}

function setReducedMotion(matches: boolean) {
  reducedMotion.matches = matches;
  reducedMotion.notify();
}

function mount({ reduced = false } = {}) {
  reducedMotion.matches = reduced;
  dispose = render(() => <HeroMotion />, document.body);
}

const latest = () => paints.at(-1)!;

beforeEach(() => {
  frames = new Map();
  now = 1000;
  paints = [];
  box = { width: 1280, height: 640 };
  vi.mocked(draw).mockImplementation(({ width, height }, progress) => {
    paints.push({ progress, width, height });
  });
  vi.spyOn(Element.prototype, "clientWidth", "get").mockImplementation(() => box.width);
  vi.spyOn(Element.prototype, "clientHeight", "get").mockImplementation(() => box.height);
  vi.stubGlobal("devicePixelRatio", 1);

  let nextId = 0;
  vi.stubGlobal("requestAnimationFrame", (callback: FrameRequestCallback) => {
    frames.set(++nextId, callback);
    return nextId;
  });
  vi.stubGlobal("cancelAnimationFrame", (id: number) => frames.delete(id));

  const listeners = new Set<() => void>();
  reducedMotion = { matches: false, notify: () => listeners.forEach((l) => l()) };
  vi.stubGlobal("matchMedia", () => ({
    get matches() {
      return reducedMotion.matches;
    },
    addEventListener: (_: string, l: () => void) => listeners.add(l),
    removeEventListener: (_: string, l: () => void) => listeners.delete(l),
  }));

  vi.stubGlobal(
    "IntersectionObserver",
    class {
      constructor(callback: (entries: { isIntersecting: boolean }[]) => void) {
        reportIntersection = (isIntersecting) => callback([{ isIntersecting }]);
      }
      observe() {}
      disconnect() {}
    },
  );
  notifyResize = () => {};
  vi.stubGlobal(
    "ResizeObserver",
    class {
      constructor(private callback: () => void) {}
      observe() {
        notifyResize = this.callback;
      }
      disconnect() {
        notifyResize = () => {};
      }
    },
  );
});

afterEach(() => {
  dispose?.();
  dispose = undefined;
  document.body.replaceChildren();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

type Call = [name: string, ...values: unknown[]];

/** 呼ばれた命令と設定された値を、順に書き留める Canvas。 */
function recordCanvas(width: number, height: number) {
  const calls: Call[] = [];
  const gradient = () => ({ addColorStop() {} });
  const results: Record<string, () => unknown> = {
    createLinearGradient: gradient,
    createRadialGradient: gradient,
    createImageData: () => ({ data: new Uint8ClampedArray(192 * 192 * 4) }),
    createPattern: () => "紙の粒子",
  };
  const context = new Proxy({} as CanvasRenderingContext2D, {
    get:
      (_, name: string) =>
      (...args: unknown[]) => {
        calls.push([name, ...args]);
        return results[name]?.();
      },
    set: (_, name: string, value: unknown) => {
      calls.push([name, value]);
      return true;
    },
  });
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(context);
  vi.stubGlobal(
    "Path2D",
    class {
      constructor(readonly d: string) {}
    },
  );
  const canvas = document.createElement("canvas");
  Object.assign(canvas, { width, height });
  return { canvas, calls };
}

describe("都市の夜明けの絵", () => {
  /** 太陽の中心。画面の左上を原点とする。 */
  function sunAt(progress: number, width: number, height: number) {
    const { canvas, calls } = recordCanvas(width, height);
    drawCity(canvas, progress);
    const sun = calls.findIndex(([name]) => name === "arc");
    const frame = calls.slice(0, sun).findLast(([name]) => name === "setTransform")!;
    const [, scale, , , , left, top] = frame as [string, ...number[]];
    const [, x, y] = calls[sun] as [string, ...number[]];
    return { x: left! + scale! * x!, y: top! + scale! * y! };
  }

  /** 左右に反転して描くものの中心からの距離。ビルだけがこの描き方をする。 */
  function towerDistances(progress: number) {
    const { canvas, calls } = recordCanvas(1280, 620);
    drawCity(canvas, progress);
    return calls.flatMap(([name, x], i) => {
      const [next, scaleX] = calls[i + 1] ?? [];
      const isTower = name === "translate" && next === "scale" && Math.abs(Number(scaleX)) === 1;
      return isTower ? [Math.abs(Number(x))] : [];
    });
  }

  it.each([
    [390, 0.56],
    [740, 0.56],
    [741, 0.79],
    [1100, 0.79],
    [1101, 0.737],
    [1920, 0.737],
  ])("画面幅 %i では、画素数によらず同じ位置に太陽が来る", (width, position) => {
    vi.stubGlobal("innerWidth", width);
    for (const ratio of [1, 2]) {
      const bitmap = width * ratio;
      expect(Math.abs(sunAt(1, bitmap, 620 * ratio).x / bitmap - position)).toBeLessThan(0.025);
    }
  });

  it("左右の都市が中央へ近づき、太陽が昇る", () => {
    vi.stubGlobal("innerWidth", 1280);
    const start = towerDistances(0);
    const end = towerDistances(1);
    expect(start).toHaveLength(16);
    expect(end).toHaveLength(16);
    expect(end.every((distance, i) => distance < start[i]!)).toBe(true);
    expect(sunAt(1, 1280, 620).y).toBeLessThan(sunAt(0, 1280, 620).y);
  });
});

describe("ヒーローの動き", () => {
  it("操作なしで始まり、約4.6秒で完成図に届いて止まる", () => {
    mount();
    expect(paints).toEqual([{ progress: 0, width: 1280, height: 640 }]);
    advanceSeconds(4.4);
    expect(latest().progress).toBeGreaterThan(0.9);
    expect(latest().progress).toBeLessThan(1);
    advanceSeconds(0.4);
    expect(latest().progress).toBe(1);
    expect(frames.size).toBe(0);
    expect(paintsDuring(20)).toBe(0);
  });

  it("途中で戻らずに進む", () => {
    mount();
    advanceSeconds(5);
    const steps = paints.map(({ progress }) => progress);
    expect(steps).toEqual(steps.toSorted((a, b) => a - b));
  });

  it("操作ボタンを置かず、絵は読み上げない", () => {
    mount();
    advanceSeconds(5);
    expect(document.querySelector("button")).toBeNull();
    expect(document.querySelector("canvas")?.getAttribute("aria-hidden")).toBe("true");
  });

  it.each([
    ["画面外にある", (away: boolean) => reportIntersection(!away)],
    ["別のタブを見ている", setDocumentHidden],
  ])("%s間はフレームを予約せず、戻ると続きから動く", (_, leave) => {
    mount();
    advanceSeconds(1);
    const stopped = latest().progress;
    leave(true);
    expect(frames.size).toBe(0);
    now += 60_000;
    leave(false);
    advance(2);
    expect(latest().progress).toBeGreaterThan(stopped);
    expect(latest().progress - stopped).toBeLessThan(0.05);
    advanceSeconds(5);
    expect(latest().progress).toBe(1);
  });

  it("完成したあとは、画面やタブを離れて戻っても繰り返さない", () => {
    mount();
    advanceSeconds(5);
    const count = paints.length;
    reportIntersection(false);
    reportIntersection(true);
    setDocumentHidden(true);
    setDocumentHidden(false);
    expect(frames.size).toBe(0);
    expect(paints).toHaveLength(count);
  });

  it("動きを減らす設定では、最初から完成図だけを描く", () => {
    mount({ reduced: true });
    expect(paints).toEqual([{ progress: 1, width: 1280, height: 640 }]);
    expect(frames.size).toBe(0);
  });

  it("途中で動きを減らす設定に変わると完成図で止まり、戻しても動き出さない", () => {
    mount();
    advanceSeconds(1);
    setReducedMotion(true);
    expect(latest().progress).toBe(1);
    expect(frames.size).toBe(0);
    setReducedMotion(false);
    expect(frames.size).toBe(0);
  });

  it("取り外すと描画の予約も大きさの監視も残らない", () => {
    mount();
    advance(2);
    const count = paints.length;
    dispose?.();
    dispose = undefined;
    expect(frames.size).toBe(0);
    resizeTo(800, 500);
    expect(paints).toHaveLength(count);
  });
});

describe("ヒーローの大きさ", () => {
  it.each([
    ["等倍", 1, { width: 1280, height: 640 }, { width: 1280, height: 640 }],
    ["2倍", 2, { width: 390, height: 800 }, { width: 780, height: 1600 }],
    ["3倍の画面でも2倍まで", 3, { width: 390, height: 800 }, { width: 780, height: 1600 }],
    ["横長は幅2400まで", 2, { width: 1920, height: 800 }, { width: 2400, height: 1000 }],
    ["縦長は高さ2400まで", 2, { width: 800, height: 1600 }, { width: 1200, height: 2400 }],
  ])("最初の1枚から表示寸法に合わせる: %s", (_, ratio, css, bitmap) => {
    vi.stubGlobal("devicePixelRatio", ratio);
    box = css;
    mount();
    expect(paints).toEqual([{ progress: 0, ...bitmap }]);
  });

  it("再生中に大きさが変わると、同じ時点をその場で1回だけ描き直して動き続ける", () => {
    mount();
    advance(3);
    const { progress } = latest();
    const count = paints.length;
    resizeTo(800, 500);
    expect(paints.slice(count)).toEqual([{ progress, width: 800, height: 500 }]);
    expect(paintsDuring(5)).toBe(5);
  });

  it("完成後に大きさが変わると、完成図を1回だけ描き直す", () => {
    mount();
    advanceSeconds(5);
    const count = paints.length;
    resizeTo(800, 500);
    expect(paints.slice(count)).toEqual([{ progress: 1, width: 800, height: 500 }]);
    expect(frames.size).toBe(0);
  });

  it("大きさが同じ通知では描き直さない", () => {
    mount();
    notifyResize();
    expect(paints).toHaveLength(1);
  });

  it("大きさが0の間は前の寸法を保ち、戻ると合わせ直す", () => {
    mount();
    resizeTo(0, 0);
    expect(paints).toHaveLength(1);
    const { width, height } = document.querySelector("canvas")!;
    expect([width, height]).toEqual([1280, 640]);
    resizeTo(800, 500);
    expect(latest()).toEqual({ progress: 0, width: 800, height: 500 });
  });

  it("ResizeObserver がなければウィンドウの変化に合わせ、取り外すと追わない", () => {
    vi.stubGlobal("ResizeObserver", undefined);
    mount({ reduced: true });
    box = { width: 800, height: 500 };
    window.dispatchEvent(new Event("resize"));
    expect(paints).toHaveLength(2);
    expect(latest()).toEqual({ progress: 1, width: 800, height: 500 });
    dispose?.();
    dispose = undefined;
    box = { width: 600, height: 400 };
    window.dispatchEvent(new Event("resize"));
    expect(paints).toHaveLength(2);
  });
});
