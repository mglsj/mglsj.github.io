import {
  amber,
  cream,
  night,
  mint,
  pixels,
  random,
  step,
  mix,
  ease,
  type Surface,
  type Point,
} from "./pixels";

// The club's five lights become a network, then the same network carries the papers.
export function share(g: Surface, v: number, time: number) {
  const { line, halo, rect, text } = pixels(g);
  const files = ease(13.25, 13.85, v);
  const stars = ease(14.15, 14.65, v);
  const x = mix(196, 432, files),
    y = 180;
  rect(0, 0, 640, 360, "#121d3b");
  halo(x, y, 238, "#284779");
  for (let k = 0; k < 15; k++) {
    const cx = random(k) * 640,
      cy = random(k + 34) * 360;
    line(
      [
        [cx - 3, cy],
        [cx + 3, cy],
      ],
      cream,
      2,
    );
    line(
      [
        [cx, cy - 3],
        [cx, cy + 3],
      ],
      cream,
      2,
    );
  }
  const nodes: Point[] = [];
  const count = 5 + Math.floor(25 * step(12.51, 12.97, v));
  for (let i = 0; i < count; i++) {
    const radius = i < 5 ? 53 : i < 15 ? 94 : 143;
    const angle =
      (i < 5 ? i / 5 : i < 15 ? (i - 5) / 10 : (i - 15) / 17) * Math.PI * 2 +
      time * 0.038 +
      (i < 5 ? 0 : i < 15 ? 0.46 : 1.57) +
      files;
    const dx = x + Math.cos(angle) * radius,
      dy = y + Math.sin(angle) * radius;
    nodes.push([
      mix(dx, random(i + 25) * 640, stars),
      mix(dy, random(i + 71) * 360, stars),
    ]);
  }
  g.save();
  g.globalAlpha = 1 - stars;
  for (let i = 0; i < count; i++) {
    const node = nodes[i],
      parent: Point =
        i < 5
          ? [x, y]
          : i < 15
            ? nodes[Math.floor((i - 5) / 2)]
            : nodes[5 + Math.floor(((i - 15) * 10) / 17)];
    const p = (time * 0.49 + i * 0.472 + v * 2) % 1;
    line([parent, node], "#8bb4dd", 1);
    const u = mix(parent[0], node[0], p),
      w = mix(parent[1], node[1], p);
    if (files > 0.8 && i % 3 === 0) {
      rect(u - 4, w - 6, 8, 11, cream);
      for (let j = 0; j < 3; j++) rect(u - 3, w - 4 + 3 * j, 6, 1, "#c37368");
    } else rect(u - 1, w - 1, 3, 3, mint);
  }
  for (let i = 0; i < count; i++) {
    const [u, w] = nodes[i];
    g.beginPath();
    for (let j = 0; j < 10; j++) {
      const a = (j * Math.PI) / 5 + time * 0.4 + i,
        r = j % 2 ? 5 : 10;
      g.lineTo(u + Math.sin(a) * r, w + Math.cos(a) * r);
    }
    g.closePath();
    g.lineJoin = "round";
    g.fillStyle = ["#ffd544", "#ff6953", "#91f2ba", "#fff8db"][i % 4];
    g.fill();
    g.strokeStyle = night;
    g.lineWidth = 1.35;
    g.stroke();
  }
  const size = 1 - files;
  if (size > 0) {
    g.save();
    g.translate(x, y);
    g.scale(size, size);
    rect(-34, -21, 68, 42, night);
    text(
      String(count).padStart(2, "0") + (count >= 30 ? "+" : ""),
      0,
      10,
      32,
      cream,
      "center",
    );
    g.restore();
  }
  if (files > 0) {
    g.translate(Math.round(x), y);
    g.scale(files, files);
    rect(-39, -21, 78, 52, "#c35351");
    rect(-39, -28, 34, 13, "#dc7c63");
    for (let i = 2; i >= 0; i--) {
      const top = -25 - i * 8 + Math.round(4 * Math.sin(i + time * 2));
      rect(-27 + i * 4, top, 48, 46, "#d99279");
      rect(-26 + i * 4, top + 2, 46, 44, cream);
      for (let row = 0; row < 3; row++)
        rect(-19 + i * 4, top + 7 + row * 5, 32, 2, "#b57278");
    }
    rect(-40, -10, 80, 41, amber);
    rect(-40, -10, 80, 3, cream);
    text("PYQs", 0, 17, 26, "#602346", "center");
  }
  g.restore();
}
