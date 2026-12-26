// Draw the commute at a fixed pixel resolution. Each plane wraps independently.
import { ease, mix, pixels, type Surface } from "./pixels";
export function drive(ctx: Surface) {
  const rect = (x: number, y: number, w: number, h: number, color: string) => {
    ctx.fillStyle = color;
    ctx.fillRect(Math.floor(x), Math.floor(y), w, h);
  };
  const night = "#171331",
    shade = "#372341",
    highlight = "#fff2b4";
  const wave = (x: number) => Math.sin((x * 2 * Math.PI) / 640);
  function hill(
    offset: number,
    base: number,
    height: number,
    color: string,
    seed: number,
  ) {
    for (let x = 0; x < 640; x++) {
      const k = x + Math.floor(offset) + seed;
      const y =
        base +
        height *
          (wave(k * 2) +
            wave(k * 5) * 0.45 +
            wave(k * 13) * 0.17 +
            wave(k * 49) * 0.05 +
            wave(k * 99) * 0.03);
      rect(x, y, 1, 280 - y + 1, color);
    }
  }
  function pine(x: number, y: number, h: number, color: string) {
    rect(x - 1, y - h, 3, h, color);
    for (let n = 0; n < 6; n++) {
      const start = y - h + n * h * 0.1;
      for (let i = 0; i < 0.21 * h; i += 2) {
        const half = Math.floor(i * (0.35 + n * 0.07));
        rect(x - half, start + i, 2 * half + 1, 3, color);
      }
    }
  }
  function bus(x: number, y: number) {
    const paint = (a: number, b: number, w: number, h: number, c: string) =>
      rect(x + a, y + b, w, h, c);
    const yellow = "#ffaf45",
      orange = "#cc5931";
    paint(-6, 59, 152, 4, night);
    paint(0, 4, 141, 51, night);
    paint(4, 0, 133, 54, night);
    paint(3, 4, 135, 46, orange);
    paint(3, 5, 134, 39, yellow);
    paint(5, 2, 130, 3, "#ffde80");
    paint(6, 8, 132, 22, shade);
    for (let i = 0; i < 9; i++) {
      const u = 7 + i * 13;
      paint(u, 10, 11, 17, "#745271");
      paint(u, 11, 11, 6, "#c18180");
      paint(u + 1, 12, 4, 4, "#ecaa86");
      paint(u + 2, 23, 7, 4, shade);
      paint(u, 18, 11, 1, night);
    }
    paint(124, 7, 2, 31, yellow);
    paint(127, 10, 11, 17, "#97738d");
    paint(128, 11, 10, 5, "#ffc88b");
    paint(139, 12, 5, 2, shade);
    paint(143, 12, 2, 6, shade);
    paint(3, 34, 135, 2, shade);
    paint(3, 38, 135, 1, orange);
    paint(108, 9, 14, 42, shade);
    paint(110, 11, 10, 26, "#78556a");
    paint(114, 10, 2, 30, night);
    paint(111, 42, 8, 2, orange);
    paint(1, 41, 3, 6, "#ff665e");
    paint(136, 41, 4, 5, highlight);
    paint(140, 48, 3, 5, "#92707c");
    for (const u of [24, 95, 125]) {
      paint(u - 9, 44, 18, 15, night);
      paint(u - 7, 42, 14, 19, night);
      paint(u - 4, 47, 8, 9, "#83627b");
      paint(u - 2, 49, 4, 5, shade);
      paint(u - 2, 47, 4, 1, "#d4a384");
    }
  }
  const { sky, halo, disc } = pixels(ctx);
  return (distance: number, v: number, time: number) => {
    const dusk = ease(9, 10.38, v);
    const grad = ctx.createLinearGradient(0, 0, 0, 210);
    grad.addColorStop(0, "#593d86");
    grad.addColorStop(0.46, "#eb6f89");
    grad.addColorStop(1, "#ffc875");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 640, 280);
    ctx.globalAlpha = dusk;
    rect(0, 0, 640, 280, "#26204e");
    sky(time, distance * 0.002);
    disc(141, 86, 18, "#ffdda1");
    disc(134, 79, 18, "#26204e");
    ctx.globalAlpha = 1 - dusk;
    for (let y = -32; y <= 32; y++) {
      const r = Math.round(Math.sqrt(1024 - y * y));
      rect(481 - r, 121 + y, 2 * r + 1, 1, highlight);
    }
    for (let i = 0; i < 22; i++) {
      const x = ((i * 217 + 720 - ((distance * 0.013) % 720)) % 720) - 80;
      const y = 32 + ((i * 49) % 113);
      rect(x, y, 64, 2, "#ffa48c");
      rect(x + 18, y - 3, 20 + i, 4, "#ffa48c");
      rect(x + 12, y + 3, 67, 1, "#ffbf91");
    }
    ctx.globalAlpha = 1;
    hill(distance * 0.028, 161, 23, "#af5a7b", 11);
    hill(distance * 0.067, 186, 24, "#7e4779", 81);
    hill(distance * 0.12, 219, 20, "#553670", 4);
    for (let i = 0; i < 105; i++) {
      const x = ((i * 53 + 686 - ((distance * 0.19) % 686)) % 686) - 24;
      const y = 228 + Math.round(8 * wave(i * 27)) + (i % 9);
      rect(x, y, 18, 50, "#3d2e5d");
      rect(x + 3, y - 4, 6, 5, "#3d2e5d");
      rect(x + 8, y + 3, 3, 3, "#ffac6f");
      rect(x + 3, y + 3, 3, 3, "#c37b81");
    }
    hill(distance * 0.25, 258, 9, "#26214b", 33);
    for (let i = 0; i < 45; i++)
      pine(
        ((i * 83 + 700 - ((distance * 0.38) % 700)) % 700) - 30,
        278,
        26 + ((i * 71) % 68),
        "#231b43",
      );
    for (let x = 0; x < 640; x++) {
      const t = (x + distance * 0.55) % 265;
      rect(x, 108 + Math.round((27 * t * (265 - t)) / 17556), 1, 1, night);
      if (t < 4) {
        rect(x, 100, 4, 180, night);
        rect(x - 9, 106, 22, 3, night);
      }
    }
    rect(0, 276, 640, 84, night);
    rect(0, 278, 640, 39, "#675073");
    rect(0, 281, 640, 23, shade);
    for (let i = 0; i < 13; i++)
      rect(
        ((i * 54 + 702 - (distance % 702)) % 702) - 35,
        312,
        29,
        2,
        "#e99778",
      );
    ctx.globalAlpha = 0.45 * dusk;
    rect(0, 0, 640, 360, "#080a3c");
    ctx.globalAlpha = 1;
    const center = mix(430, 201, ease(9.22, 9.81, v));
    const bx = Math.round(center - 71 + 7 * Math.sin(distance / 250));
    if (dusk) {
      ctx.globalAlpha = dusk;
      halo(bx + 140, 283, 65, "#ffae57");
      ctx.fillStyle = "#ffde8555";
      ctx.beginPath();
      ctx.moveTo(bx + 138, 282);
      ctx.lineTo(bx + 220, 271);
      ctx.lineTo(bx + 224, 303);
      ctx.closePath();
      ctx.fill();
      ctx.globalAlpha = 1;
    }
    bus(bx, 240 + Math.round(Math.sin(distance / 9) * 0.6));
    for (let i = 0; i < 140; i++) {
      const x = ((i * 29 + 660 - ((distance * 1.5) % 660)) % 660) - 10;
      rect(x, 337 - ((i * 23) % 18), 12, 40, "#0d0d26");
      if (i % 7 === 0) rect(x, 319 - (i % 18), 2, 21, "#0d0d26");
    }
  };
}
