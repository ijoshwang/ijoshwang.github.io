import { useLayoutEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import type {
  Profile,
  StarLabAgentChip,
  StarLabAgentId,
  StarLabMoment,
} from "@/domain/profile-schema";
import { AgentArt, ClayIcon, coreSprites, fileSprite } from "./starlab-art";
import { useArchitectureMotion } from "./use-architecture-motion";
import { FileHistory } from "./file-history";
import styles from "./architecture.module.css";
import desk from "./desk.module.css";

type StarLab = Profile["starlab"];

interface ArchitectureProps {
  starlab: StarLab;
  moment: StarLabMoment;
  initial: boolean;
  choose: (id: StarLabAgentId) => void;
  watch: () => void;
}
export function Architecture({ starlab, moment, initial, choose, watch }: ArchitectureProps) {
  const story = useArchitectureMotion();
  const result = useRef<HTMLParagraphElement>(null);
  const choice = useRef<HTMLButtonElement>(null);

  // Wait for the new paragraph to wrap. On small screens the heading can
  // scroll away while the response and the selected key stay together.
  useLayoutEffect(() => {
    const button = choice.current;
    if (!button || !result.current) return;
    choice.current = null;
    const header = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop);
    const above = result.current.getBoundingClientRect().top - header - 4;
    const below = button.getBoundingClientRect().bottom - innerHeight + 12;
    const delta = Math.max(below, Math.min(above, 0));
    if (delta) window.scrollBy({ top: delta, behavior: "instant" });
  });
  const [paused, setPaused] = useState(false);
  const active = starlab.agentChips.find(({ id }) => id === moment.agentId)!;
  return (
    <div className={styles.story} ref={story}>
      <div className={styles.anchor} id="architecture" aria-hidden="true" />
      <div className={styles.stage}>
        <div className={`${styles.caption} ${styles.before}`}>
          <strong>{starlab.beforeTitle}</strong>
          <h3>{starlab.beforeHumanLabel}</h3>
          <p>{starlab.beforeSubtitle}</p>
          <div className={styles.questions}>
            <span>{starlab.beforeHumanSummary}</span>
            <ClayIcon index={0} className={styles.josh} />
            <span>{starlab.beforeLoadLabel}</span>
          </div>
        </div>
        <Workspaces starlab={starlab} />
        <div className={`${styles.caption} ${styles.moving}`}>
          <strong>Bringing it together</strong>
          <h3>{starlab.bridgeLabel}</h3>
          <p>{starlab.bridgeRulesLabel}</p>
        </div>
        <div className={`${styles.caption} ${styles.after}`}>
          <strong>With {starlab.name}</strong>
          <h3>{starlab.coreSubtitle}</h3>
          <p ref={result} aria-live="polite">
            {initial ? starlab.osSubtitle : active.name + " " + moment.action}
          </p>
        </div>
        <div className={styles.assembly}>
          <div className={styles.rack} role="group" aria-label={starlab.externalLayerLabel}>
            <div>Orchestrators</div>
            <div>Specialist agents</div>
            {starlab.agentChips.map(({ id, name, short }) => (
              <button
                type="button"
                key={id}
                className={styles.agent}
                data-agent={id}
                aria-label={name}
                aria-description={short}
                aria-pressed={active.id === id}
                onClick={(event) => {
                  choice.current = event.currentTarget;
                  choose(id);
                }}
              >
                <AgentArt id={id} className={styles.actor} />
                <span>
                  <b>{name}</b>
                  <small>{active.id === id ? "Active" : short}</small>
                </span>
                <i className={styles.lamp} aria-hidden="true" />
              </button>
            ))}
          </div>
          <Cables agents={starlab.agentChips} active={active.id} />
          <div className={styles.machine} data-paused={paused}>
            <div className={styles.rim}>
              <h4>
                <ClayIcon index={11} className={styles.star} />
                {starlab.osTitle}
              </h4>
              <button
                type="button"
                className={styles.running}
                aria-pressed={paused}
                aria-label={paused ? "Resume evolution loop" : "Pause evolution loop"}
                onClick={() => setPaused((value) => !value)}
              >
                {paused ? "Paused" : "Always on"}
                {paused ? (
                  <Play size={14} fill="currentColor" aria-hidden="true" />
                ) : (
                  <Pause size={14} fill="currentColor" aria-hidden="true" />
                )}
              </button>
            </div>
            <div className={styles.bays}>
              <div className={styles.plate}>
                <FileHistory starlab={starlab} />
                {starlab.corePillars.map(({ id, name, short }) => (
                  <Part key={id} icon={coreSprites[id]} name={name} short={short} />
                ))}
              </div>
              <div className={styles.bridge}>
                <span>
                  Logs
                  <svg viewBox="0 0 94 16" aria-hidden="true">
                    <path d="M3 8H90L81 2M90 8L81 14" />
                    <circle r="5" cx="6" cy="8" />
                  </svg>
                </span>
                <ClayIcon index={7} className={styles.gears} />
                <span>
                  Approved
                  <svg viewBox="0 0 94 16" aria-hidden="true">
                    <path d="M91 8H4L13 2M4 8L13 14" />
                    <circle r="5" cx="88" cy="8" />
                  </svg>
                </span>
              </div>
              <div className={styles.plate}>
                <h4>
                  {starlab.loopTitle}
                  <small>{starlab.loopSubtitle}</small>
                </h4>
                {starlab.loopStages.map(({ id, name, short }) => (
                  <Part
                    key={id}
                    icon={{ schedules: 8, evals: 9, validation: 10 }[id]}
                    name={name}
                    short={short}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
        <div className={styles.footer}>
          <span className={styles.prompt}>Scroll to bring the files together ↓</span>
          <a
            href="#day"
            onClick={(event) => {
              if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
                return;
              event.preventDefault();
              watch();
            }}
          >
            Watch {moment.chats.length > 1 ? "both chats" : active.name}{" "}
            <span aria-hidden="true">↓</span>
          </a>
          <div className={styles.scrub}>
            <button type="button" className={styles.start}>
              Before
            </button>
            <input
              type="range"
              min="0"
              max="100"
              defaultValue="0"
              aria-label="Move files from separate tools into StarLab"
            />
            <button type="button" className={styles.end}>
              After
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function Workspaces({ starlab }: { starlab: StarLab }) {
  return (
    <div className={desk.table} aria-label="Example workspaces" role="group">
      {starlab.workspaces.map(({ agentId, examples }) => {
        const agent = starlab.agentChips.find(({ id }) => id === agentId)!;
        return (
          <div key={agentId} className={desk.workspace} data-agent={agentId}>
            <div className={desk.tray} />
            <div className={desk.label}>
              <AgentArt id={agentId} className={desk.figure} />
              <div>
                <b>{agent.name}</b>
                <small>{agent.short}</small>
              </div>
            </div>
            {examples.map(({ project, topic, kind }) => (
              <div key={project} className={desk.file} data-kind={kind}>
                <i className={desk.folder} aria-hidden="true" />
                <span>
                  <b>{project}</b>
                  <small>{topic}</small>
                </span>
                <ClayIcon index={fileSprite(kind)} className={desk.folded} />
              </div>
            ))}
          </div>
        );
      })}
    </div>
  );
}

function Part({ icon, name, short }: { icon: number; name: string; short: string }) {
  return (
    <div className={styles.part}>
      <ClayIcon index={icon} className={styles.item} />
      <div>
        <b>{name}</b>
        <span>{short}</span>
      </div>
    </div>
  );
}

function Cables({ agents, active }: { agents: StarLabAgentChip[]; active: StarLabAgentId }) {
  // Five equally spaced keys feed a tighter row of sockets.
  return (
    <svg
      className={styles.cables}
      viewBox="0 0 1000 60"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="socket-metal">
          <stop stopColor="#846962" />
          <stop offset=".3" stopColor="#fffcf2" />
          <stop offset=".63" stopColor="#bea695" />
          <stop offset="1" stopColor="#765547" />
        </linearGradient>
      </defs>
      {agents.map(({ id }, index) => {
        const x = 500 + (index - 2) * 203;
        const plug = 500 + (index - 2) * 100;
        const wire = "M" + x + " -6 V9 C" + x + " 37 " + plug + " 23 " + plug + " 53 V60";
        return (
          <g key={id} data-agent={id} opacity={id === active ? 1 : 0.6}>
            <path
              d={wire}
              stroke="#572503"
              transform="translate(0 3)"
              strokeOpacity=".14"
              strokeWidth="12"
            />
            <path d={wire} stroke="var(--tone)" strokeWidth="10" />
            <path
              d={wire}
              stroke="white"
              opacity=".22"
              transform="translate(-1 -1.5)"
              strokeWidth="6"
            />
            <path
              d={wire}
              stroke="white"
              opacity=".42"
              transform="translate(-1 -2)"
              strokeWidth="2"
            />
            <ellipse fill="#8a4916" cx={plug} cy="62" rx="11" ry="5" />
            <rect x={plug - 8} y="51" width="16" height="12" rx="2" fill="url(#socket-metal)" />
          </g>
        );
      })}
    </svg>
  );
}
