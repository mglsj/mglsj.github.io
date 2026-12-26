// A shared 640 × 360 pixel grid keeps the hand-drawn sequences aligned with the rooms.
export const clamp = (v: number) => Math.max(0, Math.min(1, v));
export const mix = (a: number, b: number, v: number) => a + (b - a) * v;
export const step = (a: number, b: number, v: number) =>
  clamp((v - a) / (b - a));
export function ease(a: number, b: number, v: number) {
  const t = step(a, b, v);
  return t * t * (3 - 2 * t);
}
export const mint = "#85ffda",
  cream = "#fff1ba",
  amber = "#ffb568",
  night = "#09071b";
export const random = (i: number) => {
  const v = Math.sin(43.27 * i + 2) * 2817.91;
  return v - Math.floor(v);
};
export type Point = [number, number];
export type Box = [number, number, number, number];
export type Surface = CanvasRenderingContext2D;

export function pixels(g: Surface) {
  function rect(x: number, y: number, w: number, h: number, color: string) {
    g.fillStyle = color;
    g.fillRect(Math.round(x), Math.round(y), w, h);
  }
  function text(
    str: string,
    x: number,
    y: number,
    size: number,
    c: string,
    anchor: CanvasTextAlign = "left",
  ) {
    g.font = size + 'px "Jersey 10", monospace';
    g.fillStyle = c;
    g.textAlign = anchor;
    g.fillText(str, Math.round(x), Math.round(y));
  }
  function disc(x: number, y: number, r: number, color: string) {
    r = Math.round(r);
    for (let i = -r; i <= r; i++) {
      const d = Math.floor(Math.sqrt(r * r - i * i));
      rect(x - d, y + i, d * 2 + 1, 1, color);
    }
  }
  function line(points: Point[], color: string, size = 1) {
    g.beginPath();
    points.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    g.lineWidth = size;
    g.strokeStyle = color;
    g.stroke();
  }
  function spark(x: number, y: number, r = 2, c = cream) {
    rect(x - r, y, r * 2 + 1, 1, c);
    rect(x, y - r, 1, r * 2 + 1, c);
    rect(x, y, 1, 1, "#ffffff");
  }
  function halo(x: number, y: number, r: number, c: string) {
    const fill = g.createRadialGradient(x, y, 0, x, y, r);
    fill.addColorStop(0, c);
    fill.addColorStop(1, "transparent");
    g.fillStyle = fill;
    g.fillRect(x - r, y - r, r * 2, r * 2);
  }
  function sky(time: number, shift = 0, n = 130) {
    for (let i = 1; i < n; i++) {
      const x = random(i) * 640,
        y =
          (random(i + 999) * 360 + shift * (random(i * 4) + 0.3) + 3600) % 360;
      const a = (1 + Math.sin(i * 73 + time * 1.7)) * 0.5;
      if (i % 14 === 0 && a > 0.64)
        spark(x, y, a > 0.94 ? 2 : 1, i % 2 ? amber : mint);
      else rect(x, y, 1, 1, "rgba(217,202,251," + (0.18 + 0.7 * a) + ")");
    }
  }
  return { rect, text, disc, line, spark, halo, sky };
}

// Travel a polyline by distance, so signals move at constant speed through bends.
export function follow(points: Point[], progress: number): Point[] {
  const lengths = points
    .slice(1)
    .map(([x, y], i) => Math.hypot(x - points[i][0], y - points[i][1]));
  let remaining = lengths.reduce((a, b) => a + b, 0) * clamp(progress);
  const path = [points[0]];
  for (let i = 0; i < lengths.length; i++) {
    const next = points[i + 1];
    if (remaining < lengths[i]) {
      const t = remaining / lengths[i];
      path.push([mix(points[i][0], next[0], t), mix(points[i][1], next[1], t)]);
      break;
    }
    path.push(next);
    remaining -= lengths[i];
  }
  return path;
}
export function buffer() {
  const surface = document.createElement("canvas");
  surface.width = 640;
  surface.height = 360;
  return surface;
}
