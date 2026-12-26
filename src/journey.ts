import gsap from "gsap";
import Lenis from "lenis";
import { typewriter } from "./typewriter";
import { captionMotion } from "./captions";
import { ambience } from "./sound";
import { film } from "./film";
import { clamp, ease } from "./pixels";
import { last, number, story } from "./story";

const find = <T extends HTMLElement = HTMLElement>(selector: string) =>
  document.querySelector<T>(selector)!;
const frames = Array.from(document.querySelectorAll<HTMLElement>(".scene"));
const canvas = find<HTMLCanvasElement>("#journey");
const movie = film(canvas);
const sound = ambience(find("#sound"));
const dialog = find<HTMLDialogElement>("dialog");
const next = find("#next");
const ping = find("#ping");
const footer = find("footer");
const shades = [find(".shade"), find(".shade.right")];
const header = find("header");
const dive = find("#dive");
const shutter = find("#shutter");
const writer = typewriter(frames[0]);
const captions: gsap.core.Timeline[] = [];
const preference = matchMedia("(prefers-reduced-motion: reduce)");
let reduced = preference.matches;
// The leading scroll interval belongs to the typewriter. The camera's
// coordinates and the chapter numbers still start at the fully typed screen.
let lead = reduced ? 0 : 1;
const main = find("main");
main.style.setProperty("--steps", String(last + lead));
document.documentElement.classList.add("js");
const scroll = new Lenis({
  lerp: 0.095,
  smoothKeyboard: true,
  smoothWheel: true,
  autoRaf: false,
  // Retain native touch inertia and pinch zoom.
  syncTouch: false,
});
let active = -1;

let lastPaint = -1;
let animationTime = 0;
let previousTime = 0;
let cut: gsap.core.Timeline | undefined;
let settling = 0;
let pingTimer = 0;

function alpha(el: HTMLElement, value: number) {
  el.style.opacity = String(value);
  el.style.visibility = value <= 0 ? "hidden" : "visible";
}
function activate(i: number) {
  active = i;
  frames.forEach((el, n) => {
    el.inert = i !== n;
  });
  document
    .querySelectorAll<HTMLElement>("nav button,dialog [data-go]")
    .forEach((b) => {
      if (Number(b.dataset.go) === i) b.setAttribute("aria-current", "step");
      else b.removeAttribute("aria-current");
    });
  find<HTMLOutputElement>("output").value = number(i);
  find("#next span").textContent =
    i === last ? "Start again" : "Keep scrolling";
  next.classList.toggle("replay", i === last);

  sound(i);
}
function caption(n: number, v: number) {
  const el = frames[n];
  if (n === 0) {
    alpha(el, 1 - ease(0.68, 0.88, v));
    return;
  }
  // Leave time to read the command on the final monitor before the reply.
  const delta = (v - n) * (n === last ? 1.35 : 1);
  const distance = Math.abs(delta);
  const reveal = 1 - ease(0.37, 0.49, distance);
  alpha(el, reveal);
  if (!reveal || reduced) return;
  const motion = (captions[n] ??= captionMotion(el));
  motion.progress(clamp((0.49 - distance) / 0.35));
}

function layout(v: number) {
  const i = Math.round(v);
  if (active !== i) activate(i);
  const before = Math.floor(v);
  const after = Math.min(last, before + 1);
  for (const n of [Math.floor(lastPaint), Math.ceil(lastPaint)]) {
    if (n >= 0 && n !== before && n !== after) alpha(frames[n], 0);
  }
  caption(before, v);
  if (before !== after) caption(after, v);

  const atDesk = ease(0.68, 0.96, v);
  alpha(header, atDesk);
  header.style.transform = "translateY(" + (atDesk - 1) * 16 + "px)";
  header.inert = atDesk < 0.5;
  alpha(footer, atDesk);
  footer.inert = atDesk < 0.5;
  alpha(dive, 1 - ease(0.02, 0.21, v));
  const blend = ease(0.32, 0.68, v - before);
  const strength =
    ease(0.38, 0.63, v) *
    (1 - ease(last - 0.75, last - 0.46, v)) *
    (1 - 0.55 * ease(0.24, 0.5, Math.abs(v - i)));
  const right =
    (story[before].right ? 1 - blend : 0) + (story[after].right ? blend : 0);
  alpha(shades[0], strength * (1 - right));
  alpha(shades[1], strength * right);
}

function position() {
  return clamp(scroll.progress) * (last + lead) - lead;
}
function paint(force = false) {
  const p = position();
  writer(clamp(1 + p));
  const v = reduced ? Math.round(p) : Math.max(0, p);
  const moved = lastPaint !== v;
  if (moved || force) layout(v);
  if (moved || force || (!reduced && v > 0 && v < last))
    movie.render(v, animationTime);
  lastPaint = v;
}
function resize() {
  scroll.resize();
  movie.resize();
  paint(true);
}
resize();
document.documentElement.classList.remove("booting");

// Use a single frame clock for input, the camera and ambient motion. Stop at a
// readable caption if a gesture otherwise ends with only a half-finished cut.
gsap.ticker.add((time) => {
  const dt = Math.min(0.08, time - previousTime);
  previousTime = time;
  if (dialog.open || document.hidden) return;
  scroll.raf(time * 1000);
  if (!reduced) animationTime += dt;
  paint();
  const margin = active === last ? 0.1 : 0.14;
  const between = Math.abs(lastPaint - active) > margin;
  // A wheel gesture can have a long, almost stationary tail. Begin settling
  // there, but never interrupt a touch drag or a chapter animation.
  const coasting =
    scroll.isScrolling === "smooth" &&
    !scroll.userData.chapter &&
    Math.abs(scroll.targetScroll - scroll.animatedScroll) <
      (scroll.limit / (last + lead)) * 0.04;
  if (
    between &&
    !reduced &&
    !cut &&
    !scroll.isTouching &&
    (!scroll.isScrolling || coasting)
  ) {
    settling += dt;
    if (settling > 0.25) {
      settling = 0;
      // Reversing the camera lands on the full tagline. Only a further
      // upward scroll should undo the typing.
      moveTo(
        scroll.direction < 0 ? Math.floor(lastPaint) : Math.ceil(lastPaint),
      );
    }
  } else settling = 0;
});

