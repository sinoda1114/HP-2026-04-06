import { createEffect, createSignal, onCleanup, onMount, type JSX } from "solid-js";
import { draw } from "../hero/draw";

const DURATION_MS = 4600;
const MAX_PIXEL_RATIO = 2;
const MAX_BITMAP_SIDE = 2400;

/** 画素数を表示寸法に合わせ、変えたときだけ true を返す。寸法を変えると絵は消えるので、呼ぶ側で描き直す。 */
function fitBitmap(canvas: HTMLCanvasElement): boolean {
  const { clientWidth, clientHeight } = canvas;
  if (clientWidth === 0 || clientHeight === 0) return false;
  const ratio = Math.min(
    devicePixelRatio,
    MAX_PIXEL_RATIO,
    MAX_BITMAP_SIDE / Math.max(clientWidth, clientHeight),
  );
  const width = Math.round(clientWidth * ratio);
  const height = Math.round(clientHeight * ratio);
  if (canvas.width === width && canvas.height === height) return false;
  canvas.width = width;
  canvas.height = height;
  return true;
}

function watchSize(target: Element, onResize: () => void): () => void {
  if (typeof ResizeObserver === "undefined") {
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }
  const observer = new ResizeObserver(onResize);
  observer.observe(target);
  return () => observer.disconnect();
}

/** 表示中に1回だけ動き、完成図で止まる。動きを減らす設定では、はじめから完成図を見せる。 */
export function HeroMotion(): JSX.Element {
  let canvas!: HTMLCanvasElement;

  onMount(() => {
    const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
    const [finished, setFinished] = createSignal(reducedMotion.matches);
    const [inView, setInView] = createSignal(true);
    const [tabVisible, setTabVisible] = createSignal(!document.hidden);
    let elapsed = finished() ? DURATION_MS : 0;
    const paint = () => draw(canvas, elapsed / DURATION_MS);

    const followPreference = () => {
      if (!reducedMotion.matches || finished()) return;
      elapsed = DURATION_MS;
      paint();
      setFinished(true);
    };
    const followTab = () => setTabVisible(!document.hidden);
    const observer = new IntersectionObserver((entries) =>
      setInView(entries.at(-1)?.isIntersecting ?? true),
    );

    reducedMotion.addEventListener("change", followPreference);
    document.addEventListener("visibilitychange", followTab);
    observer.observe(canvas);
    fitBitmap(canvas);
    paint();
    const stopWatchingSize = watchSize(canvas, () => {
      if (fitBitmap(canvas)) paint();
    });

    createEffect(() => {
      if (finished() || !inView() || !tabVisible()) return;
      // 離れていた時間を数えないよう、再開のたびに基準の時刻を取り直す。
      let last: number | undefined;
      let frame = requestAnimationFrame(function tick(now) {
        elapsed = Math.min(DURATION_MS, elapsed + now - (last ?? now));
        last = now;
        paint();
        if (elapsed < DURATION_MS) frame = requestAnimationFrame(tick);
        else setFinished(true);
      });
      onCleanup(() => cancelAnimationFrame(frame));
    });

    onCleanup(() => {
      stopWatchingSize();
      reducedMotion.removeEventListener("change", followPreference);
      document.removeEventListener("visibilitychange", followTab);
      observer.disconnect();
    });
  });

  return (
    <div class="visual">
      <canvas ref={canvas} aria-hidden="true" />
    </div>
  );
}
