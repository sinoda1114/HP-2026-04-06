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

/** ステータスランプ付きのサーバーラック。 */
function Rack(): JSX.Element {
  const width = 46;
  const depth = 40;
  const height = 68;
  const panel = (from: number, to: number, bottom: number, up: number) =>
    face(
      [from, depth, bottom + up],
      [to, depth, bottom + up],
      [to, depth, bottom],
      [from, depth, bottom],
    );
  const slot = (from: number, to: number, z: number) => line([from, depth, z], [to, depth, z]);
  const lamp = (x: number, z: number) => {
    const [cx, cy] = project([x, depth, z]);
    return (
      <>
        <circle class="art-lamp" cx={cx} cy={cy} r="2.1" />
        <circle class="art-lamp-on" cx={cx} cy={cy} r="2.1" />
      </>
    );
  };
  return (
    <g transform="translate(57 72)">
      <Shadow size={[width, depth]} />
      <Solid at={[0, 0, 0]} size={[width, depth, height]} />
      <path class="art-panel" d={panel(4, 42, 47, 16)} />
      {lamp(10, 55)}
      <path class="art-text" d={slot(18, 37, 57.5)} />
      <path class="art-text" d={slot(18, 30, 52.5)} />
      <path class="art-panel" d={panel(4, 42, 26, 17)} />
      {lamp(10, 34.5)}
      <path class="art-accent" d={panel(18, 37, 30.5, 8)} />
      <path class="art-panel" d={panel(4, 42, 6, 16)} />
      {lamp(10, 14)}
      <path class="art-text" d={slot(18, 37, 14)} />
    </g>
  );
}

const ILLUSTRATIONS: Record<ServiceId, () => JSX.Element> = {
  genai: Stairs,
  agent: Search,
  cloud: Rack,
};

export function ServiceIcon(props: { id: ServiceId }): JSX.Element {
  return (
    <svg class="art" aria-hidden="true" viewBox="0 0 120 120">
      {ILLUSTRATIONS[props.id]()}
    </svg>
  );
}
