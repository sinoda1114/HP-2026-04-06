const WAITING = "is-waiting";
const REVEALED = "is-revealed";

/** 一緒に現れるまとまり。長い区画が狭い画面で丸ごと待たないよう細かく分け、二重に動かないよう入れ子にしない。 */
const GROUPS = [
  ".block > .sectTitle",
  ".block > .pic",
  ".block > div:not(.sectTitle, .pic) > *",
  ".projects > p",
  ".project-list > li",
].join();

/**
 * 下端から 64px 入ったら現れる。フッターより低い値なので、ページ末尾のまとまりも必ず届く。
 * 上側を広げてあるのは、リンクや End キーで飛び越えた本文も現れた扱いにするため。
 */
const ROOT_MARGIN = "99999px 0px -64px";

/** まだ画面の下にあるまとまりを待たせ、初めて見えたときに一度だけ出す。隠し方と動きは reveal.css が持つ。 */
export function revealOnScroll(): void {
  if (typeof IntersectionObserver === "undefined") return;

  const below = [...document.querySelectorAll(GROUPS)].filter(
    (group) => group.getBoundingClientRect().top >= innerHeight,
  );
  const reveal = (group: Element) => {
    group.classList.replace(WAITING, REVEALED);
    observer.unobserve(group);
  };
  const observer = new IntersectionObserver(
    (entries) => {
      for (const { target, isIntersecting } of entries) if (isIntersecting) reveal(target);
    },
    { rootMargin: ROOT_MARGIN },
  );
  for (const group of below) {
    group.classList.add(WAITING);
    observer.observe(group);
  }

  document.addEventListener("focusin", ({ target }) => {
    const group = target instanceof Element ? target.closest(`.${WAITING}`) : null;
    if (group) reveal(group);
  });
}
