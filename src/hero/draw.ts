type Context = CanvasRenderingContext2D;
/** 位置を省いた色は、並び順に等間隔で置く。 */
type ColorStop = string | readonly [position: number, color: string];
type Side = -1 | 1;
type Roof = "curve" | "blade" | "slant";
type Tower = readonly [x: number, ground: number, width: number, height: number, roof: Roof];

/** 絵の座標は高さ 620 を基準にし、横の原点を道の消失点の近くに置く。 */
const SCENE_HEIGHT = 620;
const MOBILE_MAX_WIDTH = 740;
const TABLET_MAX_WIDTH = 1100;
const GRAIN_SIZE = 192;

/** 奥から手前の順。先頭の FAR_TOWER_COUNT 棟は霞ませる。 */
const FAR_TOWER_COUNT = 10;
const TOWERS: readonly Tower[] = [
  [-356, 420, 78, 283, "slant"],
  [-277, 415, 42, 327, "slant"],
  [309, 428, 73, 299, "slant"],
  [336, 420, 53, 297, "slant"],
  [134, 396, 41, 223, "slant"],
  [-147, 408, 43, 158, "slant"],
  [-85, 408, 38, 142, "slant"],
  [65, 412, 33, 123, "curve"],
  [-44, 397, 21, 85, "blade"],
  [95, 416, 36, 170, "blade"],
  [-206, 450, 80, 297, "curve"],
  [207, 469, 88, 361, "blade"],
  [375, 486, 130, 267, "curve"],
  [-427, 512, 112, 260, "blade"],
  [-300, 456, 89, 216, "slant"],
  [289, 455, 63, 199, "slant"],
];

const clamp = (value: number) => Math.max(0, Math.min(1, value));

function ease(progress: number, from: number, to: number): number {
  const u = clamp((progress - from) / (to - from));
  return u * u * (3 - 2 * u);
}

function linear(
  g: Context,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  ...colors: readonly ColorStop[]
): CanvasGradient {
  const gradient = g.createLinearGradient(x0, y0, x1, y1);
  colors.forEach((stop, i) => {
    if (typeof stop === "string") gradient.addColorStop(i / (colors.length - 1), stop);
    else gradient.addColorStop(stop[0], stop[1]);
  });
  return gradient;
}

function fillPath(g: Context, path: string | Path2D, fill: string | CanvasGradient) {
  g.fillStyle = fill;
  g.fill(typeof path === "string" ? new Path2D(path) : path);
}

function strokePath(
  g: Context,
  path: string | Path2D,
  stroke: string | CanvasGradient,
  width: number,
) {
  g.lineWidth = width;
  g.strokeStyle = stroke;
  g.stroke(typeof path === "string" ? new Path2D(path) : path);
}

function segment(
  g: Context,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  color: string,
  width: number,
) {
  g.strokeStyle = color;
  g.lineWidth = width;
  g.beginPath();
  g.moveTo(x0, y0);
  g.lineTo(x1, y1);
  g.stroke();
}

function disk(g: Context, x: number, y: number, radius: number, color: string) {
  g.fillStyle = color;
  g.beginPath();
  g.arc(x, y, radius, 0, Math.PI * 2);
  g.fill();
}

/** color は不透明度まで含む #rrggbbaa。 */
function glow(g: Context, x: number, y: number, rx: number, ry: number, color: string, angle = 0) {
  g.save();
  g.translate(x, y);
  g.rotate(angle);
  g.scale(rx, ry);
  const gradient = g.createRadialGradient(0, 0, 0, 0, 0, 1);
  gradient.addColorStop(0, color);
  gradient.addColorStop(1, color.slice(0, 7) + "00");
  g.fillStyle = gradient;
  g.fillRect(-1, -1, 2, 2);
  g.restore();
}

let grain: CanvasPattern | null = null;

/** 紙の粒子。種を固定した乱数なので、いつ描いても同じ模様になる。 */
function paperGrain(g: Context): CanvasPattern | null {
  if (grain) return grain;
  const tile = document.createElement("canvas");
  tile.width = tile.height = GRAIN_SIZE;
  const tileContext = tile.getContext("2d");
  if (!tileContext) return null;
  const image = tileContext.createImageData(GRAIN_SIZE, GRAIN_SIZE);
  let seed = 9381;
  for (let i = 0; i < image.data.length; i += 4) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    image.data.fill(seed > 2147483647 ? 255 : 8, i, i + 3);
    image.data[i + 3] = (seed >>> 25) * 0.105;
  }
  tileContext.putImageData(image, 0, 0);
  grain = g.createPattern(tile, "repeat");
  return grain;
}

