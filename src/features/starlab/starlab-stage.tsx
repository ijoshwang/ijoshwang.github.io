"use client";

import { motionPreference } from "../motion";
import { useReducer, useRef } from "react";
import { BatteryFull, CheckCheck, Pause, Play, RotateCcw, Signal } from "lucide-react";
import type {
  MomentId,
  Profile,
  ScriptedChat,
  StarLabAgentId,
  StarLabMoment,
} from "@/domain/profile-schema";
import { createDay, dayView, reduceDay } from "./starlab-view-model";
import { AgentArt, ClayIcon, sprites } from "./starlab-art";
import { useDayPlayback } from "./use-day-playback";
import { useDayMotion } from "./use-day-motion";
import { Architecture } from "./architecture";
import styles from "./day.module.css";

type StarLab = Profile["starlab"];

export function StarLabStage({ starlab }: { starlab: StarLab }) {
  const [day, dispatch] = useReducer(reduceDay, starlab.moments, createDay);
  const { moment, notes, control } = dayView(day);
  const stage = useRef<HTMLElement>(null);
  useDayPlayback(stage, moment.id, day.status, dispatch);
  const panel = useRef<HTMLDivElement>(null);
  useDayMotion(panel, moment, day.status);
  const name = (id: StarLabAgentId) => starlab.agentChips.find((agent) => agent.id === id)!.name;
  const playback = useRef<HTMLButtonElement>(null);
  const selectedTime = useRef<HTMLButtonElement>(null);

  function watch() {
    stage.current?.scrollIntoView({ behavior: "instant", block: "start" });
    if (motionPreference().matches) {
      dispatch({ type: "select", id: moment.id });
      selectedTime.current?.focus({ preventScroll: true });
    } else {
      dispatch({ type: "watch" });
      playback.current?.focus({ preventScroll: true });
    }
  }

  const ControlIcon = { Play, Pause, Replay: RotateCcw }[control];

  return (
    <>
      <Architecture
        starlab={starlab}
        moment={moment}
        initial={day.status === "idle"}
        choose={(agentId) => dispatch({ type: "choose", agentId })}
        watch={watch}
      />
      <section
        ref={stage}
        id="day"
        className={styles.day}
        aria-labelledby="day-title"
        aria-describedby="day-description"
      >
        <div className={styles.storyHead}>
          <h3 id="day-title">{starlab.dayTitle}</h3>
          <button
            ref={playback}
            className={styles.playDay}
            type="button"
            aria-pressed={control === "Pause"}
            aria-label={control === "Pause" ? "Pause day playback" : `${control} the day`}
            onClick={() => dispatch({ type: "toggle" })}
          >
            <ControlIcon
              aria-hidden="true"
              size={15}
              fill={control === "Replay" ? "none" : "currentColor"}
            />
            {control}
          </button>
        </div>
        <div className={styles.storyLayout}>
          <div className={styles.rail} role="group" aria-label="Moments in the illustrated day">
            {starlab.moments.map(({ id, time, title, tab, agentId, chats }) => {
              const label = chats.length === 2 ? "Two separate chats" : name(agentId);
              return (
                <button
                  key={id}
                  ref={moment.id === id ? selectedTime : null}
                  type="button"
                  aria-label={`${time} · ${tab} · ${title} · ${label}`}
                  aria-pressed={moment.id === id}
                  onClick={() => dispatch({ type: "select", id })}
                >
                  <time dateTime={time}>{time}</time>
                  <i aria-hidden="true" />
                  <span className={styles.reading}>
                    <b>{title}</b>
                    <small>{label}</small>
                  </span>
                  <span className={styles.shortTitle}>{tab}</span>
                </button>
              );
            })}
          </div>
          <div
            ref={panel}
            className={styles.panel}
            onPointerDown={() => dispatch({ type: "stop" })}
          >
            <div className={styles.transfers} aria-hidden="true" />
            <div
              aria-live={control === "Pause" ? "off" : "polite"}
              aria-atomic="true"
              className={styles.chatSpace}
            >
              {moment.chats.length === 2 ? (
                <div className={styles.buildWindows}>
                  {moment.chats.map((chat) => (
                    <section
                      key={chat.agentId}
                      className={styles.buildWindow}
                      data-agent={chat.agentId}
                      aria-label={`${name(chat.agentId)} session for ${chat.project}`}
                    >
                      <header>
                        <AgentArt id={chat.agentId} className={styles.companion} />
                        <b>{name(chat.agentId)}</b>
                        <span>{chat.project}</span>
                        <time dateTime={moment.time}>Demo · {moment.time}</time>
                      </header>
                      <Messages chat={chat} agent={name(chat.agentId)} moment={moment.id} />
                    </section>
                  ))}
                </div>
              ) : (
                <Phone moment={moment} agent={name(moment.agentId)} />
              )}
            </div>
            <section className={styles.memoryBank} aria-labelledby="bank-title">
              <div className={styles.memoryHead}>
                <ClayIcon index={sprites.memory} className={styles.clay} />
                <h4 id="bank-title">My StarLab</h4>
              </div>
              <div className={styles.memoryStack}>
                {notes.map(({ id, note, author, tag }) => (
                  <div key={id} className={styles.memo} data-note={id} data-status={tag}>
                    <span className={styles.memoSource}>
                      {author ? name(author) : starlab.name}
                    </span>
                    <strong>{note}</strong>
                    {tag && <span className={styles.memoTag}>{tag}</span>}
                  </div>
                ))}
                {notes.length < 3 && (
                  <div className={styles.bankHint}>
                    <div>
                      <AgentArt id="codex" className={styles.companion} />
                      <AgentArt id="gemini" className={styles.companion} />
                      <AgentArt id="shopping-agent" className={styles.companion} />
                    </div>
                    <p>My notes stay here when I switch agents.</p>
                  </div>
                )}
              </div>
            </section>
          </div>
        </div>
        <div className={styles.dayProgress} aria-hidden="true">
          <span style={{ transform: `scaleX(${notes.length / day.moments.length})` }} />
        </div>
        <p id="day-description" className={styles.description}>
          {starlab.dayDescription}
        </p>
      </section>
    </>
  );
}

