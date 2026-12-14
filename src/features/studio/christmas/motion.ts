import { beatTime } from "./chime";

export const duration = 3820;
export const hintDuration = 740 + 9000 + 480;

function pose(x: number, y: number, size: number, angle = 0) {
  return `translate(${x}px, ${y}px) rotate(${angle}deg) scale(${size})`;
}

function stage(root: HTMLElement, length: number) {
  const animations: Animation[] = [];
  function part(name: string) {
    return root.querySelector<SVGGElement>(`[data-part="${name}"]`)!;
  }
  function animate(element: Element, frames: Keyframe[] | PropertyIndexedKeyframes) {
    animations.push(element.animate(frames, { duration: length, fill: "both" }));
  }
  return { part, animate, cancel: () => animations.forEach((animation) => animation.cancel()) };
}

export function liftFold(root: HTMLElement) {
  const { part, animate, cancel } = stage(root, hintDuration);
  const at = (time: number) => time / hintDuration;
  // The tip flexes around the top-right corner before settling on the page.
  animate(part("badge"), [
    { offset: 0, transform: "scale(0)", easing: "ease-in" },
    { offset: at(370), transform: "scale(.54,.45)", easing: "ease-out" },
    { offset: at(740), transform: "scale(1)" },
    { offset: at(950), transform: "scale(1.03)", easing: "ease-in-out" },
    { offset: at(1380), transform: "scale(1)" },
    { offset: at(9740), transform: "scale(1)", easing: "ease-in" },
    { offset: at(9980), transform: "scale(.47,.53)", easing: "ease-out" },
    { offset: 1, transform: "scale(0)" },
  ]);
  const rest = pose(135, 20, 0.52, 8);
  const flash = pose(135, 18, 0.63, -9);
  const twinkle = (time: number) => [
    { offset: at(time - 540), transform: rest, opacity: 1, easing: "ease-in-out" },
    { offset: at(time), transform: flash, opacity: 1, easing: "ease-in-out" },
    { offset: at(time + 540), transform: rest, opacity: 1 },
  ];
  animate(part("north"), [
    { offset: 0, transform: rest, opacity: 0 },
    { offset: at(340), transform: pose(135, 20, 0.38, -8), opacity: 0 },
    { offset: at(560), transform: rest, opacity: 1 },
    ...twinkle(1700),
    ...twinkle(6500),
    { offset: at(9820), transform: rest, opacity: 1 },
    { offset: at(10000), transform: rest, opacity: 0 },
    { offset: 1, transform: rest, opacity: 0 },
  ]);
  animate(part("shine"), {
    opacity: [0, 0, 1, 0, 0, 1, 0, 0],
    offset: [0, at(1160), at(1700), at(2240), at(5960), at(6500), at(7040), 1],
    easing: "ease-in-out",
  });
  return cancel;
}

export function lightTree(root: HTMLElement, fromFlat: boolean) {
  const { part, animate, cancel } = stage(root, duration);
  const lights = Array.from(root.querySelectorAll<SVGGElement>("[data-bulb]"));
  const detail = root.querySelectorAll("[data-detail]");
  const star = part("north");
  // All three characters start tucked under the folded tip. Bring the light down onto the top branch last.
  const cast = [
    ["builder", pose(122, 11, 0.01), pose(29, 54, 0.81, -32), pose(21, 91, 1, -5)],
    ["keeper", pose(146, 31, 0.01, 12), pose(141, 77, 0.84, 18), pose(124, 91, 1, 5)],
    ["scout", pose(138, 13, 0.01, 11), pose(125, 17, 0.78, 16), pose(105, 33, 0.95, 12)],
    ["north", pose(135, 20, 0.52, 8), pose(74, 11, 0.4, -12), pose(73, 16, 0.57)],
  ] as const;
  for (const [i, [name, from, via, to]] of cast.entries()) {
    const delay = i * 0.022;
    animate(part(name), [
      { offset: 0, transform: from },
      { offset: delay, transform: from, easing: "ease-out" },
      { offset: 0.12 + delay, transform: via, easing: "cubic-bezier(.32,0,.53,1.36)" },
      { offset: 0.21 + delay, transform: to },
      { offset: 0.78 + delay, transform: to, easing: "ease-in-out" },
      { offset: 0.95 + delay * 0.6, transform: from },
      { offset: 1, transform: from },
    ]);
  }

  animate(part("badge"), {
    opacity: [fromFlat ? 0 : 1, 0, 0, 1, 0],
    transform: ["scale(1)", "scale(.05)", "scale(.05)", "scale(1)", "scale(.06)"],
    offset: [0, 0.09, 0.87, 0.962, 1],
  });

  animate(part("tree"), [
    { offset: 0, opacity: 0, transform: "scale(.1)" },
    { offset: 0.07, opacity: 0, transform: "scale(.1)", easing: "ease-out" },
    { offset: 0.21, opacity: 1, transform: "scale(.98,1.045)" },
    { offset: 0.26, opacity: 1, transform: "scale(1)" },
    { offset: 0.8, opacity: 1, transform: "scale(1)", easing: "ease-in" },
    { offset: 0.93, opacity: 0, transform: "scale(.1)" },
    { offset: 1, opacity: 0, transform: "scale(.1)" },
  ]);
  function reveal(el: Element, start: number) {
    animate(el, { opacity: [0, 0, 1, 1, 0, 0], offset: [0, start, start + 0.055, 0.755, 0.86, 1] });
  }
  detail.forEach((item) => reveal(item, 0.06));
  reveal(part("string"), 0.22);
  reveal(part("glints"), 0.39);
  lights.forEach((bulb, i) => reveal(bulb, 0.245 + i * 0.014));

  // The tree catches the last five notes of the phrase.
  for (const [i, bulb] of lights.entries()) {
    const t = beatTime(8 + (i % 5)) / duration;
    const aura = bulb.querySelector("circle")!;
    aura.style.transformBox = "fill-box";
    aura.style.transformOrigin = "center";
    animate(aura, {
      transform: ["scale(1)", "scale(1)", "scale(1.84)", "scale(1)", "scale(1)"],
      offset: [0, t, t + 0.016, t + 0.078, 1],
    });
  }
  animate(star, { opacity: [fromFlat ? 0 : 1, 1, 1, 0], offset: [0, 0.04, 0.955, 1] });
  return cancel;
}
