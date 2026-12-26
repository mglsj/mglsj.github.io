// Only synthesize room tone, outdoor air and a short mechanical click on page turns.
export function ambience(button: HTMLButtonElement) {
  let context: AudioContext;
  let filter: BiquadFilterNode;
  let volume: GainNode;
  let on = false,
    scene = 0;
  function start() {
    context = new AudioContext();
    const noise = context.createBuffer(
      1,
      context.sampleRate * 4,
      context.sampleRate,
    );
    const samples = noise.getChannelData(0);
    for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
    const air = context.createBufferSource();
    air.buffer = noise;
    air.loop = true;
    filter = context.createBiquadFilter();
    volume = context.createGain();
    volume.gain.value = 0;
    air.connect(filter).connect(volume).connect(context.destination);
    air.start();
  }
  function update(index: number) {
    scene = index;
    if (!on) return;
    const now = context.currentTime;
    filter.frequency.setTargetAtTime(
      [
        180, 360, 590, 630, 430, 370, 270, 820, 760, 175, 195, 270, 500, 565,
        430, 320, 180,
      ][scene],
      now,
      0.45,
    );
    const click = context.createBufferSource();
    const data = context.createBuffer(
      1,
      Math.round(context.sampleRate * 0.055),
      context.sampleRate,
    );
    const samples = data.getChannelData(0);
    for (let i = 0; i < samples.length; i++)
      samples[i] = (Math.random() - 0.5) * 0.15 * Math.exp(-i / 300);
    click.buffer = data;
    click.connect(context.destination);
    click.start();
  }
  button.onclick = () => {
    if (!context) start();
    context.resume();
    on = !on;
    button.setAttribute("aria-pressed", String(on));
    button.querySelector("#state")!.textContent = on ? "on" : "off";
    volume.gain.setTargetAtTime(on ? 0.073 : 0, context.currentTime, 0.1);
    update(scene);
  };
  document.addEventListener("visibilitychange", () => {
    if (!context) return;
    if (document.hidden) context.suspend();
    else if (on) context.resume();
  });
  return update;
}
