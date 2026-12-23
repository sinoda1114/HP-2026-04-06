import { For, type JSX } from "solid-js";
import type { WorkMotif } from "../content/works";
import { Cylinder, line, Plane, type Point, project, Shadow, Slab, Solid } from "./isometric";

const rectangle = (width: number, height: number) =>
  [
    [0, 0],
    [0, -height],
    [width, -height],
    [width, 0],
  ] as const;

/** 吹き出しの輪郭。tail は下へ出る角の位置。 */
const bubble = (width: number, height: number, tail: number) =>
  [
    [4, -8],
    [0, -12],
    [0, 4 - height],
    [4, -height],
    [width - 4, -height],
    [width, 4 - height],
    [width, -12],
    [width - 4, -8],
    [tail + 10, -8],
    [tail, 0],
    [tail, -8],
  ] as const;

type Move =
  | "rise"
  | "lift"
  | "pop"
  | "speak"
  | "write"
  | "attach"
  | "feed"
  | "emerge"
  | "inspect"
  | "pencil"
  | "reach-back"
  | "reach-front"
  | "turn";

/** 動く部品。step の小さい順に元の姿へ戻る。動きは site.css の art-* が持つ。 */
function Part(props: {
  move: Move;
  step?: 1 | 2 | 3 | 4 | 5;
  children: JSX.Element;
}): JSX.Element {
  const step = props.step ? ` art-step-${props.step}` : "";
  return <g class={`art-move art-${props.move}${step}`}>{props.children}</g>;
}

/** 中の図形を、直方体の輪郭の内側だけに見せる。線の太さの分、1だけ外へ広げる。id はページ内で重ねない。 */
function Within(props: { id: string; at: Point; size: Point; children: JSX.Element }): JSX.Element {
  const [x, y, z] = props.at;
  const [w, d, h] = props.size;
  const [left, right] = [x - 1, x + w + 1];
  const [back, front] = [y - 1, y + d + 1];
  const top = z + h;
  const corners: Point[] = [
    [left, front, z],
    [right, front, z],
    [right, back, z],
    [right, back, top],
    [left, back, top],
    [left, front, top],
  ];
  return (
    <>
      <clipPath id={props.id}>
        <path d={`M${corners.map((corner) => project(corner).join(" ")).join("L")}Z`} />
      </clipPath>
      <g clip-path={`url(#${props.id})`}>{props.children}</g>
    </>
  );
}

/** 向かい合う2つの吹き出し。 */
function Dialogue(): JSX.Element {
  return (
    <g transform="translate(50 62)">
      <Shadow size={[60, 34]} />
      <Slab at={[12, 6, 8]} outline={bubble(54, 46, 34)} depth={5} />
      <Plane on="front" at={[12, 6, 8]}>
        <Part move="write">
          <path class="art-text" d="M9-37H44M9-28H45M9-19H32" />
        </Part>
      </Plane>
      <g class="art-tint">
        <Part move="speak" step={2}>
          <Slab at={[0, 38, 0]} outline={bubble(44, 36, 8)} depth={5} />
          <Plane on="front" at={[0, 38, 0]}>
            <For each={[12, 22, 32]}>
              {(x, index) => (
                <Part move="pop" step={([3, 4, 5] as const)[index()]}>
                  <circle class="art-panel" cx={x} cy="-22" r="2.8" />
                </Part>
              )}
            </For>
          </Plane>
        </Part>
      </g>
    </g>
  );
}

function Bar(props: { x: number; height: number; step?: 1 | 2 }): JSX.Element {
  const block = { at: [props.x, 7, 4], size: [12, 12, props.height] } as const;
  return (
    <Within id={`bar-${props.x}`} {...block}>
      <Part move="rise" step={props.step}>
        <Solid {...block} />
      </Part>
    </Within>
  );
}

/** 評価項目の台紙と、伸びていく棒グラフ。 */
function BarChart(): JSX.Element {
  return (
    <g transform="translate(56 42)">
      <Shadow size={[60, 52]} />
      <Solid at={[0, 0, 0]} size={[60, 52, 4]} />
      <Bar x={6} height={14} />
      <Bar x={24} height={27} step={1} />
      <g class="art-tint">
        <Bar x={42} height={42} step={2} />
      </g>
      <For each={[29, 42]}>
        {(y, index) => (
          <Part move="pop" step={index() === 0 ? 3 : 4}>
            <path
              class="art-ink"
              transform={`translate(${project([9, y, 4]).join(" ")})`}
              d="M-4 0L-1 3L5-5"
            />
          </Part>
        )}
      </For>
      <Plane on="top" at={[0, 0, 4]}>
        <path class="art-text" d="M20 29H51M20 42H43" />
      </Plane>
    </g>
  );
}

