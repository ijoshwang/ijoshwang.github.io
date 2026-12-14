import { useReducedMotion } from "../../motion";
import { useEffect, useState } from "react";
import { Marks } from "./marks";
import type { Point, Tool, Vehicle } from "./drawing";

export function useReplay(hasWheels: boolean) {
  const [phase, play] = useState<Tool>();
  const reduced = useReducedMotion(() => play(undefined));
  useEffect(() => {
    if (!phase) return undefined;
    const next = phase === "box" && hasWheels ? "wheel" : undefined;
    const id = setTimeout(() => play(next), phase === "box" ? 1400 : 2050);
    return () => clearTimeout(id);
  }, [phase, hasWheels]);
  return { phase, play, reduced };
}

export function Crosshair({ point }: { point: Point }) {
  return (
    <g
      transform={`translate(${point.x} ${point.y})`}
      aria-hidden
      pointerEvents="none"
      stroke="white"
    >
      <circle r="25" fill="#13262a99" strokeWidth="4" />
      <path d="M-38 0h76M0 -38v76" strokeWidth="5" />
    </g>
  );
}

// Animate the example on a separate layer. The visitor's drawing and undo stay intact.
export function Replay({ vehicle, phase }: { vehicle: Vehicle; phase: Tool }) {
  const { x, y, w, h, wheels } = vehicle;
  const end = { x: x + w, y: y + h };
  const path = phase === "box" ? [vehicle, vehicle, end, end] : [end, ...wheels, wheels[1]!];
  return (
    <g key={phase} className={`draw-replay-${phase}`}>
      <Marks vehicles={[phase === "box" ? { ...vehicle, wheels: [] } : vehicle]} />
      <g pointerEvents="none">
        <animateMotion
          values={path.map((p) => `${p.x},${p.y}`).join(";")}
          calcMode="spline"
          keyTimes={phase === "box" ? "0;0.2;0.88;1" : "0;0.28;0.72;1"}
          keySplines="0.3 0 0.7 1;0.3 0 0.7 1;0.3 0 0.7 1"
          dur={phase === "box" ? "1.4s" : "2.05s"}
          fill="freeze"
          begin="indefinite"
          ref={startMotion}
        />
        <Crosshair point={{ x: 0, y: 0 }} />
      </g>
    </g>
  );
}

function startMotion(motion: SVGAnimationElement | null) {
  motion?.beginElement?.();
}