function Phone({ moment, agent }: { moment: StarLabMoment; agent: string }) {
  return (
    <div className={styles.phone}>
      <div aria-hidden="true" className={styles.systembar}>
        <b>{moment.time}</b>
        <span />
        <div>
          <Signal />
          <BatteryFull />
        </div>
      </div>
      <div className={styles.sender}>
        <AgentArt id={moment.agentId} className={styles.senderArt} />
        <b>{agent}</b>
        <span className={styles.demoMark}>Demo</span>
      </div>
      <Messages chat={moment.chats[0]!} agent={agent} moment={moment.id} />
    </div>
  );
}

function Messages({
  chat,
  agent,
  moment,
}: {
  chat: ScriptedChat;
  agent: string;
  moment: MomentId;
}) {
  const turns = ["greeting", "prompt", "reply", "followUp"] as const;
  return (
    <ol className={styles.note} aria-label={`Josh’s chat with ${agent}`}>
      {turns.map((turn) => {
        const message = chat[turn];
        if (!message) return null;
        const mine = turn === "prompt";
        const sticker = turn === "greeting" || (moment === "journal" && turn === "reply");
        return (
          <li
            key={turn}
            className={`${styles.chatRow} ${mine ? styles.mine : ""}`}
            data-turn={turn}
          >
            <div className={styles.bubble}>
              {sticker && (
                <span className={styles.chatArt} aria-hidden="true">
                  {moment === "cart" ? (
                    <span className={styles.groceries} />
                  ) : (
                    <ClayIcon
                      index={
                        moment === "brief"
                          ? sprites.schedules
                          : moment === "console"
                            ? sprites.guardrails
                            : sprites.evals
                      }
                      className={styles.clay}
                    />
                  )}
                </span>
              )}
              <div>
                {mine ? (
                  <b>
                    Josh <CheckCheck aria-hidden="true" />
                  </b>
                ) : (
                  <span className="sr-only">{agent}&nbsp;</span>
                )}
                <span>{message}</span>
              </div>
            </div>
            <span aria-hidden="true" className={styles.typing} />
          </li>
        );
      })}
    </ol>
  );
}