/** 原点を画面幅ごとの位置へ移し、原点から左右の端までを覆う長さを返す。 */
function frameScene(g: Context, canvas: HTMLCanvasElement): number {
  const { width, height } = canvas;
  const scale = height / SCENE_HEIGHT;
  const center =
    innerWidth <= MOBILE_MAX_WIDTH ? 0.56 : innerWidth <= TABLET_MAX_WIDTH ? 0.79 : 0.737;
  g.setTransform(scale, 0, 0, scale, width * center, 0);
  return width / scale;
}

function roofLine(roof: Roof, left: number, right: number, w: number, h: number): string {
  switch (roof) {
    case "curve":
      return `Q${left} ${-h} ${left + w * 0.36} ${-h} L${right} ${-h - w * 0.36}`;
    case "blade":
      return `Q${left + 5} ${-h - w * 0.16} ${right} ${-h - w * 0.53}`;
    case "slant":
      return `L${left} ${-h} L${right} ${-h + w * 0.22}`;
  }
}

function drawTower(g: Context, x: number, [, ground, w, h, roof]: Tower, side: Side, dawn: number) {
  g.save();
  g.translate(x, ground);
  g.scale(side, 1);
  const left = -w * 0.5;
  const right = w * 0.5;
  const outline = new Path2D(
    `M${left} 0L${left} ${-h + w * 0.4}${roofLine(roof, left, right, w, h)}L${right} 0Z`,
  );
  const glass = linear(g, left, 0, right, 0, "#e7f9ff", "#acd9f2", "#6eabda", "#9acdeb");
  fillPath(g, outline, glass);
  strokePath(g, outline, "#effbff", 1);

  g.save();
  g.clip(outline);
  const column = linear(g, left, 0, right, 0, "#f5fcff", "#d0eefe", "#87bfdf");
  fillPath(
    g,
    `M${left} 0V${-h - w} H${right - 5} Q${left + 0.39 * w} ${-h + w * 0.68} ${left + 0.42 * w} ${-h * 0.52} L${left + 0.42 * w} 0Z`,
    column,
  );
  g.globalAlpha = 0.43;
  for (let offset = 0; offset < w; offset += w / 10) {
    segment(g, left + offset, 0, left + offset, -h - w, "#fafcff", 0.76);
  }
  g.globalAlpha = 1;
  const curb = `M${left + 0.48 * w} 0 Q${left + 0.3 * w} ${-h * 0.83} ${right - 3} ${-h - w * 0.4}`;
  strokePath(g, curb, "#ecfbff", w * 0.064);
  strokePath(g, `M${right - w * 0.14} 0V${-h - w}`, "#ffffffbb", w * 0.025);
  for (let i = 0; i < 4; i++) {
    segment(g, left, -h * 0.16 - i * 4, right, -h * 0.16 - i * 4, "#ffffff80", 1.5);
  }
  g.fillStyle = linear(g, 0, -h, 0, 0, "#eefaff00", "#ecfbff21", "#a3d8f7bf");
  g.fillRect(left, -h - w, w, h + w);
  g.restore();

  segment(g, left + 1, -h * 0.62, left + 1, -h * 0.62 + dawn * h * 0.59, "#fff", 1.5);
  g.restore();
}

function drawSky(g: Context, room: number, sunY: number) {
  g.fillStyle = linear(
    g,
    0,
    0,
    0,
    SCENE_HEIGHT,
    "#89c6ed",
    [0.28, "#c7edff"],
    [0.59, "#fbfeff"],
    "#d5edfc",
  );
  g.fillRect(-room, 0, room * 2, SCENE_HEIGHT);
  glow(g, -15, 257, 290, 232, "#fffaf3ef");
  glow(g, -26, 182, 460, 31, "#ffffffad", -0.085);
  glow(g, 131, 112, 208, 7, "#ffffff8a", -0.062);
  glow(g, -8, sunY, 140, 140, "#fff3ccec");
  disk(g, -8, sunY, 37, "#fffffa");
}

