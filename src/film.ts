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
const crt: Box = [373, 184, 87, 75];
const laptop: Box = [433, 172, 104, 66];
const projector: Box = [277, 121, 93, 45];
const monitor: Box = [398, 192, 117, 60];
const street: Point[] = [
  [53, 339],
  [70, 310],
  [99, 291],
  [137, 274],
  [168, 253],
  [193, 222],
  [202, 212],
  [231, 198],
  [245, 184],
  [238, 177],
  [217, 168],
  [229, 157],
  [256, 151],
  [276, 147],
  [302, 140],
  [293, 135],
  [261, 126],
  [277, 118],
  [295, 109],
];

// Camera coordinates are expressed in the same 640 × 360 space for every set.
// The backing store follows the viewport so zooms retain the detail in the artwork.
export function film(canvas: HTMLCanvasElement) {
  const g = canvas.getContext("2d", { alpha: false })!;
  const tile = buffer(),
    pen = tile.getContext("2d")!;
  const game = arcade(pen),
    driveBus = drive(pen),
    map = town();
  const images = Object.fromEntries(
    Array.from(document.querySelectorAll<HTMLImageElement>("#art img")).map(
      (img) => [img.id, img],
    ),
  );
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
    g.imageSmoothingEnabled = false;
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
    const img = images[key];
    if (img?.naturalWidth) g.drawImage(img, 0, 0, 640, 360);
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
    const cam = through(base(mobile ? 0.652 : 0.69, 0.58), crt, pull + dive);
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
      rect(...crt, night);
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
      [114, 85, 98, 98],
      0.32 * (1 - start) + 0.56 * into,
    );
    set("repair", cam);
    // The fan is built from seven swept blades; it starts spinning when power returns.
    g.save();
    g.translate(164, 134);
    g.transform(1, 0.17, -0.24, 0.91, 0, 0);
    disc(0, 0, 42, "#140f24");
    g.rotate(fanAngle + v * 6);
    for (let i = 0; i < 7; i++) {
      g.rotate((Math.PI * 2) / 7);
      g.fillStyle = i % 2 ? "#584160" : "#463455";
      g.beginPath();
      g.moveTo(0, -11);
      g.quadraticCurveTo(-19, -24, -9, -39);
      g.lineTo(10, -39);
      g.quadraticCurveTo(-2, -28, 7, -11);
      g.fill();
    }
    disc(0, 0, 15, "#271b39");
    disc(0, -1, 13, "#725474");
    disc(-1, 1, 12, "#483454");
    g.restore();
    linePulse(
      [
        [48, 202],
        [120, 213],
        [148, 217],
        [190, 223],
        [188, 235],
        [206, 237],
        [222, 137],
      ],
      step(2.69, 3.24, v),
      amber,
    );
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
      circuits(g, v, time);
    });
  }

  function bot(v: number, time: number) {
    const pull = 1 - ease(5.18, 6.05, v);
    const toWindow = ease(6.24, 7, v);
    const cam = through(
      through(base(0.75, 0.58), laptop, pull),
      [392, 55, 205, 116],
      toWindow,
    );
    if (v < 5) {
      apply(base(mobile ? 0.78 : 0.68));
      circuits(g, v, time);
    } else {
      set("study", cam);
      shootingStar(time, 550);
      glow(time);
    }
    if (v < 5.93) {
      chat(pen, step(4.35, 4.98, v), clamp((time - pingTime) * 1.85));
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
      rect(428, 232, 104, 1, "#725777");
      rect(428, 232, Math.round(104 * t), 1, mint);
      rect(427 + t * 104, 231, 3, 3, cream);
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
    linePulse(street, step(6.75, 7.52, v), cream);
    for (let i = 0; i < 9; i++) {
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
    driveBus(distance, v, time);
    tracker(pen, v, time);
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
    g.drawImage(tile, 0, 0);
    return cam;
  }
  function hall(v: number, time: number, offset = 0) {
    const zoom = ease(12.19, 12.95, v);
    const cam = through(base(0.27, 0.64), projector, zoom);
    cam.y += offset;
    set("hall", cam);
    for (let i = 0; i < 9; i++) {
      const x = 65 + i * 14.3,
        y = 288 - i * 2.7;
      rect(
        x - 2,
        y - 2,
        5,
        5,
        Math.sin(time * 4 + i * 11) > 0.3 ? mint : "#273350",
      );
    }
    // Trace the cable from the switch to the projection screen.
    if (v < 12.56) {
      const path: Point[] = [
        [93, 295],
        [96, 306],
        [119, 312],
        [180, 301],
        [207, 287],
        [213, 269],
        [195, 249],
        [127, 242],
        [110, 213],
        [147, 205],
        [229, 198],
        [271, 194],
        [321, 181],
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
      through(base(0.708, 0.56), [389, 30, 161, 92], out),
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
          406,
          219,
          12,
          mint,
        );
        if (progress === 1) rect(406, 225, 6, 1, amber);
      });
      layer(ease(15.49, 15.67, v), () => {
        g.resetTransform();
        rect(0, 0, w, h, night);
        halo(w / 2, h / 2, Math.max(w, h) * 0.64, "#3a193f");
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
    const landscape = mobile ? (small ? 0.54 : 0.605) : 1;
    h =
      full *
      mix(1, landscape, ease(0.06, 0.86, v) * (1 - ease(15.24, 15.94, v)));
    g.resetTransform();
    rect(0, 0, w, full, night);
    g.save();
    g.beginPath();
    g.rect(0, 0, w, h);
    g.clip();
    if (v < 2.5) opening(v, time);
    else if (v < 4.25) caseOpen(v, time);
    else if (v < 6.8) {
      bot(v, time);
      layer(ease(6.49, 6.8, v), () => valley(v, time));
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
