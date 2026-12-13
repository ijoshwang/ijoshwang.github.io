import { useLayoutEffect, useRef, type RefObject } from "react";
import type { StarLabMoment } from "@/domain/profile-schema";
import type { DayState } from "./starlab-view-model";
import styles from "./day.module.css";

export function useDayMotion(
  panel: RefObject<HTMLDivElement | null>,
  moment: StarLabMoment,
  status: DayState["status"],
) {
  const animations = useRef<Animation[]>([]);
  const mode =
    status === "playing" || status === "paused" ? "play" : status === "selected" ? "jump" : "still";

  useLayoutEffect(() => {
    const node = panel.current;
    if (
      !node ||
      mode === "still" ||
      !node.animate ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return undefined;
    const deck = node.querySelector<HTMLElement>(`.${styles.transfers}`)!;
    const box = deck.getBoundingClientRect();
    if (box.top >= innerHeight || box.bottom <= 0) return undefined;
    const group = animateExchange(node, deck, box, moment);
    if (mode === "jump") group.forEach((animation) => (animation.playbackRate = 1.65));
    animations.current = group;
    return () => {
      group.forEach((animation) => animation.cancel());
      deck.replaceChildren();
      animations.current = [];
    };
  }, [panel, moment, mode]);

  useLayoutEffect(() => {
    for (const animation of animations.current) {
      if (status === "paused" && animation.playState === "running") animation.pause();
      if (status === "playing" && animation.playState === "paused") animation.play();
    }
  }, [status]);
}

function animateExchange(
  node: HTMLElement,
  deck: HTMLElement,
  box: DOMRect,
  moment: StarLabMoment,
) {
  const animations: Animation[] = [];
  const cards = new Map(
    Array.from(node.querySelectorAll<HTMLElement>("[data-note]"), (card) => [
      card.dataset.note,
      card,
    ]),
  );
  const chats = node.querySelectorAll<HTMLOListElement>(`.${styles.note}`);
  const parallel = chats.length === 2;
  // Both chats can read one note. Measure all endpoints before appending
  // copies or starting motion, otherwise each read can force another layout.
  const bounds = new Map<Element, DOMRect>();
  for (const endpoint of node.querySelectorAll(`[data-note], .${styles.bubble}`)) {
    bounds.set(endpoint, endpoint.getBoundingClientRect());
  }

  function send(
    card: HTMLElement,
    bubble: Element,
    direction: "read" | "save",
    delay: number,
    project?: string,
  ) {
    const read = direction === "read";
    const token = document.createElement("span");
    token.className = styles.flyingNote!;
    token.dataset.direction = direction;
    token.textContent = project ? `${project} ready` : card.querySelector("strong")!.textContent;
    const path = notePath(box, bounds.get(card)!, bounds.get(bubble)!, read);
    deck.append(token);
    const duration = read ? 710 : 790;
    const flight = token.animate(path, { delay, duration, fill: "both", easing: "ease-in-out" });
    flight.onfinish = () => token.remove();
    animations.push(flight);
    if (!read && (!parallel || project === moment.chats.at(-1)?.project)) {
      animations.push(
        card.animate(
          [
            { opacity: 0, transform: "scale(.94)" },
            { opacity: 1, transform: "scale(1.035)", offset: 0.68 },
            { opacity: 1, transform: "none" },
          ],
          { delay: delay + duration - 120, duration: 300, fill: "backwards" },
        ),
      );
    }
  }

  chats.forEach((chat, i) => {
    const rows = Array.from(chat.querySelectorAll<HTMLElement>("[data-turn]"));
    const replyAt = parallel ? 1820 + i * 730 : moment.id === "journal" ? 2240 : 3100;
    const response = chat.querySelector(`[data-turn="reply"] .${styles.bubble}`)!;
    moment.reads.forEach((source, n) => {
      send(
        cards.get(source)!,
        response,
        "read",
        replyAt - 770 - (moment.reads.length - 1 - n) * 435,
      );
    });
    const savePrompt = moment.id === "brief" || moment.id === "console";
    const from = savePrompt
      ? chat.querySelector(`[data-turn="prompt"] .${styles.bubble}`)!
      : response;
    const saveAt = parallel
      ? 3370 + i * 780
      : savePrompt
        ? moment.id === "brief"
          ? 2310
          : 3460
        : replyAt + 760;
    send(cards.get(moment.id)!, from, "save", saveAt, moment.chats[i]?.project);
    const times = parallel
      ? [50 + i * 540, replyAt]
      : moment.id === "journal"
        ? [40, replyAt, 3800]
        : [40, 1550, replyAt];
    rows.forEach((row, n) => {
      const delay = times[n]!;
      if (n > 0) {
        const typing = row.querySelector(`.${styles.typing}`)!;
        animations.push(
          typing.animate(
            [
              { opacity: 0 },
              { opacity: 1, offset: 0.16 },
              { opacity: 1, offset: 0.8 },
              { opacity: 0 },
            ],
            { delay: delay - 640, duration: 640 },
          ),
        );
      }
      const bubble = row.querySelector(`.${styles.bubble}`)!;
      animations.push(
        bubble.animate(
          [
            { opacity: 0, transform: "translateY(9px) scale(.94)" },
            { opacity: 1, transform: "scale(1.012)", offset: 0.72 },
            { opacity: 1, transform: "none" },
          ],
          { delay, duration: 335, fill: "backwards", easing: "ease-out" },
        ),
      );
    });
  });
  return animations;
}

// Move a separate text copy between the note and the nearest edge of the message.
function notePath(panel: DOMRect, note: DOMRect, bubble: DOMRect, read: boolean) {
  const stacked = note.top >= bubble.bottom;
  const from = {
    x: stacked ? note.left + note.width / 2 : note.left - 54,
    y: stacked ? note.top - 10 : note.top + note.height / 2,
  };
  const to = {
    x: bubble.left + bubble.width * (stacked ? 0.5 : 0.84),
    y: bubble.top + bubble.height * (stacked ? 0.86 : 0.48),
  };
  function frame(offset: number, scale: number, opacity: number, curve = 0) {
    const t = read ? offset : 1 - offset;
    const x = from.x + (to.x - from.x) * t - panel.left + (stacked ? curve : 0);
    const y = from.y + (to.y - from.y) * t - panel.top + (stacked ? 0 : curve);
    return {
      offset,
      opacity,
      transform: `translate(${x}px, ${y}px) translate(-50%,-50%) scale(${scale})`,
    };
  }
  return [
    frame(0, 0.56, 0),
    frame(0.2, 0.92, 1, -15),
    frame(0.52, 1, 1, -29),
    frame(0.82, 0.95, 1, -14),
    frame(1, 0.58, 0),
  ];
}
