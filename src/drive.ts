import { clamp, ease, mix, pixels, random, type Surface } from "./pixels";

// The chase camera looks back down the road. The scenery, dashes and vehicle
// have separate depths, with a bridge shadow masking the change of location.
export function drive(g: Surface, images: Record<string, HTMLImageElement>) {
  const { halo } = pixels(g);
  return (distance: number, v: number, time: number, mobile: boolean) => {
    const turn = ease(9.17, 9.88, v),
      evening = v >= 9.53;
    const shade = ease(9.34, 9.52, v) * (1 - ease(9.54, 9.71, v));
    const x = mix(447, 190, turn) + Math.sin(distance * 0.006) * 5;
    const size =
      (0.4 +
        0.17 * ease(8.38, 9.06, v) +
        0.065 * Math.sin(turn * Math.PI) -
        0.16 * ease(10, 10.6, v)) *
      (mobile ? 0.86 : 1);
    const y = 326 - (mobile ? 22 : 0) + Math.sin(distance / 27) * 0.7;
    const horizon = evening ? 282 : 274,
      vanish = evening ? 449 : 486;
    const plate = evening ? images.coal : images.road;
    const zoom =
      1 + 0.095 * (1 - ease(8.35, 9.53, v)) + 0.15 * (1 - ease(9.53, 10.92, v));
    g.save();
    g.fillStyle = "#263a4c";
    g.fillRect(0, 0, 640, 360);
    if (plate.naturalWidth)
      g.drawImage(
        plate,
        vanish * (1 - zoom),
        horizon * (1 - zoom),
        640 * zoom,
        360 * zoom,
      );
    for (let n = 0; n < 9; n++) {
      const z = 1 / (1 + ((n + distance * 0.013) % 9) * 0.86);
      const u = vanish - 165 * z,
        b = horizon + 97 * z;
      g.fillStyle = "rgba(255,242,198," + z * 0.76 + ")";
      g.beginPath();
      g.moveTo(u, b);
      g.lineTo(u + 11 * z, b);
      g.lineTo(u + 11 * z + 64 * z * z, b - 38 * z * z);
      g.lineTo(u + 64 * z * z, b - 38 * z * z);
      g.fill();
    }
    // Sunlit dust, then sparks in the evening air.
    for (let n = 0; n < 44; n++) {
      const px = (random(13 * n) * 640 + time * (6 + (n % 5))) % 640;
      const py = (random(n + 90) * 360 + 360 - ((time * 4) % 360)) % 360;
      g.fillStyle = evening ? "#ffbf69b3" : "#fff8bb9c";
      g.beginPath();
      g.arc(px, py, 0.3 + random(n), 0, 7);
      g.fill();
    }
    g.fillStyle = "rgba(11,22,43," + shade + ")";
    g.fillRect(0, 0, 640, 360);
    g.translate(x, y);
    g.scale(size, size);
    g.fillStyle = "#21183299";
    g.beginPath();
    g.ellipse(5, -5, 199, 13, -0.025, 0, 7);
    g.fill();
    g.rotate(0.014 * Math.sin(distance / 54));
    g.translate(-368, -446 + 2.6 * Math.sin(distance / 15));
    if (images.futaba.naturalWidth)
      g.drawImage(images.futaba, 168, 40, 400, 415);
    const lights = ease(9.22, 9.48, v);
    if (lights) {
      g.globalAlpha *= lights;
      for (const cx of [238, 422]) {
        halo(cx, 336, 69, "#ffd66ae0");
        halo(cx, 336, 31, "#fffde4");
      }
    }
    g.restore();
  };
}
