import { For, type JSX } from "solid-js";

/** 等角投影の座標。x は右手前、y は左手前、z は上へ伸びる。 */
export type Point = readonly [x: number, y: number, z: number];
type ScreenPoint = readonly [x: number, y: number];

interface Block {
  at: Point;
  size: Point;
}

const COS_30 = 0.866;
const BOW = 0.022;
const round = (value: number) => Math.round(value * 100) / 100;
export const project = ([x, y, z]: Point): ScreenPoint => [
  round((x - y) * COS_30),
  round((x + y) / 2 - z),
];

/** 手で引いた線に見えるよう、辺をわずかに弓なりにする。隣り合う面で辺がずれないよう、向きによらず同じ側へ曲げる。 */
function edge(from: ScreenPoint, to: ScreenPoint): string {
  const isForward = from[0] < to[0] || (from[0] === to[0] && from[1] < to[1]);
  const bow = isForward ? BOW : -BOW;
  const controlX = round((from[0] + to[0]) / 2 + (to[1] - from[1]) * bow);
  const controlY = round((from[1] + to[1]) / 2 - (to[0] - from[0]) * bow);
  return `Q${controlX} ${controlY} ${to[0]} ${to[1]}`;
}

export function line(start: Point, ...rest: Point[]): string {
  let from = project(start);
  let path = `M${from.join(" ")}`;
  for (const point of rest) {
    const to = project(point);
    path += edge(from, to);
    from = to;
  }
  return path;
}
export const face = (start: Point, ...rest: Point[]) => `${line(start, ...rest, start)}Z`;

/** 直方体の見える3面。色と動きは site.css の art-* が持つ。 */
export function Solid(props: Block): JSX.Element {
  const [x, y, z] = props.at;
  const [w, d, h] = props.size;
  const [right, front, top] = [x + w, y + d, z + h];
  return (
    <>
      <path class="art-top" d={face([x, y, top], [right, y, top], [right, front, top], [x, front, top])} />
      <path class="art-front" d={face([x, front, top], [right, front, top], [right, front, z], [x, front, z])} />
      <path class="art-side" d={face([right, y, top], [right, front, top], [right, front, z], [right, y, z])} />
    </>
  );
}

export function Shadow(props: { size: readonly [width: number, depth: number] }): JSX.Element {
  const [w, d] = props.size;
  return <path class="art-shadow" d={face([-5, 0, 0], [w, 0, 0], [w, d + 7, 0], [-5, d + 7, 0])} />;
}

const PLANES = {
  /** u は x、v は y に沿う水平面。 */
  top: `${COS_30} .5 ${-COS_30} .5`,
  /** u は x、v は下に沿う左手前の面。 */
  front: `${COS_30} .5 0 1`,
  /** u は奥、v は下に沿う右手前の面。 */
  side: `${COS_30} -.5 0 1`,
};

/** 中の図形を、at を原点とする面に貼り付ける。 */
export function Plane(props: {
  on: keyof typeof PLANES;
  at: Point;
  children: JSX.Element;
}): JSX.Element {
  return (
    <g transform={`matrix(${PLANES[props.on]} ${project(props.at).join(" ")})`}>{props.children}</g>
  );
}

/** 左手前を向く板。outline は front 面の座標で時計回りに並べ、奥へ depth だけ厚みを付ける。 */
export function Slab(props: {
  at: Point;
  outline: readonly (readonly [u: number, v: number])[];
  depth: number;
}): JSX.Element {
  const [x, y, z] = props.at;
  const { outline, depth } = props;
  const corner = ([u, v]: readonly [number, number], back = 0): Point => [x + u, y - back, z - v];
  const [first, ...others] = outline.map((point) => corner(point));
  const rims = outline.flatMap((from, index) => {
    const to = outline[(index + 1) % outline.length]!;
    const [du, dv] = [to[0] - from[0], to[1] - from[1]];
    if (du + dv <= 0) return [];
    const d = face(corner(from), corner(to), corner(to, depth), corner(from, depth));
    return [{ shade: du > dv ? "art-top" : "art-side", d }];
  });
  return (
    <>
      <For each={rims}>{(rim) => <path class={rim.shade} d={rim.d} />}</For>
      <path class="art-front" d={face(first!, ...others)} />
    </>
  );
}

/** 円柱。at は底面の中心。 */
export function Cylinder(props: { at: Point; radius: number; height: number }): JSX.Element {
  const [cx, bottom] = project(props.at);
  const top = bottom - props.height;
  const rx = round(props.radius * 1.2247);
  const ry = round(props.radius * 0.7071);
  const shadeX = round(cx + rx * 0.3);
  const shadeY = ry * 0.954;
  const body = `M${cx - rx} ${top}V${bottom}A${rx} ${ry} 0 0 0 ${cx + rx} ${bottom}V${top}`;
  const shade = `M${shadeX} ${round(top + shadeY)}V${round(bottom + shadeY)}A${rx} ${ry} 0 0 0 ${cx + rx} ${bottom}V${top}Z`;
  return (
    <>
      <path class="art-front" d={body} />
      <path class="art-shade" d={shade} />
      <path d={body} />
      <ellipse class="art-top" cx={cx} cy={top} rx={rx} ry={ry} />
    </>
  );
}
