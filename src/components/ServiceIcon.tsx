import { For, type JSX } from "solid-js";
import type { ServiceId } from "../content/services";
import { face, line, project, Shadow, Solid } from "./isometric";

/** 旗が立つ3段の階段。 */
function Stairs(): JSX.Element {
  const width = 42;
  const depth = 17;
  const rise = 14;
  const [poleX, poleY] = project([21, 8, rise * 3]);
  return (
    <g transform="translate(64 72)">
      <Shadow size={[width, depth * 3]} />
      <For each={[3, 2, 1]}>
        {(level) => (
          <Solid at={[0, (3 - level) * depth, 0]} size={[width, depth, level * rise]} />
        )}
      </For>
      <path
        class="art-side"
        d={face(
          [width, 0, 0],
          [width, 0, rise * 3],
          [width, depth, rise * 3],
          [width, depth, rise * 2],
          [width, depth * 2, rise * 2],
          [width, depth * 2, rise],
          [width, depth * 3, rise],
          [width, depth * 3, 0],
          [width, depth * 2, 0],
          [width, depth, 0],
        )}
      />
      <g transform={`translate(${poleX} ${poleY})`}>
        <ellipse class="art-front" rx="3.4" ry="2" />
        <path class="art-pole" d="M0 0V-37" />
        <path
          class="art-accent art-flag"
          d="M0-26C6-29 10-23 21-25.5L20.6-12.5C10-10 6-16 0-13Z"
        />
      </g>
    </g>
  );
}

/** 資料と虫眼鏡。 */
function Search(): JSX.Element {
  const top = 12;
  const row = (y: number, from: number, to: number) => line([from, y, top], [to, y, top]);
  return (
    <g transform="translate(65 40)">
      <Shadow size={[54, 64]} />
      <Solid at={[3, 2, 0]} size={[52, 62, 4]} />
      <Solid at={[-2, -1, 4]} size={[52, 62, 4]} />
      <Solid at={[1, 1, 8]} size={[52, 62, 4]} />
      <path class="art-title" d={row(9, 8, 30)} />
      <path class="art-text" d={row(19, 8, 45)} />
      <path class="art-text" d={row(27, 8, 40)} />
      <path class="art-text" d={row(37, 8, 45)} />
      <path class="art-text" d={row(45, 8, 34)} />
      <path class="art-text" d={row(53, 8, 42)} />
      <g class="art-lens">
        <path class="art-handle-edge" d="M18 16L35 25.8" />
        <path class="art-handle" d="M18 14.5L35 24.3" />
        <ellipse class="art-rim" cx="4" cy="8" rx="17" ry="9.8" />
        <ellipse class="art-glass" cx="4" cy="6" rx="17" ry="9.8" />
        <path class="art-glint" d="M-7 4.6C-5 1.6-1 0 3-.2" />
      </g>
    </g>
  );
}

/** 3台の機器からクラウドに接続し、稼働を確認する。 */
function CloudNetwork(): JSX.Element {
  const cloud = "M34 62C13 62 13 33 35 33C42 12 73 15 78 33C104 29 106 62 84 62Z";
  const check = "M46 42L55 51L72 33";
  const links = ["M21 84V78Q21 71 28 71H60", "M99 84V78Q99 71 92 71H60", "M60 98V43"];
  return (
    <>
      <For each={[[21, 84], [99, 84], [60, 98]]}>
        {([x, y]) => (
          <g class="art-cloud-node" transform={`translate(${x} ${y})`}>
            <Shadow size={[16, 16]} />
            <Solid at={[0, 0, 0]} size={[16, 16, 8]} />
          </g>
        )}
      </For>
      <For each={links}>{(d) => <path d={d} />}</For>
      <For each={links}>{(d) => <path class="art-cloud-flow" pathLength="1" d={d} />}</For>
      <g class="art-cloud">
        <path class="art-side" transform="translate(5 -3)" d={cloud} />
        <path class="art-top" d={cloud} />
        <path class="art-cloud-guide" d={check} />
        <path class="art-cloud-check" pathLength="1" d={check} />
      </g>
    </>
  );
}

const ILLUSTRATIONS: Record<ServiceId, () => JSX.Element> = {
  genai: Stairs,
  agent: Search,
  cloud: CloudNetwork,
};

export function ServiceIcon(props: { id: ServiceId }): JSX.Element {
  return (
    <svg class="art" aria-hidden="true" viewBox="0 0 120 120">
      {ILLUSTRATIONS[props.id]()}
    </svg>
  );
}