/** gap は、左右の都市がまだ離れている幅。0 で完成の位置に来る。 */
function drawSkyline(g: Context, gap: number, dawn: number) {
  for (let i = -15; i < 16; i++) {
    const x = i * 27;
    const width = 14 + 12 * Math.abs(Math.sin(i * 7));
    const top = 337 - 26 * Math.sin(7.7 * i) - Math.abs(x) * 0.21;
    g.fillStyle = linear(g, x, top, x, 420, "#94c8e57a", "#f7fcff");
    g.fillRect(x + gap * 0.2 * Math.sign(i), top, width, 430 - top);
  }
  TOWERS.forEach((tower, i) => {
    const [x] = tower;
    const side: Side = x < 0 ? -1 : 1;
    g.globalAlpha = i < FAR_TOWER_COUNT ? 0.64 : 1;
    drawTower(g, x + side * gap * (0.31 + i * 0.043), tower, side, dawn);
  });
  g.globalAlpha = 1;
  glow(g, -10, 363, 390, 177, "#fffffbc9");
  glow(g, -10, 347, 215, 125, "#fffeeec7");
}

function drawGround(g: Context, room: number) {
  g.fillStyle = linear(
    g,
    0,
    370,
    0,
    SCENE_HEIGHT,
    "#f8ffff00",
    [0.12, "#e2f4fb"],
    "#c7e6f5",
    "#6dafe1",
  );
  g.fillRect(-room, 370, 2 * room, 250);
  for (const side of [-1, 1]) {
    g.save();
    g.scale(side, 1);
    fillPath(
      g,
      "M-6 396 Q206 405 890 249 L2300 526 Q530 566 0 402Z",
      linear(g, 0, 374, 0, 547, "#cceafa", "#599ed2", "#407ab5"),
    );
    strokePath(g, "M-6 396 Q206 405 890 249", "#fff", 3.2);
    strokePath(g, "M0 404 Q298 414 970 302", "#eefaff", 1.6);
    g.restore();
  }
  glow(g, -8, 393, 190, 48, "#ffffffe0");
}

/** 道に沿う線。a は -1 で道の左端、1 で右端を通る。 */
const roadLine = (a: number) =>
  `M-7 391 C${67 + a * 6} 395 ${66 + a * 22} 412 ${6 + a * 27} 429 C${-82 + a * 44} 456 ${-223 + a * 86} 469 ${-161 + a * 119} 525 C${-98 + a * 148} 584 ${167 + a * 224} 585 ${245 + a * 292} 735`;

function drawRoad(g: Context, flow: number) {
  const surface = `${roadLine(1)} L-47 735 C-57 585 -246 584 -280 525 C-309 469 -126 456 -21 429 C44 412 61 395 -7 391Z`;
  fillPath(g, surface, linear(g, 0, 390, 0, 623, "#ffffff", "#e4f7fd", "#97cfef"));
  for (const a of [-1, -0.96, -0.71, 0.68, 0.95, 1]) {
    const isEdge = Math.abs(a) === 1;
    strokePath(g, roadLine(a), isEdge ? "#fff" : "#ffffff9e", isEdge ? 4 : 1.5);
  }
  for (const a of [-0.81, 0.85]) {
    const light = linear(g, 0, 364, 0, 646, "#89dfff00", "#ffffff", "#ffffff", "#64deff");
    g.save();
    g.setLineDash([146, 1100]);
    g.lineDashOffset = -850 + 965 * flow;
    strokePath(g, roadLine(a), light, 5);
    g.restore();
  }
}

/** 「都市の夜明け」を描く。progress は 0 で始まり、1 で完成図になる。 */
export function draw(canvas: HTMLCanvasElement, progress: number): void {
  const g = canvas.getContext("2d");
  if (!g) return;
  const join = ease(progress, 0.01, 0.61);
  const dawn = ease(progress, 0.25, 0.93);
  const flow = ease(progress, 0.24, 0.94);
  const sunY = 340 - dawn * 98;

  g.setTransform(1, 0, 0, 1, 0, 0);
  g.clearRect(0, 0, canvas.width, canvas.height);
  g.save();
  const room = frameScene(g, canvas);
  drawSky(g, room, sunY);
  drawSkyline(g, (1 - join) * 115, dawn);
  drawGround(g, room);
  drawRoad(g, flow);
  glow(g, -2, 392, 150, 37, "#fffdf0ea");
  glow(g, -7, sunY + 22, 143, 110, "#fffcedcf");
  g.globalAlpha = 0.3;
  g.fillStyle = paperGrain(g) ?? "transparent";
  g.fillRect(-room, 0, room * 2, SCENE_HEIGHT);
  g.restore();
}
