import gsap from "gsap";
import { SplitText } from "gsap/SplitText";

gsap.registerPlugin(SplitText);

// The clock here is chapter position. No animation runs independently of the
// camera, so interrupted and reversed scroll gestures retrace the same path.
export function captionMotion(frame: HTMLElement) {
  const label = frame.querySelector(".label")!;
  const title = frame.querySelector("h2")!;
  const body = frame.querySelector("p")!;
  const extra = frame.querySelectorAll(".hint, #ping, .signature, .caret");
  const { chars } = SplitText.create(title, {
    type: "words,chars",
    tag: "span",
  });
  const { words } = SplitText.create(body, { type: "words", tag: "span" });

  const timeline = gsap.timeline({
    paused: true,
    defaults: { ease: "power2.out", force3D: false },
  });
  timeline.fromTo(
    label,
    { clipPath: "inset(0 100% 0 0)" },
    {
      clipPath: "inset(0 0% 0 0)",
      duration: 0.46,
      ease: "steps(20)",
    },
    0,
  );
  timeline.fromTo(
    chars,
    { opacity: 0, yPercent: 64 },
    {
      opacity: 1,
      yPercent: 0,
      duration: 0.32,
      stagger: { amount: 0.45 },
    },
    0.06,
  );
  timeline.fromTo(
    words,
    { opacity: 0, yPercent: 36 },
    {
      opacity: 1,
      yPercent: 0,
      duration: 0.26,
      stagger: { amount: 0.34 },
    },
    0.4,
  );
  if (extra.length)
    timeline.fromTo(
      extra,
      { opacity: 0, y: 10 },
      { opacity: 1, y: 0, duration: 0.26 },
      0.74,
    );
  return timeline;
}
