import type { Portrait } from "./studio-view-model";

export interface Sprite {
  agent: Portrait["agent"];
  sheet: HTMLImageElement;
  tint: string;
}

export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const fraction = (t: number, from: number, to: number) =>
  Math.max(0, Math.min(1, (t - from) / (to - from)));

// Match the overscan and purple folder offset in starlab-art.module.css.
export function spriteAnchor(element: HTMLElement, agent: Sprite["agent"]) {
  const rect = element.getBoundingClientRect();
  const size = rect.width * 1.57;
  return {
    top: rect.top,
    x: rect.left + rect.width / 2 + (agent === "gemini" ? size * 0.05 : 0),
    y: rect.top + rect.height / 2,
    size,
  };
}

type Point = { x: number; y: number };

export function drawFlight(
  ctx: CanvasRenderingContext2D,
  { sheet, tint }: Sprite,
  point: (t: number) => Point,
  progress: number,
  frame: number,
  size: number,
  angle: number,
  trail: number,
  unit: number,
  alpha = 1,
) {
  const pose = point(progress);
  ctx.save();
  if (trail > 0) {
    ctx.lineCap = "round";
    ctx.strokeStyle = tint;
    ctx.globalAlpha = trail * 0.48;
    let prev = pose;
    for (let k = 1; k <= 18; k++) {
      const next = point(progress - k * 0.0028);
      ctx.beginPath();
      ctx.moveTo(prev.x, prev.y);
      ctx.lineTo(next.x, next.y);
      ctx.lineWidth = unit * 0.11 * (1 - k / 20);
      ctx.stroke();
      prev = next;
    }
  }
  ctx.globalAlpha = alpha;
  ctx.translate(pose.x, pose.y);
  ctx.rotate(angle);
  const cell = sheet.naturalWidth / 4;
  ctx.drawImage(
    sheet,
    (frame % 4) * cell,
    Math.floor(frame / 4) * cell,
    cell,
    cell,
    -size / 2,
    -size / 2,
    size,
    size,
  );
  ctx.restore();
}

export function clearFrame(canvas: HTMLCanvasElement, context: CanvasRenderingContext2D) {
  const width = document.documentElement.clientWidth;
  const height = innerHeight;
  const ratio = Math.min(devicePixelRatio, 2);
  if (canvas.width !== Math.round(width * ratio)) canvas.width = Math.round(width * ratio);
  if (canvas.height !== Math.round(height * ratio)) canvas.height = Math.round(height * ratio);
  context.setTransform(ratio, 0, 0, ratio, 0, 0);
  context.clearRect(0, 0, width, height);
  return width;
}