/** 記事のページと、確認済みの印。 */
function CheckedPage(): JSX.Element {
  const badge = [35, 24, 2] as const;
  return (
    <g transform="translate(47 69)">
      <Shadow size={[56, 26]} />
      <Slab at={[9, 4, 0]} outline={rectangle(48, 62)} depth={3} />
      <Slab at={[0, 16, 0]} outline={rectangle(48, 62)} depth={3} />
      <Plane on="front" at={[0, 16, 0]}>
        <path class="art-side" d="M6-55H42V-37H6Z" />
        <Part move="write">
          <path class="art-title" d="M7-29H29" />
        </Part>
        <Part move="write" step={1}>
          <path class="art-text" d="M7-21H41M7-14H33M7-7H28" />
        </Part>
      </Plane>
      <g class="art-tint">
        <Part move="pop" step={3}>
          <Plane on="front" at={[badge[0], badge[1] - 5, badge[2]]}>
            <circle class="art-side" cx="13" cy="-13" r="13" />
          </Plane>
          <Plane on="front" at={badge}>
            <circle class="art-front" cx="13" cy="-13" r="13" />
            <Part move="pop" step={5}>
              <path class="art-ink" d="M7-13L12-8L20-19" />
            </Part>
          </Plane>
        </Part>
      </g>
    </g>
  );
}

/** 箱を通すと加工して送り出す、ベルトコンベヤー。 */
function Conveyor(): JSX.Element {
  const rollers = (from: number, count: number) => (
    <Plane on="front" at={[from, 30, 8]}>
      <For each={Array.from({ length: count }, (_, index) => 5 + index * 10)}>
        {(x) => <circle class="art-panel" cx={x} cy="-3" r="1.7" />}
      </For>
    </Plane>
  );
  return (
    <g transform="translate(43 45)">
      <Shadow size={[84, 28]} />
      <Solid at={[5, 12, 0]} size={[6, 16, 8]} />
      <Solid at={[0, 10, 8]} size={[30, 20, 6]} />
      {rollers(0, 3)}
      <Part move="feed">
        <Solid at={[7, 13, 14]} size={[14, 14, 13]} />
      </Part>
      <Solid at={[30, 4, 0]} size={[24, 32, 46]} />
      <Plane on="front" at={[30, 36, 0]}>
        <path class="art-panel" d="M4-40H20V-27H4Z" />
        <path class="art-text" d="M7-35H17M7-31H13" />
        <Part move="pop" step={1}>
          <circle class="art-lamp" cx="6" cy="-20" r="1.8" />
        </Part>
        <Part move="pop" step={2}>
          <circle class="art-lamp" cx="12" cy="-20" r="1.8" />
        </Part>
      </Plane>
      <Plane on="side" at={[54, 36, 0]}>
        <path class="art-hole" d="M5-14V-33H27V-14Z" />
      </Plane>
      <Solid at={[73, 12, 0]} size={[6, 16, 8]} />
      <Solid at={[54, 10, 8]} size={[30, 20, 6]} />
      {rollers(54, 3)}
      <g class="art-tint">
        <Within id="conveyor-exit" at={[54, 9, 14]} size={[23, 22, 19]}>
          <Part move="emerge" step={3}>
            <Solid at={[63, 13, 14]} size={[14, 14, 13]} />
          </Part>
        </Within>
      </g>
    </g>
  );
}

/** 差し込み欄のある指示文の用紙と鉛筆。 */
function PromptSheet(): JSX.Element {
  const [tipX, tipY] = project([36, 57, 4]);
  return (
    <g transform="translate(64 36)">
      <Shadow size={[56, 66]} />
      <Solid at={[0, 0, 0]} size={[56, 66, 5]} />
      <Plane on="top" at={[0, 0, 5]}>
        <path class="art-title" d="M8 9H29" />
        <Part move="write">
          <path class="art-accent" d="M8 18H28V26H8Z" />
        </Part>
        <Part move="write" step={1}>
          <path class="art-accent" d="M8 42H24V50H8Z" />
        </Part>
        <path class="art-text" d="M33 22H48M8 34H48M29 46H48" />
        <Part move="write" step={3}>
          <path class="art-text" d="M8 58H30" />
        </Part>
      </Plane>
      <Part move="pencil" step={3}>
        <g transform={`translate(${tipX} ${tipY}) rotate(40)`}>
          <path class="art-panel" d="M0 0L-5-12H5Z" />
          <g class="art-tint">
            <path class="art-front" d="M-5-12V-54H0V-12Z" />
            <path class="art-side" d="M0-12V-54H5V-12Z" />
          </g>
          <path class="art-top" d="M-5-54V-60Q0-64 5-60V-54Z" />
        </g>
      </Part>
    </g>
  );
}