function cancelCut() {
  if (!cut) return;
  cut.kill();
  cut = undefined;
  gsap.set(shutter, { autoAlpha: 0 });
}
function go(n: number) {
  moveTo(n <= 0 ? -lead : Math.min(last, n));
}
function moveTo(target: number) {
  if (dialog.open) {
    dialog.close();
    scroll.start();
  }
  cancelCut();
  const distance = Math.abs(Math.max(0, target) - lastPaint);
  const typingDistance = Math.abs(
    Math.min(0, target) - Math.min(0, position()),
  );
  const destination = (scroll.limit * (target + lead)) / (last + lead);
  const seek = () => {
    scroll.scrollTo(destination, { immediate: true });
    paint(true);
  };
  if (reduced) {
    seek();
    return;
  }
  if (distance > 1.5) {
    // Suppress the intervening scenes for a direct chapter selection or replay.
    scroll.reset();
    cut = gsap
      .timeline({
        onComplete: () => {
          cut = undefined;
        },
      })
      .fromTo(
        shutter,
        { autoAlpha: 0, "--beam": 1 },
        { autoAlpha: 1, "--beam": 0, duration: 0.32, ease: "power2.in" },
      )
      .call(seek)
      .to(shutter, { autoAlpha: 0, duration: 0.45, ease: "power2.out" });
    return;
  }
  scroll.scrollTo(destination, {
    userData: { chapter: true },
    duration: Math.max(
      0.45,
      (target <= 0 || active === 0 ? 2.1 : 1.55) * distance +
        typingDistance * 3.2,
    ),
    easing: (t) => ease(0, 1, t),
  });
}
window.addEventListener("wheel", cancelCut, { passive: true });
window.addEventListener("touchstart", cancelCut, { passive: true });
document.querySelectorAll<HTMLElement>("[data-go]").forEach(
  (b) =>
    (b.onclick = (e) => {
      e.preventDefault();
      go(Number(b.dataset.go));
    }),
);
find("#open").onclick = () => {
  cancelCut();
  scroll.stop();
  dialog.showModal();
  dialog.querySelector("[aria-current]")?.scrollIntoView({ block: "nearest" });
};
find("#close").onclick = () => dialog.close();
dialog.onclose = () => scroll.start();
dialog.onclick = (e) => {
  const box = dialog.getBoundingClientRect();
  if (
    e.target === dialog &&
    (e.clientX < box.left ||
      e.clientX > box.right ||
      e.clientY < box.top ||
      e.clientY > box.bottom)
  )
    dialog.close();
};
next.onclick = () => go(active === last ? 0 : active + 1);
ping.onclick = () => {
  movie.ping(animationTime);
  ping.innerHTML = "Pong! <span>✓</span>";
  sound(5);
  window.clearTimeout(pingTimer);
  pingTimer = window.setTimeout(() => {
    ping.innerHTML = "Send !ping <span>↵</span>";
  }, 1050);
};
function steer(e: PointerEvent) {
  if (active !== 2 || dialog.open || reduced) return;
  movie.steer(e.clientX / innerWidth, animationTime);
}
window.addEventListener("pointermove", steer);
window.addEventListener("pointerdown", (e) => {
  if (
    active === 2 &&
    !reduced &&
    !dialog.open &&
    !(e.target as HTMLElement).closest("button,a")
  ) {
    steer(e);
    movie.fire(animationTime);
    sound(2);
  }
});
window.addEventListener("keydown", (e) => {
  if (dialog.open || e.metaKey || e.ctrlKey || e.altKey) return;
  if (active === 2 && !reduced && ["a", "d"].includes(e.key.toLowerCase())) {
    movie.steer(e.key.toLowerCase() === "a" ? 0 : 1, animationTime);
  } else if (e.key === "Home" || e.key === "End") {
    e.preventDefault();
    go(e.key === "Home" ? 0 : last);
  } else if (
    ["ArrowRight", "ArrowLeft", "PageDown", "PageUp"].includes(e.key)
  ) {
    e.preventDefault();
    go(active + (e.key === "ArrowRight" || e.key === "PageDown" ? 1 : -1));
  } else if (e.key === "Enter" && e.target === document.body) {
    e.preventDefault();
    go(active === last ? 0 : active + 1);
  } else if (
    e.key === " " &&
    active === 2 &&
    !reduced &&
    e.target === document.body
  ) {
    e.preventDefault();
    movie.fire(animationTime);
  } else if (["ArrowDown", "ArrowUp", " "].includes(e.key)) cancelCut();
});
window.addEventListener("resize", resize);
preference.addEventListener("change", (event) => {
  reduced = event.matches;
  cancelCut();
  scroll.reset();
  const chapter = active;
  lead = reduced ? 0 : 1;
  main.style.setProperty("--steps", String(last + lead));
  scroll.resize();
  for (const motion of captions) motion?.progress(1);
  scroll.scrollTo((scroll.limit * (chapter + lead)) / (last + lead), {
    immediate: true,
  });
  paint(true);
});
window.addEventListener("load", resize);
