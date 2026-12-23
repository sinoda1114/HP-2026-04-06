import { hydrate } from "solid-js/web";
import { islands, type IslandName } from "./islands";
import { playOnceInView, replayOnHover } from "./play-once";
import { revealOnScroll } from "./reveal";
import "./styles/design.css";
import "./styles/site.css";
import "./styles/projects.css";
import "./styles/reveal.css";

for (const element of document.querySelectorAll<HTMLElement>("[data-island]")) {
  const name = element.dataset.island as IslandName;
  const path = element.dataset.path ?? "/";
  const Component = islands[name];
  hydrate(() => <Component path={path} />, element, { renderId: name });
}

/** .pic は /services の大きな挿絵、.work はトップと /works の実績の行。 */
playOnceInView(document.querySelectorAll(".pic, .work > .art"));
replayOnHover(document.querySelectorAll(".work"));
revealOnScroll();