/** 柱と三角屋根のある銀行の建物。 */
function Bank(): JSX.Element {
  return (
    <g transform="translate(52 54)">
      <Shadow size={[62, 44]} />
      <Solid at={[0, 0, 0]} size={[62, 44, 4]} />
      <Solid at={[3, 3, 4]} size={[56, 38, 4]} />
      <Solid at={[8, 6, 8]} size={[46, 24, 28]} />
      <Plane on="front" at={[8, 30, 8]}>
        <path class="art-accent" d="M17 0V-20H29V0Z" />
      </Plane>
      <For each={[11, 24, 38, 51]}>
        {(x, index) => (
          <Within id={`pillar-${x}`} at={[x - 2.7, 33.3, 8]} size={[5.4, 5.4, 28]}>
            <Part move="rise" step={([undefined, 1, 2, 3] as const)[index()]}>
              <Cylinder at={[x, 36, 8]} radius={2.7} height={28} />
            </Part>
          </Within>
        )}
      </For>
      <Part move="lift" step={4}>
        <Solid at={[4, 4, 36]} size={[54, 36, 5]} />
        <Slab
          at={[4, 40, 41]}
          outline={[
            [0, 0],
            [27, -18],
            [54, 0],
          ]}
          depth={36}
        />
        <Plane on="front" at={[4, 40, 41]}>
          <circle class="art-accent" cx="27" cy="-7" r="4" />
        </Plane>
      </Part>
    </g>
  );
}

/** 重ねた写真と、ひもで付いたタグ。 */
function PhotoTag(): JSX.Element {
  return (
    <g transform="translate(43 51)">
      <Shadow size={[66, 34]} />
      <Slab at={[12, 6, 0]} outline={rectangle(56, 46)} depth={3} />
      <Slab at={[0, 24, 0]} outline={rectangle(58, 47)} depth={3} />
      <Plane on="front" at={[0, 24, 0]}>
        <path class="art-panel" d="M5-42H53V-7H5Z" />
        <circle class="art-accent" cx="42" cy="-33" r="4" />
        <path class="art-side" d="M5-7L20-30L36-7Z" />
        <path class="art-front" d="M25-7L38-23L53-7Z" />
      </Plane>
      <g class="art-tint">
        <Part move="attach">
          <Slab
            at={[36, 38, -5]}
            outline={[
              [0, -9],
              [7, -18],
              [34, -18],
              [34, 0],
              [7, 0],
            ]}
            depth={3}
          />
          <Plane on="front" at={[36, 38, -5]}>
            <Part move="write" step={3}>
              <path class="art-panel" d="M16-9H28" />
            </Part>
            <circle class="art-panel" cx="8" cy="-9" r="2.4" />
            <path class="art-ink" d="M8-9C-3-12-3-25 7-27" />
          </Plane>
        </Part>
      </g>
    </g>
  );
}

/** 見出し付きの札をそろえて立てた、資料箱。 */
function CardFile(): JSX.Element {
  const card = (tab: number) =>
    [
      [0, 0],
      [0, -38],
      [tab, -38],
      [tab, -43],
      [tab + 12, -43],
      [tab + 12, -38],
      [50, -38],
      [50, 0],
    ] as const;
  return (
    <g transform="translate(56 48)">
      <Shadow size={[60, 52]} />
      <Solid at={[0, 0, 0]} size={[60, 4, 24]} />
      <Solid at={[0, 4, 0]} size={[4, 44, 24]} />
      <For each={[0, 1, 2, 3]}>
        {(index) => (
          <g class={index === 2 ? "art-tint" : undefined}>
            <Part move="lift" step={([undefined, 1, 2, 3] as const)[index]}>
              <Slab at={[5, 13 + index * 10, 2]} outline={card(2 + index * 11)} depth={2} />
            </Part>
          </g>
        )}
      </For>
      <Solid at={[56, 4, 0]} size={[4, 44, 24]} />
      <Solid at={[0, 48, 0]} size={[60, 4, 24]} />
      <Plane on="front" at={[0, 52, 0]}>
        <path class="art-panel" d="M19-17H41V-8H19Z" />
        <path class="art-text" d="M24-12.5H36" />
      </Plane>
    </g>
  );
}

