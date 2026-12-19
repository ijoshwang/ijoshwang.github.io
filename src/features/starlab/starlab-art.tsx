import type { ExampleKind, StarLabAgentId } from "@/domain/profile-schema";
import styles from "./starlab-art.module.css";

// Positions in the four-column parts sheet, shared by the diagram and chat stickers.
export const sprites = {
  josh: 0,
  memory: 4,
  skills: 5,
  guardrails: 6,
  gears: 7,
  schedules: 8,
  evals: 9,
  validation: 10,
  star: 11,
} as const;

export function fileSprite(kind: ExampleKind) {
  return kind === "Skills" ? sprites.skills : sprites.memory;
}

export function ClayIcon({ index, className = "" }: { index: number; className?: string }) {
  const x = ((index % 4) / 3) * 100;
  const y = Math.floor(index / 4) * 50;
  return (
    <i
      className={`${styles.icon} ${className}`}
      aria-hidden="true"
      style={{ backgroundPosition: `${x}% ${y}%` }}
    />
  );
}

export function AgentArt({
  id,
  className = "",
  landing,
}: {
  id: StarLabAgentId;
  className?: string;
  landing?: boolean;
}) {
  if (id === "chatgpt-dot") {
    return (
      <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true" color="#157667">
        <g stroke="currentColor" strokeWidth="1.55" opacity=".88">
          {[0, 60, 120].map((angle) => (
            <ellipse
              key={angle}
              cx={12}
              cy={12}
              rx={8}
              ry={4.4}
              transform={`rotate(${angle} 12 12)`}
            />
          ))}
        </g>
        <circle cx={12} cy={12} r={2.9} fill="currentColor" />
      </svg>
    );
  }
  if (id === "grok-bot") {
    return (
      <svg
        className={className}
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
        color="#994a83"
        strokeLinecap="round"
      >
        <circle
          cx={12}
          cy={12}
          r={7.2}
          stroke="currentColor"
          strokeWidth={1.9}
          strokeDasharray="34 9"
          transform="rotate(-24 12 12)"
        />
        <path d="M6.5 18.2 18.2 5.8" stroke="currentColor" strokeWidth={2.1} />
        <circle cx={9.6} cy={10.4} r={1.25} fill="currentColor" />
        <circle cx={14.6} cy={13.8} r={1.25} fill="currentColor" />
      </svg>
    );
  }
  return (
    <i
      aria-hidden="true"
      className={`${styles.character} ${className}`}
      data-agent={id}
      data-landing={landing}
    />
  );
}
