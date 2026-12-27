import {
  amber,
  cream,
  mint,
  night,
  pixels,
  step,
  clamp,
  ease,
  random,
  follow,
  type Point,
  type Surface,
} from "./pixels";

export function arcade(g: Surface) {
  const { rect, disc, sky, halo, spark, text } = pixels(g);
  let pointer = -10,
    aim = 430,
    lastShot = -10;
  const fire = (t: number) => {
    lastShot = t;
    pointer = t;
  };
  const steer = (x: number, t: number) => {
    pointer = t;
    aim = x;
  };
  function draw(v: number, time: number) {
    rect(0, 0, 640, 360, "#060f22");
    halo(443, 212, 285, "#412c7d");
    sky(time, 90 * v + time * 9, 235);
    const boot = ease(1.12, 1.29, v);
    if (boot < 1) {
      const command = "> PLAY".slice(0, Math.round(1 + step(1, 1.12, v) * 5));
      g.globalAlpha = 1 - boot;
      text(command, 40, 101, 64, mint);
      if (Math.cos(6 * time) > 0)
        rect(54 + command.length * 24, 99, 26, 6, mint);
      g.globalAlpha = 1;
      if (boot === 0) return;
    }
    g.save();
    g.globalAlpha = boot;
    const center = 435;
    // A ringed planet rises past the ship as the star field accelerates.
    const px = 495,
      py = 103 + (v - 2) * 94;
    for (let i = -48; i <= 48; i++) {
      const w = Math.floor(Math.sqrt(48 ** 2 - i * i));
      const c =
        i < -23
          ? "#ffbc81"
          : i < -10
            ? "#fb8f7e"
            : i < 3
              ? "#ec6685"
              : i < 16
                ? "#b04d89"
                : "#693f89";
      rect(px - w, py + i, w * 2, 1, c);
    }
    for (let i = -92; i < 93; i++) {
      const h = Math.round(Math.sqrt(1 - (i / 93) ** 2) * 13);
      if (Math.abs(i) > 47) rect(px + i, py - i * 0.23 - h, 1, 5, "#aa74ad");
      rect(px + i, py - i * 0.23 + h, 1, 4, "#ffca93");
      rect(px + i, py - i * 0.23 + h + 7, 1, 1, "#fc9b90");
    }
    const auto = center + Math.sin(v * 13 + time * 1.2) * 56;
    const x = Math.round(
      auto + (aim - auto) * (1 - ease(2.4, 3, time - pointer)),
    );
    const y = 259 + Math.round(4 * Math.sin(time * 3));
    const shot =
      time - pointer < 2.5
        ? (time - lastShot) / 0.65
        : (time * 1.25 + v * 2) % 1;
    for (let n = 0; n < 5; n++) {
      const ax = center - 95 + n * 46 + 9 * Math.sin(time * 1.2 + v * 6 + n);
      const ay = 157 + 12 * Math.cos(time + n * 3.7) + 25 * (v - 2);
      if (Math.abs(ax - x) < 22 && shot > 0.34 && shot < 1) {
        for (let j = 0; j < 10; j++) {
          const r = 36 * (shot - 0.34);
          rect(
            ax + r * Math.sin(j * 7),
            ay + r * Math.cos(j * 7),
            3,
            3,
            j % 2 ? amber : cream,
          );
        }
      } else {
        disc(ax, ay, 10, "#e18b78");
        disc(ax + 1, ay + 2, 9, "#855477");
        disc(ax - 3, ay - 3, 3, "#b5687b");
        disc(ax + 5, ay + 2, 3, "#563f72");
      }
    }
    rect(x - 1, y - 16 - shot * 235, 3, 11, mint);
    // Pixel ship and flickering exhaust
    halo(x, y, 51, "#20aab063");
    rect(x - 4, y + 9, 9, 21 + Math.floor(6 * Math.sin(time * 35)), "#f87764");
    rect(x - 2, y + 9, 5, 15, cream);
    const sprite = [
      "    a    ",
      "    a    ",
      "   aca   ",
      "   aca   ",
      "  bacab  ",
      " baaaaab ",
      "baababaab",
      "b  bbb  b",
    ];
    sprite.forEach((row, j) =>
      [...row].forEach((c, i) => {
        if (c !== " ")
          rect(
            x - 18 + i * 4,
            y - 18 + j * 4,
            4,
            4,
            c === "a" ? mint : c === "b" ? "#47a1b2" : "#fff",
          );
      }),
    );
    for (let i = 0; i < 360; i += 3) rect(0, i, 640, 1, "#05062438");
    g.restore();
    const loss = ease(2.18, 2.49, v);
    if (loss) {
      const cut = Math.round(180 * loss);
      rect(0, 0, 640, cut, night);
      rect(0, 360 - cut, 640, cut, night);
      if (loss > 0.9 && v < 2.44) rect(0, 179, 640, 2, mint);
    }
  }
  return { fire, steer, draw };
}

