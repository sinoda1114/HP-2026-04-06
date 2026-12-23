import type { JSX } from "solid-js";
import { Header } from "./components/Header";
import { HeroMotion } from "./components/HeroMotion";

/** ブラウザで hydrate する部品。ここに無い部品は HTML だけが配られる。 */
export const islands = {
  header: Header,
  hero: HeroMotion,
} satisfies Record<string, (props: { path: string }) => JSX.Element>;

export type IslandName = keyof typeof islands;
