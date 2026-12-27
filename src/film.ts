import {
  amber,
  buffer,
  clamp,
  cream,
  ease,
  follow,
  mint,
  mix,
  night,
  pixels,
  random,
  step,
  type Box,
  type Point,
} from "./pixels";
import { arcade, chat, circuits } from "./terminal";
import { drive } from "./drive";
import { town, tracker } from "./map";
import { share } from "./share";

type Camera = { x: number; y: number; k: number };
const crt: Box = [381, 125, 128, 88];
const laptop: Box = [257, 162, 127, 75];
const projector: Box = [262, 80, 170, 96];
const monitor: Box = [206, 134, 240, 111];
const street: Point[] = [
  [60, 355],
  [94, 327],
  [131, 306],
  [158, 281],
  [157, 265],
  [150, 252],
  [156, 240],
  [174, 233],
  [192, 226],
  [203, 211],
  [203, 193],
  [216, 182],
];
// Camera coordinates are expressed in the same 640 × 360 space for every set.
// The backing store follows the viewport so zooms retain the detail in the artwork.
export function film(canvas: HTMLCanvasElement) {
  const g = canvas.getContext("2d", { alpha: false })!;
  const tile = buffer(),
    pen = tile.getContext("2d")!;
  const game = arcade(pen),
    map = town();
  const images = Object.fromEntries(
    Array.from(document.querySelectorAll<HTMLImageElement>("#art img")).map(
      (img) => [img.id, img],
    ),
  );
  const driveBus = drive(g, images);
  const { rect, line, halo, disc, spark, text } = pixels(g);
  const intro = document.querySelector<HTMLElement>(".prologue")!;
  let w = 0,
    h = 0,
    full = 0,
    mobile = false,
    small = false;
  let pingTime = -100;
  let fanAngle = 0,
    previousTime = 0;
  function resize() {
    const pixelRatio = Math.min(
      2,
      window.devicePixelRatio,
      2160 / canvas.clientWidth,
      2160 / canvas.clientHeight,
    );
    w = canvas.width = Math.round(canvas.clientWidth * pixelRatio);
    full = canvas.height = Math.round(canvas.clientHeight * pixelRatio);
    mobile = w / full <= 1.2;
    small = canvas.clientHeight <= 740;
    g.imageSmoothingEnabled = true;
  }
  function base(px = 0.5, py = 0.5): Camera {
    const k = Math.max(w / 640, h / 360);
    return { x: (w - 640 * k) * px, y: (h - 360 * k) * py, k };
  }
  function apply(c: Camera) {
    g.setTransform(c.k, 0, 0, c.k, c.x, c.y);
  }
  function screen(c: Camera, b: Box): Box {
    return [c.x + b[0] * c.k, c.y + b[1] * c.k, b[2] * c.k, b[3] * c.k];
  }
  // Dolly to a real aperture in a set. At t=1 the aperture fills the viewport.
  function through(
    c: Camera,
    [x, y, width, height]: Box,
    t: number,
    extra = 1,
  ): Camera {
    const cx = x + width / 2,
      cy = y + height / 2;
    const k =
      c.k * Math.pow((Math.max(w / width, h / height) * extra) / c.k, t);
    return {
      k,
      x: mix(c.x + cx * c.k, w / 2, t) - cx * k,
      y: mix(c.y + cy * c.k, h / 2, t) - cy * k,
    };
  }
  function set(key: string, c: Camera) {
    apply(c);
    if (images[key].naturalWidth) g.drawImage(images[key], 0, 0, 640, 360);
  }
  function layer(alpha: number, draw: () => void) {
    if (alpha <= 0) return;
    g.save();
    g.globalAlpha *= clamp(alpha);
    draw();
    g.restore();
  }
  // Match the small screen and the full-size view as we go through the glass.
  function project(c: Camera, b: Box, t: number, pivot: number) {
    const [x, y, width, height] = screen(c, b);
    const target = base(mobile ? 0.5 + (pivot - 0.5) * 1.55 : pivot);
    g.save();
    g.resetTransform();
    g.beginPath();
    g.rect(x - 1, y - 1, width + 2, height + 2);
    g.clip();
    g.fillStyle = night;
    g.fillRect(x - 1, y - 1, width + 2, height + 2);
    const a = ease(0.44, 1, t);
    g.drawImage(
      tile,
      mix(x, target.x, a),
      mix(y, target.y, a),
      mix(width, target.k * 640, a),
      mix(height, target.k * 360, a),
    );
    g.restore();
  }
  function linePulse(path: Point[], progress: number, color: string) {
    const travel = follow(path, progress);
    line(travel, color, 1.7);
    const [x, y] = travel.at(-1)!;
    halo(x, y, 12, color + "99");
    spark(x, y, 3);
  }
  function glow(time: number) {
    for (let i = 0; i < 39; i++) {
      const x = 640 * random(i + 1) + Math.sin(time * 0.4 + i) * 4;
      const y =
        (360 * random(70 + i) + 360 - ((time * (1 + (i % 4))) % 360)) % 360;
      const light = Math.sin(time * 1.5 + 12 * i);
      if (light > 0.1)
        rect(x, y, 1, 1, "rgba(255,203,131," + light * 0.77 + ")");
    }
  }
  function shootingStar(time: number, x: number) {
    const t = (time % 6) / 1.4;
    if (t > 1) return;
    const u = x - 118 * t,
      y = 6 + 57 * t;
    layer(Math.sin(Math.PI * t), () => {
      for (let n = 0; n < 13; n++)
        rect(u + 2 * n, y - n, 2, 1, "rgba(255,221,189," + (1 - n / 13) + ")");
      spark(u, y, 2);
    });
  }

  function opening(v: number, time: number) {
    const pull = 1 - ease(0, 1, v);
    const dive = ease(1.19, 1.97, v);
    const cam = through(base(mobile ? 0.84 : 0.69, 0.58), crt, pull + dive);
    set("room", cam);
    glow(time);
    if (v < 1) {
      const [x, y, bw, bh] = screen(cam, crt);
      // Keep the invitation glued to the CRT until it resolves to a cursor.
      const scale = Math.min(1, bw / w, bh / full);
      const dx = x + bw / 2 - w / 2,
        dy = y + bh / 2 - full / 2;
      intro.style.transform =
        "translate(" +
        (dx / w) * 100 +
        "%," +
        (dy / full) * 100 +
        "%) scale(" +
        scale +
        ")";
      rect(...crt, "#fff6d9");
    }
    layer(ease(0.8, 0.96, v), () => {
      game.draw(v, time);
      project(cam, crt, dive, 0.68);
    });
  }

  function caseOpen(v: number, time: number) {
    const start = ease(2.52, 2.91, v);
    const into = ease(3.18, 3.96, v);
    const cam = through(
      base(0.245, 0.4),
      [85, 83, 98, 98],
      0.32 * (1 - start) + 0.56 * into,
    );
    set("repair", cam);
    if (images.repair.naturalWidth) {
      g.save();
      g.translate(134, 132);
      g.beginPath();
      g.arc(0, 0, 64, 0, Math.PI * 2);
      g.clip();
      g.rotate(fanAngle + v * 6);
      g.drawImage(images.repair, -134, -132, 640, 360);
      g.restore();
    }
    layer(1 - start, () => {
      g.resetTransform();
      rect(0, 0, w, h, night);
    });
    layer(ease(3.33, 3.73, v), () => {
      apply(
        through(
          base(mobile ? 0.78 : 0.68),
          [404, 164, 64, 32],
          0.48 * (1 - into),
        ),
      );
      if (!mobile) g.translate(24, 0);
      circuits(g, v, time);
    });
  }

  function bot(v: number, time: number) {
    const pull = 1 - ease(5.18, 6.05, v);
    const intoLesson = ease(6.13, 6.62, v);
    const cam = through(
      through(base(0.5, 0.58), laptop, pull),
      laptop,
      intoLesson,
    );
    if (v < 5) {
      apply(base(mobile ? 0.78 : 0.68));
      if (!mobile) g.translate(24, 0);
      circuits(g, v, time);
    } else {
      set("study", cam);
      if (images.school.naturalWidth) g.drawImage(images.school, ...laptop);
      shootingStar(time, 550);
      glow(time);
    }
    if (v < 5.93) {
      chat(
        pen,
        step(4.35, 4.98, v),
        clamp((time - pingTime) * 1.85),
        mobile ? w / base().k : undefined,
      );
      const open = ease(4.25, 4.83, v);
      layer(open, () => {
        if (v < 5) {
          const c = base(mobile ? 0.78 : 0.68);
          apply(c);
          g.translate(438, 180);
          g.scale(1, Math.max(0.005, open));
          g.translate(-438, -180);
          g.drawImage(tile, 0, 0);
        } else
          layer(1 - ease(5.59, 5.93, v), () =>
            project(cam, laptop, pull, 0.68),
          );
      });
    } else {
      // The lesson can be rewound with the scroll wheel.
      const t = step(5.93, 6.41, v);
      rect(259, 233, 122, 2, "#463b48");
      rect(259, 233, 122 * t, 2, "#ff624b");
      disc(259 + t * 122, 234, 2, cream);
    }
  }

  function valley(v: number, time: number) {
    const move = ease(7.14, 7.8, v);
    const cam = through(
      base(0.31, 0.54),
      [142, 63, 162, 107],
      0.69 * move + 0.39 * (1 - ease(6.5, 7, v)),
    );
    set("city", cam);
    linePulse(street, step(6.75, 7.52, v), "#ffc954");
    for (let i = 0; i < 8; i++) {
      const [x, y] = follow(street, (time * 0.08 + i * 0.13) % 1).at(-1)!;
      rect(x, y, 2, 1, i % 2 ? cream : "#ff9275");
    }
  }
  function streets(v: number, time: number) {
    const marker = map(pen, step(7.49, 8.32, v), time);
    const c = through(
      base(mobile ? 0.26 : 0.299, 0.5),
      [94, 105, 159, 98],
      0.41 * (1 - ease(7.42, 8, v)),
    );
    apply(c);
    g.drawImage(tile, 0, 0);
    const [x, y] = marker;
    return [c.x + x * c.k, c.y + y * c.k] as Point;
  }

  function commute(v: number, time: number, offset = 0) {
    const distance = 150 + (v - 8.24) * 1440 + time * 33;

    const cam = base(
      mix(
        mobile ? 0.775 : 0.68,
        mobile ? 0.225 : 0.31,
        ease(9.22, 9.81, v) - ease(10.22, 10.84, v),
      ),
      0.73,
    );
    cam.y += offset;
    apply(cam);
    driveBus(distance, v, time, mobile);
    tracker(g, v, time);
    return cam;
  }
  function hall(v: number, time: number, offset = 0) {
    const zoom = ease(12.19, 12.95, v);
    const cam = through(base(0.57, 0.45), projector, zoom);
    cam.y += offset;
    set("hall", cam);
    for (let i = 0; i < 8; i++) {
      const x = 451 + i * 11.5,
        y = 289 + i * 0.48;
      rect(
        x - 1,
        y - 1,
        3,
        2,
        Math.sin(time * 4 + i * 11) > 0.3 ? mint : "#273350",
      );
    }
    // Trace the cable from the switch to the projection screen.
    if (v < 12.56) {
      const path: Point[] = [
        [450, 289],
        [400, 286],
        [370, 270],
        [346, 260],
        [346, 176],
      ];
      if (v > 11.68) linePulse(path, step(11.68, 12.18, v), mint);
      if (v >= 12.18)
        linePulse(path, ((v - 12.18) * 3 + time * 0.34) % 1, cream);
    }
    share(pen, v, time);
    project(cam, projector, zoom, 0.304);
    return cam;
  }

  // The pin opens like an iris. Its moving edge is quantized on the same pixel grid.
  function followPin(v: number, time: number) {
    const [x, y] = streets(v, time);
    const r = ease(8.26, 8.84, v);
    if (!r) return;
    const radius = r * Math.hypot(Math.max(x, w - x), Math.max(y, h - y));
    const unit = Math.max(2, Math.round(w / 330));
    g.resetTransform();
    g.beginPath();
    for (let row = -radius; row <= radius; row += unit) {
      const dx =
        Math.round(Math.sqrt(radius * radius - row * row) / unit) * unit;
      g.rect(Math.round(x) - dx, Math.round(y + row), dx * 2, unit);
    }
    g.clip();
    commute(v, time);
    g.resetTransform();
    g.beginPath();
    g.arc(x, y, radius, 0, 2 * Math.PI);
    g.strokeStyle = cream;
    g.lineWidth = 6 * unit;
    g.stroke();
  }

  // Descend along one cable from the bottom of the tracker to the hackathon switch.
  function cable(v: number, time: number) {
    const t = ease(11.21, 11.79, v);
    g.resetTransform();
    g.save();
    g.beginPath();
    g.rect(0, 0, w, h * (1 - t));
    g.clip();
    const bus = commute(v, time, -h * t);
    g.restore();
    if (!t) return;
    g.save();
    g.beginPath();
    g.rect(0, h * (1 - t), w, h * t);
    g.clip();
    const lab = hall(v, time, h * (1 - t));
    g.restore();
    layer(ease(0, 0.22, t) * (1 - ease(0.8, 1, t)), () => {
      g.resetTransform();
      const y = h * (1 - t);
      const x1 = bus.x + 440 * bus.k,
        x2 = lab.x + 93 * lab.k;
      const from = bus.y + 307 * bus.k,
        to = lab.y + 295 * lab.k;
      const shade = g.createLinearGradient(0, y - h * 0.28, 0, y + h * 0.28);
      shade.addColorStop(0, "transparent");
      shade.addColorStop(0.44, night);
      shade.addColorStop(0.56, night);
      shade.addColorStop(1, "transparent");
      g.fillStyle = shade;
      g.fillRect(0, 0, w, h);
      const path: Point[] = [
        [x1, from],
        [x1, y + 0.13 * h],
        [x1 - 0.1 * w, y + 0.25 * h],
        [x2 + 0.09 * w, y + 0.25 * h],
        [x2, y + 0.39 * h],
        [x2, to],
      ];
      line(path, night, 14 * bus.k);
      line(path, "#ca5662", 10 * bus.k);
      line(path, amber, 5 * bus.k);
      const trail = follow(path, t);
      line(trail, mint, 4 * bus.k);
      const [x, z] = trail.at(-1)!;
      halo(x, z, 22 * bus.k, mint);
      disc(x, z, 4 * bus.k, cream);
    });
  }
  function archive(v: number, time: number) {
    const pan = ease(13.25, 13.85, v);
    share(pen, v, time);
    apply(base(mobile ? mix(0.196, 0.78, pan) : mix(0.304, 0.675, pan)));
    g.drawImage(tile, 0, 0);
  }

  function today(v: number, time: number) {
    const out = 1 - ease(14.38, 15, v);
    const zoom = ease(15.16, 15.98, v);
    const cam = through(
      through(base(0.51, 0.56), [389, 30, 161, 92], out),
      monitor,
      zoom,
    );
    set("desk", cam);
    shootingStar(time, 455);
    glow(time);
    if (v > 15.08) {
      const progress = step(15.08, 15.5, v);
      layer(ease(15.08, 15.23, v), () => {
        rect(...monitor, night);
        const command = "> tell_my_story()";
        text(
          command.slice(0, Math.round(progress * command.length)),
          235,
          190,
          18,
          mint,
        );
        if (progress === 1) rect(235, 200, 6, 1, amber);
      });
      layer(ease(15.49, 15.67, v), () => {
        g.resetTransform();
        rect(0, 0, w, h, "#fff6d9");
      });
    }
  }

  function render(v: number, time: number) {
    const dt = Math.min(0.08, time - previousTime);
    previousTime = time;
    // Integrate speed instead of changing the fan angle abruptly at power-on.
    fanAngle += dt * 2.6 * ease(2.8, 3.08, v);
    if (v === 0) {
      intro.style.transform = "none";
      return;
    }
    const landscape = mobile ? (small ? 0.68 : 0.73) : 1;
    h =
      full *
      mix(1, landscape, ease(0.06, 0.86, v) * (1 - ease(15.24, 15.94, v)));
    g.resetTransform();
    rect(0, 0, w, full, "#172337");
    g.save();
    g.beginPath();
    g.rect(0, 0, w, h);
    g.clip();
    if (v < 2.5) opening(v, time);
    else if (v < 4.25) caseOpen(v, time);
    else if (v < 6.91) {
      bot(v, time);
      layer(ease(6.61, 6.91, v), () => valley(v, time));
    } else if (v < 7.68) {
      valley(v, time);
      layer(ease(7.42, 7.68, v), () => streets(v, time));
    } else if (v < 8.84) followPin(v, time);
    else if (v < 11.21) commute(v, time);
    else if (v < 11.79) cable(v, time);
    else if (v < 13) hall(v, time);
    else if (v < 14.67) {
      archive(v, time);
      layer(ease(14.39, 14.67, v), () => today(v, time));
    } else today(v, time);
    g.restore();
    if (v > 2.38 && v < 2.7) {
      layer(ease(2.38, 2.47, v) * (1 - ease(2.56, 2.7, v)), () => {
        g.resetTransform();
        text(
          "NO SIGNAL",
          w / 2,
          h / 2,
          Math.min(h * 0.09, w * 0.1),
          mint,
          "center",
        );
      });
    }
  }
  function steer(fraction: number, time: number) {
    const view = base(mobile ? 0.779 : 0.68);
    game.steer(
      Math.min(547, Math.max(323, (w * fraction - view.x) / view.k)),
      time,
    );
  }
  return {
    render,
    resize,
    ping: (time: number) => {
      pingTime = time;
    },
    fire: game.fire,
    steer,
  };
}