export function circuits(g: Surface, v: number, time: number) {
  const { rect, disc, line, spark, halo } = pixels(g);
  const cx = 436,
    cy = 180;
  rect(-30, 0, 680, 360, "#255162");
  halo(cx, cy, 294, "#8acbc6");
  // Fan out from a central network switch to the router, cameras and a PC.
  const stations: Point[] = [
    [349, 62],
    [523, 61],
    [522, 299],
    [350, 299],
  ];
  for (let i = 0; i < 64; i++) {
    const x = Math.floor(random(i) * 64) * 10,
      y = Math.floor(random(i + 100) * 36) * 10;
    line(
      [
        [x, y],
        [x + 32, y],
        [x + 60, y - 28],
        [x + 79, y - 28],
      ],
      "#70c0cc",
      1,
    );
    rect(x - 2, y - 2, 5, 5, "#58a8a7");
  }
  for (let j = 0; j < 4; j++) {
    const [x, y] = stations[j],
      dir = Math.sign(y - cy);
    const path: Point[] = [
      [cx, cy],
      [cx, cy + dir * 46],
      [x, cy + dir * 46],
      [x, y],
    ];
    const t = step(3.52 + j * 0.105, 3.68 + j * 0.105, v);
    line([path[1], path[2], path[3]], night, 9);
    line(follow(path, t), j % 2 ? amber : mint, 4);
    if (t > 0) {
      const [u, w] = follow(path, t * ((time * 0.52 + j * 0.38) % 1)).at(-1)!;
      halo(u, w, 14, mint);
      spark(u, w, 3, "#fff");
    }
    const lit = t >= 0.95 ? mint : "#73637d";
    rect(x - 31, y - 26, 62, 55, night);
    rect(x - 30, y - 26, 60, 50, "#ffbc43");
    rect(x - 28, y - 24, 56, 46, "#fff6de");
    if (j === 0 || j === 3) {
      rect(x - 16, y - 12, 32, 21, "#dcaca4");
      rect(x - 14, y - 10, 28, 17, night);
      rect(x - 17, y + 11, 34, 3, "#9d7291");
      rect(x - 8, y - 5, 4, 3, lit);
      rect(x - 6, y - 2, 4, 3, lit);
      rect(x - 8, y + 1, 4, 3, lit);
      rect(x, y + 2, 9, 2, lit);
    } else {
      rect(x - 17, y - 10, 34, 21, "#e8ac88");
      rect(x - 11, y - 14, 13, 6, "#c6877b");
      disc(x + 3, y, 10, "#543c5c");
      disc(x + 3, y, 7, night);
      disc(x + 1, y - 2, 3, lit);
      rect(x - 14, y - 7, 4, 4, lit);
    }
    if (t === 1) halo(x, y, 35, "#6affd021");
  }
  rect(cx - 40, cy - 16, 80, 40, night);
  rect(cx - 40, cy - 19, 80, 36, "#bb7380");
  rect(cx - 38, cy - 17, 76, 30, "#ffca90");
  rect(cx - 35, cy - 6, 70, 16, "#352549");
  for (let i = 0; i < 6; i++) {
    rect(cx - 32 + i * 11, cy - 3, 8, 9, night);
    rect(
      cx - 31 + i * 11,
      cy - 12,
      5,
      3,
      Math.sin(i * 21 + time * 5) > -0.45 ? mint : "#4f5a5b",
    );
  }
}

export function chat(
  g: Surface,
  progress: number,
  reply: number,
  mobileWidth?: number,
) {
  const { rect, text, halo } = pixels(g);
  rect(0, 0, 640, 360, "#62364f");
  halo(424, 170, 310, "#f29265");
  g.save();
  const scale = mobileWidth ? Math.min(1, mobileWidth / 275) : 1;
  const center = mobileWidth
    ? 0.78 * (640 - mobileWidth) + mobileWidth / 2
    : 470;
  g.translate(center, 180);
  g.scale(scale, scale);
  g.translate(-470, -180);
  const x = 349,
    y = 87;
  rect(x + 6, y + 7, 241, 173, "#09071b");
  rect(x, y, 241, 173, "#f04344");
  rect(x + 2, y + 2, 237, 169, "#343359");
  rect(x + 2, y + 2, 237, 23, "#e64a42");
  text("bot.py", x + 10, y + 18, 17, cream);
  for (let i = 0; i < 3; i++)
    rect(x + 197 + i * 14, y + 10, 7, 7, [mint, amber, "#ff8875"][i]);
  text(
    'if message == "!ping":'.slice(0, Math.floor(progress * 46)),
    x + 12,
    y + 49,
    19,
    "#f5b3cd",
  );
  text(
    '    reply("Pong!")'.slice(
      0,
      Math.floor(clamp((progress - 0.44) * 2) * 18),
    ),
    x + 12,
    y + 70,
    19,
    mint,
  );
  rect(x + 2, y + 85, 237, 2, "#383351");
  const send = reply < 1 ? reply : step(0.54, 0.86, progress);
  if (send > 0)
    text("> !ping".slice(0, Math.floor(send * 18)), x + 12, y + 111, 19, amber);
  if (send > 0.48)
    text(
      "Pong!".slice(0, Math.ceil((send - 0.48) * 10)),
      x + 12,
      y + 134,
      23,
      mint,
    );
  rect(x + 12, y + 148, 217, 14, "#24213e");
  rect(x + 17, y + 151, 4, 8, mint);
  g.restore();
}
