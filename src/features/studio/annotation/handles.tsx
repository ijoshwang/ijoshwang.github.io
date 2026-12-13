import { useLayoutEffect, useRef, useState } from "react";
import { grips, width, height, type Vehicle } from "./drawing";

export function handleAt(target: EventTarget) {
  const handle = target instanceof Element ? target.closest<SVGGElement>("[data-direction]") : null;
  const direction = grips.find(({ dir }) => dir === handle?.dataset.direction)?.dir;
  return { handle, direction };
}

export function Handles({ vehicle, number }: { vehicle: Vehicle; number: number }) {
  const ref = useRef<SVGGElement>(null);
  const [scale, setScale] = useState(2.5);
  const [reach, setReach] = useState(12);
  useLayoutEffect(() => {
    const image = ref.current?.ownerSVGElement;
    if (!image) return undefined;
    function measure() {
      const renderedWidth = image?.getBoundingClientRect().width;
      if (renderedWidth) setScale(width / renderedWidth);
      setReach(matchMedia("(pointer: coarse)").matches ? 22 : 12);
    }
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(image);
    return () => observer.disconnect();
  }, []);
  // Keep the full edge draggable between the two corner targets, even on a tiny box.
  const { x, y, w, h } = vehicle;
  const rx = Math.min(reach, w / scale / 4);
  const ry = Math.min(reach, h / scale / 4);
  function inset(center: number, limit: number, radius: number) {
    return Math.max(
      radius + 1 - center / scale,
      Math.min(0, (limit - center) / scale - radius - 1),
    );
  }
  return (
    <g ref={ref}>
      {grips.map(({ dir, x: u, y: v, label }) => {
        const px = x + u * w,
          py = y + v * h;
        const halfW = u === 0.5 ? w / scale / 2 - rx : rx;
        const halfH = v === 0.5 ? h / scale / 2 - ry : ry;
        const rw = Math.min(halfW, u === 0.5 ? 8 : v === 0.5 ? 3.5 : 6);
        const rh = Math.min(halfH, v === 0.5 ? 8 : u === 0.5 ? 3.5 : 6);
        return (
          <g
            key={dir}
            role="button"
            tabIndex={0}
            className="draw-handle"
            data-direction={dir}
            transform={`translate(${px} ${py}) scale(${scale})`}
            cursor={`${dir}-resize`}
            aria-label={`${label} of vehicle ${number}. Arrow keys resize. Hold Shift for fine adjustments. Enter returns to the image.`}
          >
            <rect x={-halfW} y={-halfH} width={2 * halfW} height={2 * halfH} fill="transparent" />
            <rect
              className="draw-knob"
              x={inset(px, width, rw) - rw}
              y={inset(py, height, rh) - rh}
              width={2 * rw}
              height={2 * rh}
              rx={2}
              fill="white"
              stroke="#073e45"
              strokeWidth={2}
            />
          </g>
        );
      })}
    </g>
  );
}
