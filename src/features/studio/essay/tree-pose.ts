import { expressiveFrame } from "./tree-frame";

// The SVG fallback and the animation start from identical geometry. React
// uses camelCase for the two stroke properties updated by the animator.
export function treePose(stage: number, phone: boolean) {
  const frame = expressiveFrame(stage, phone);
  for (const props of Object.values(frame)) {
    for (const [name, reactName] of [
      ["stroke-dashoffset", "strokeDashoffset"],
      ["stroke-width", "strokeWidth"],
    ] as const) {
      if (props[name] !== undefined) {
        props[reactName] = props[name];
        delete props[name];
      }
    }
  }
  return frame;
}