/** 中央の箱から、資料・データ・外部機能へつながる線。 */
function Hub(): JSX.Element {
  const plug = (at: Point) => {
    const [cx, cy] = project(at);
    return <ellipse class="art-accent" cx={cx} cy={cy} rx="3.4" ry="2" />;
  };
  return (
    <g transform="translate(60 27)">
      <g transform="translate(0 12)">
        <Shadow size={[62, 56]} />
      </g>
      <For each={[0, 5, 10]}>{(z) => <Solid at={[0, 34, z]} size={[16, 16, 5]} />}</For>
      <Cylinder at={[42, 8, 0]} radius={9} height={8} />
      <Cylinder at={[42, 8, 8]} radius={9} height={8} />
      <Part move="reach-back">
        <path class="art-ink" d={line([8, 42, 15], [42, 42, 15]) + line([42, 8, 16], [42, 42, 16])} />
      </Part>
      <Part move="pop" step={1}>{plug([8, 42, 15])}</Part>
      <Part move="pop" step={2}>{plug([42, 8, 16])}</Part>
      <g class="art-tint">
        <Solid at={[31, 31, 0]} size={[22, 22, 34]} />
      </g>
      <Solid at={[34, 70, 0]} size={[16, 16, 12]} />
      <Solid at={[70, 34, 0]} size={[16, 16, 12]} />
      <Part move="reach-front" step={3}>
        <path class="art-ink" d={line([42, 53, 18], [42, 78, 12]) + line([53, 42, 18], [78, 42, 12])} />
      </Part>
      <Part move="pop" step={4}>{plug([42, 78, 12])}</Part>
      <Part move="pop" step={5}>{plug([78, 42, 12])}</Part>
    </g>
  );
}

/** データベースと、並べた候補から選んだ1つのモデル。 */
function Database(): JSX.Element {
  return (
    <g transform="translate(53 38)">
      <Shadow size={[72, 52]} />
      <path class="art-ink" d={line([22, 30, 0], [60, 30, 0])} />
      <Cylinder at={[22, 44, 0]} radius={20} height={13} />
      <Part move="lift">
        <Cylinder at={[22, 44, 13]} radius={20} height={13} />
      </Part>
      <Part move="lift" step={1}>
        <Cylinder at={[22, 44, 26]} radius={20} height={13} />
      </Part>
      <Solid at={[56, 0, 0]} size={[16, 16, 16]} />
      <g class="art-tint">
        <Within id="chosen-model" at={[56, 22, 0]} size={[16, 16, 26]}>
          <Part move="rise" step={3}>
            <Solid at={[56, 22, 0]} size={[16, 16, 26]} />
          </Part>
        </Within>
      </g>
      <Solid at={[56, 44, 0]} size={[16, 16, 16]} />
    </g>
  );
}

function Server(props: {
  x: number;
  y: number;
  height: number;
  step?: 1 | 2 | 3;
}): JSX.Element {
  const width = 20;
  const block = { at: [props.x, props.y, 6], size: [width, width, props.height] } as const;
  const units = Array.from({ length: Math.floor(props.height / 10) }, (_, index) => -6 - index * 10);
  return (
    <Within id={`server-${props.x}-${props.y}`} {...block}>
      <Part move="rise" step={props.step}>
        <Solid {...block} />
        <Plane on="front" at={[props.x, props.y + width, 6]}>
          <For each={units}>
            {(v) => (
              <>
                <circle class="art-lamp" cx="5" cy={v} r="1.7" />
                <path class="art-text" d={`M10 ${v}H16`} />
              </>
            )}
          </For>
        </Plane>
      </Part>
    </Within>
  );
}

/** 1枚の基盤に載るサーバー群。 */
function ServerGroup(): JSX.Element {
  return (
    <g transform="translate(59 51)">
      <Shadow size={[62, 60]} />
      <Solid at={[0, 0, 0]} size={[62, 60, 6]} />
      <Server x={7} y={6} height={42} />
      <Server x={35} y={6} height={32} step={1} />
      <Server x={7} y={34} height={32} step={2} />
      <g class="art-tint">
        <Server x={35} y={34} height={22} step={3} />
      </g>
    </g>
  );
}

