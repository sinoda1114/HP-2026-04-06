const PLAYED = "is-played";
const VISIBLE_RATIO = 0.6;
const NOTICE_DELAY_MS = 200;
/** 固定ヘッダーの裏に隠れている分は、見えているうちに数えない。 */
const ROOT_MARGIN = "-84px 0px 0px";

/** 見えてから少し待ち、is-played を一度だけ付ける。待つ間に通り過ぎた要素は、次に見えたときに回す。動きは site.css が持つ。 */
export function playOnceInView(targets: ArrayLike<Element>): void {
  if (targets.length === 0 || typeof IntersectionObserver === "undefined") return;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const waiting = new Map<Element, number>();
  const observer = new IntersectionObserver(
    (entries) => {
      for (const { target, intersectionRatio } of entries) {
        window.clearTimeout(waiting.get(target));
        if (intersectionRatio < VISIBLE_RATIO) continue;
        const play = () => {
          target.classList.add(PLAYED);
          observer.unobserve(target);
        };
        waiting.set(target, window.setTimeout(play, NOTICE_DELAY_MS));
      }
    },
    { rootMargin: ROOT_MARGIN, threshold: VISIBLE_RATIO },
  );
  for (const target of Array.from(targets)) observer.observe(target);
}

/** 行にマウスを重ねるたび、中の絵を1回動かす。動いている途中なら、巻き戻さずそのまま続ける。 */
export function replayOnHover(rows: ArrayLike<Element>): void {
  for (const row of Array.from(rows)) {
    const picture = row.querySelector(".art");
    if (!picture) continue;
    row.addEventListener("pointerenter", (event) => {
      if ((event as PointerEvent).pointerType !== "mouse") return;
      const motions = picture.getAnimations({ subtree: true });
      if (motions.some(({ playState }) => playState === "running")) return;
      picture.classList.add(PLAYED);
      for (const motion of motions) motion.play();
    });
  }
}
