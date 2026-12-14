import { useState } from "react";
import { samplePhotos, type ProjectItem } from "@/domain/profile-schema";
import { grips, viewBox, labelOrigin, samples, type Vehicle } from "./drawing";
import "./annotation.css";

export function Marks({ vehicles }: { vehicles: Vehicle[] }) {
  return (
    <g className="draw-marks">
      {vehicles.map((vehicle, i) => {
        const { x, y, w, h, wheels } = vehicle;
        const label = labelOrigin(vehicle);
        return (
          <g key={i}>
            <g className="draw-box">
              <rect
                role="img"
                aria-label={`Vehicle ${i + 1} box`}
                x={x}
                y={y}
                width={w}
                height={h}
              />
              <g transform={`translate(${label.x} ${label.y})`} stroke="none">
                <rect width="242" height="74" rx="6" fill="currentColor" />
                <text x="17" y="53" fill="#082f34">
                  Vehicle {i + 1}
                </text>
              </g>
            </g>
            {wheels.map(({ x: cx, y: cy, r }, j) => (
              <g
                key={j}
                role="img"
                aria-label={`Wheel ${j + 1} of vehicle ${i + 1}`}
                className="draw-round"
              >
                <circle cx={cx} cy={cy} r={r} />
                <circle cx={cx} cy={cy} r="9" fill="currentColor" />
              </g>
            ))}
          </g>
        );
      })}
    </g>
  );
}

export function AnnotationPreview({ project }: { project: ProjectItem }) {
  const photos = samplePhotos(project);
  const [failed, setFailed] = useState(false);
  if (failed) return <div className="work-art work-unavailable">Preview unavailable</div>;
  return (
    <div className="work-art draw-cover" aria-hidden="true">
      {photos.slice(0, 3).map(({ id, thumbnail }, index) => {
        const vehicle = samples[id];
        return (
          <div key={id}>
            <div className={`draw-sheet ${id}`}>
              <img
                src={thumbnail}
                alt=""
                loading="lazy"
                ref={(image) => {
                  if (image?.complete && !image.naturalWidth) setFailed(true);
                }}
                onError={() => setFailed(true)}
              />
              <svg viewBox={viewBox}>
                <Marks vehicles={[vehicle]} />
                {index === 0 &&
                  grips.map(({ x, y, dir }) => {
                    const w = x === 0.5 ? 40 : y === 0.5 ? 18 : 30;
                    const h = y === 0.5 ? 40 : x === 0.5 ? 18 : 30;
                    return (
                      <rect
                        key={dir}
                        className="draw-knob"
                        x={vehicle.x + vehicle.w * x - w / 2}
                        y={vehicle.y + vehicle.h * y - h / 2}
                        width={w}
                        height={h}
                        rx="4"
                      />
                    );
                  })}
              </svg>
            </div>
          </div>
        );
      })}
    </div>
  );
}