/** データ基盤に虫眼鏡を当て、要件表を順に確認する。 */
function RequirementsReview(): JSX.Element {
  return (
    <>
      <g transform="translate(16 79)">
        <path class="art-shadow" d="M-9 3L46 35L59 28L4-4Z" />
        <Slab at={[0, 0, 0]} outline={rectangle(52, 66)} depth={4} />
        <Plane on="front" at={[0, 0, 0]}>
          <path class="art-top" d="M4-61H48V-5H4Z" />
          <path class="art-accent" d="M16-68H36V-56H16Z" />
          <path class="art-title" d="M11-46H40" />
          <path class="art-text" d="M25-32H41M25-17H38" />
          <Part move="pop" step={2}>
            <path class="art-title" d="M10-33L14-29L21-37" />
          </Part>
          <Part move="pop" step={4}>
            <path class="art-title" d="M10-18L14-14L21-22" />
          </Part>
        </Plane>
      </g>
      <g transform="translate(86 75)">
        <ellipse class="art-shadow" cx="-3" cy="4" rx="25" ry="13" />
        <For each={[0, 13, 26]}>
          {(z) => <Cylinder at={[0, 0, z]} radius={18} height={13} />}
        </For>
      </g>
      <Part move="inspect">
        <path class="art-handle-edge" d="M88 84L104 100" />
        <path class="art-handle" d="M90 83L106 99" />
        <circle class="art-glass" cx="78" cy="72" r="17" />
        <path class="art-glint" d="M67 68Q70 60 78 60" />
      </Part>
    </>
  );
}

/** サーバーの上に掛かる錠前。 */
function Padlock(): JSX.Element {
  /** 持ち上がっても足が切れて見えないよう、本体の中まで伸ばして上面で切り抜く。 */
  const shackle = (shade: string) => (
    <>
      <g clip-path="url(#lock-top)">
        <Part move="lift">
          <path class={shade} d="M6 10V-10A12 12 0 0 1 30-10V10H25V-10A7 7 0 0 0 11-10V10Z" />
        </Part>
      </g>
      <path d="M6 0H11M25 0H30" />
    </>
  );
  return (
    <g transform="translate(55 49)">
      <Shadow size={[60, 48]} />
      <Solid at={[0, 0, 0]} size={[60, 48, 12]} />
      <Plane on="front" at={[0, 48, 0]}>
        <Part move="pop" step={4}>
          <circle class="art-lamp" cx="8" cy="-6" r="1.8" />
        </Part>
        <Part move="pop" step={5}>
          <circle class="art-lamp" cx="15" cy="-6" r="1.8" />
        </Part>
        <path class="art-text" d="M24-6H52" />
      </Plane>
      <g class="art-tint">
        <Solid at={[12, 15, 12]} size={[36, 17, 28]} />
      </g>
      <clipPath id="lock-top">
        <path d="M4 0V-36H32V0Z" />
      </clipPath>
      <Plane on="front" at={[12, 21, 40]}>
        {shackle("art-side")}
      </Plane>
      <Plane on="front" at={[12, 26, 40]}>
        {shackle("art-top")}
      </Plane>
      <Plane on="front" at={[12, 32, 12]}>
        <Part move="turn" step={2}>
          <path class="art-panel" d="M16.4-13V-7H19.6V-13A4 4 0 1 0 16.4-13Z" />
        </Part>
      </Plane>
    </g>
  );
}

/** 会話画面を開いたノートパソコン。 */
function Laptop(): JSX.Element {
  return (
    <g transform="translate(52 56)">
      <Shadow size={[64, 44]} />
      <Solid at={[0, 0, 0]} size={[64, 44, 4]} />
      <Plane on="top" at={[0, 0, 4]}>
        <path class="art-panel" d="M7 11H57V28H7Z" />
        <path class="art-text" d="M7 16.7H57M7 22.4H57" />
        <path class="art-panel" d="M23 32H41V40H23Z" />
      </Plane>
      <Slab at={[0, 4, 4]} outline={rectangle(64, 46)} depth={3} />
      <Plane on="front" at={[0, 4, 4]}>
        <path class="art-panel" d="M4-42H60V-4H4Z" />
        <Part move="speak">
          <path class="art-side" d="M9-37H37V-26H17L12-21V-26H9Z" />
        </Part>
        <Part move="speak" step={3}>
          <path class="art-accent" d="M28-20H55V-10H52V-6L47-10H28Z" />
        </Part>
      </Plane>
    </g>
  );
}

const MOTIFS: Record<WorkMotif, () => JSX.Element> = {
  dialogue: Dialogue,
  barChart: BarChart,
  checkedPage: CheckedPage,
  conveyor: Conveyor,
  promptSheet: PromptSheet,
  bank: Bank,
  photoTag: PhotoTag,
  cardFile: CardFile,
  hub: Hub,
  database: Database,
  serverGroup: ServerGroup,
  requirementsReview: RequirementsReview,
  padlock: Padlock,
  laptop: Laptop,
};

export function WorkIcon(props: { motif: WorkMotif }): JSX.Element {
  return (
    <svg class="art" aria-hidden="true" viewBox="0 0 120 120">
      {MOTIFS[props.motif]()}
    </svg>
  );
}
