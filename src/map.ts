import {
  amber,
  buffer,
  cream,
  ease,
  follow,
  mint,
  night,
  pixels,
  random,
  step,
  type Point,
  type Surface,
} from "./pixels";

// Use the same street layout for the walk through Haldwani and the tracker.
const route: Point[] = [
  [83, 324],
  [83, 262],
  [147, 262],
  [147, 170],
  [211, 170],
  [211, 124],
  [275, 124],
  [275, 32],
];
const mapTile = buffer();

function paintTown() {
  const { rect, disc, line } = pixels(mapTile.getContext("2d")!);
  rect(0, 0, 640, 360, "#ffefbd");
  const roofs = ["#ed6558", "#65b9de", "#f4996f", "#f8c946", "#b5a3d5"];
  for (let r = 0; r < 8; r++) {
    for (let c = -1; c < 10; c++) {
      const x = c * 64 + 26,
        y = r * 46 - 7;
      rect(x - 4, y - 3, 58, 40, "#9fcd88");
      rect(x - 4, y - 3, 58, 2, "#589868");
      for (let i = 0; i < 6; i++) {
        const u = x + (i % 3) * 17,
          w = y + Math.floor(i / 3) * 17;
        const id = r * 87 + 7 * c + i,
          rand = random(id);
        if (rand < 0.24) {
          rect(u, w, 14, 15, "#85c978");
          for (let j = 0; j < 3; j++) {
            const dx = u + 4 + random(id + j) * 7,
              dy = w + 4 + random(id * 42 + j) * 7;
            disc(dx, dy, 5, "#386853");
            disc(dx - 1, dy - 2, 4, "#57b16e");
            disc(dx - 2, dy - 4, 2, "#9bdd68");
          }
        } else {
          const color = roofs[Math.floor(5 * random(id * 2))];
          rect(u, w, 15, 16, "#482939");
          rect(u, w + 2, 13, 12, "#fff6ec");
          rect(u, w - 1, 13, 11, color);
          rect(u, w - 1, 13, 2, "#fff5bc");
          rect(u + 3, w + 2, 5, 5, "#395469");
          rect(u + 3, w + 2, 4, 3, "#79c6d1");
          if (rand > 0.43) rect(u + 3, w + 11, 3, 2, cream);
          if (rand > 0.69) rect(u + 9, w + 11, 2, 2, amber);
        }
      }
    }
  }
  const river: Point[] = [
    [392, -25],
    [392, 47],
    [319, 120],
    [319, 200],
    [382, 263],
    [382, 380],
  ];
  line(river, "#405976", 45);
  line(river, "#96d3b0", 41);
  line(river, "#bff9ee", 35);
  line(river, "#53bdeb", 29);
  for (let i = 0; i < 100; i++) {
    const [x, y] = follow(river, random(i)).at(-1)!;
    rect(x + random(i + 44) * 20 - 13, y, 2 + (i % 6), 1, "#fffcff");
  }
  for (const [x, y] of [
    [392, 32],
    [319, 170],
    [382, 308],
  ]) {
    rect(x - 26, y - 7, 52, 14, "#956446");
    rect(x - 26, y - 4, 52, 9, "#ffc661");
  }
}

function pin(g: Surface, [x, y]: Point, time: number, c: string) {
  const { disc, rect, halo } = pixels(g);
  const r = 8 + Math.floor(5 * (1 + Math.sin(time * 4)));
  halo(x, y, r * 2, c + "99");
  disc(x, y, 4, cream);
  disc(x, y, 2, night);
  for (let i = 1; i < 10; i += 1) rect(x - i, y - i - 2, i * 2, 1, c);
  disc(x, y - 17, 10, c);
  disc(x, y - 17, 5, night);
}
export function town() {
  paintTown();
  return (g: Surface, amount: number, time: number) => {
    const { line, halo, rect } = pixels(g);
    g.drawImage(mapTile, 0, 0);
    for (let i = 0; i < 14; i++) {
      const x = 19 + (i % 8) * 64,
        y = (time * (7 + i) + i * 82) % 360;
      rect(x, y, 2, 5, i % 2 ? amber : cream);
    }
    const trail = follow(route, amount);
    const where = trail.at(-1)!;
    line(trail, "#271340", 9);
    line(trail, mint, 5);
    for (const [x, y] of trail) {
      rect(x - 3, y - 3, 7, 7, "#296e75");
      rect(x - 2, y - 2, 5, 5, cream);
    }
    halo(...where, 42, "#86ffda88");
    pin(g, where, time, "#ff503e");
    return where;
  };
}

export function tracker(g: Surface, v: number, time: number) {
  const { rect, text, disc, halo, line } = pixels(g);
  // Signal travels from the bus before the receiver enters the frame.
  const signal = step(9.85, 10.32, v);
  if (v < 10.78) {
    g.save();
    g.globalAlpha = signal * (1 - ease(10.33, 10.78, v));
    for (let i = 0; i < 3; i++) {
      g.beginPath();
      g.strokeStyle = mint;
      g.lineWidth = 3;
      g.arc(201, 218, 12 + ((i * 14 + time * 12) % 42), -2.32, -0.83);
      g.stroke();
    }
    g.restore();
  }
  const rise = ease(10.23, 10.95, v);
  if (!rise) return;
  const x = 440,
    y = 53 + 315 * (1 - rise);
  rect(0, 0, 640, 360, "rgba(8,5,29," + 0.52 * rise + ")");
  g.save();
  g.translate(x, Math.round(y));
  halo(0, 125, 175, "#564a9390");
  rect(-65, 0, 130, 258, night);
  rect(-69, 4, 138, 250, night);
  rect(-64, 3, 128, 251, "#95728a");
  rect(-66, 6, 132, 245, "#95728a");
  rect(-63, 7, 126, 244, "#100e29");
  rect(-57, 23, 114, 201, "#35254a");
  rect(-14, 12, 28, 4, "#675070");
  disc(0, 237, 7, "#64506f");
  disc(0, 237, 5, night);
  text("BUS  01", -49, 43, 19, cream);
  disc(23, 36, 3, mint);
  text("LIVE", 31, 41, 13, mint);
  g.save();
  rect(-57, 52, 114, 149, night);
  g.beginPath();
  g.rect(-57, 52, 114, 149);
  g.clip();
  const progress = 0.03 + 0.94 * step(10.46, 11.62, v);
  const path = follow(route, progress);
  const [u, w] = path.at(-1)!;
  g.translate(0, 126);
  g.scale(0.74, 0.74);
  g.translate(-u, -w);
  g.drawImage(mapTile, 0, 0);
  line(route, night, 9);
  line(route, "#a57a96", 6);
  line(path, mint, 6);
  pin(g, [u, w], time, amber);
  g.restore();
  text("HALDWANI", 0, 217, 15, cream, "center");
  g.restore();
}
