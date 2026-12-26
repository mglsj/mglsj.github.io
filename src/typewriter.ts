import { step } from "./pixels";

// Keep untyped letters in the flow so the cursor travels across the text
// without moving the words or changing their line breaks.
function sequence(root: HTMLElement, pause: number) {
  let length = 0;
  let position = -1;
  let cursor = false;
  const runs = Array.from(
    root.querySelectorAll<HTMLElement>("[data-type]"),
    (el, i) => {
      const value = el.textContent!.trim();
      const written = document.createElement("span");
      const pending = document.createElement("span");
      pending.className = "pending";
      el.replaceChildren(written, pending);
      const start = length + (i ? pause : 0);
      length = start + value.length;
      return { written, pending, value, start, count: -1 };
    },
  );

  return (progress: number, active: boolean) => {
    const next = Math.round(progress * length);
    if (position === next && cursor === active) return;
    cursor = active;
    position = next;
    for (const [i, run] of runs.entries()) {
      const { written, pending, value, start } = run;
      const count = Math.max(0, Math.min(position - start, value.length));
      written.classList.toggle(
        "typing",
        active &&
          position >= start &&
          position < (runs[i + 1]?.start ?? Infinity),
      );
      if (run.count === count) continue;
      run.count = count;
      written.textContent = value.slice(0, count);
      pending.textContent = value.slice(count);
    }
  };
}

export function typewriter(root: HTMLElement) {
  const greeting = sequence(root.querySelector<HTMLElement>(".greeting")!, 0);
  const label = root.querySelector<HTMLElement>(".label")!;
  const name = sequence(label, 0);
  const tagline = sequence(root.querySelector<HTMLElement>("h1")!, 3);
  let previous = -1;

  // Type the name above the greeting, backspace the greeting, then write
  // the tagline. Leave the last part of the scroll for reading.
  return (progress: number) => {
    if (progress === previous) return;
    previous = progress;
    const named = progress >= 0.22;
    const erased = progress >= 0.35;
    root.classList.toggle("greeting-active", !erased);
    root.classList.toggle("complete", progress >= 0.87);
    label.style.opacity = String(step(0, 0.035, progress));
    name(step(0, 0.22, progress), progress > 0 && !named);
    greeting(
      1 - step(0.22, 0.35, progress),
      progress === 0 || (named && !erased),
    );
    tagline(step(0.35, 0.87, progress), erased);
  };
}
