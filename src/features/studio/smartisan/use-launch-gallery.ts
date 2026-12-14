import { useRef, useState, type KeyboardEvent } from "react";
import { launchPages, type ProjectItem } from "@/domain/profile-schema";
import { launchNotes } from "@/domain/smartisan";
import { lidOn } from "./box";
import { leftGrille } from "./t2";

export const launchModes = [
  { id: "interactions", label: "Interactions" },
  { id: "captures", label: "Launch Sites" },
] as const;

export type LaunchMode = (typeof launchModes)[number]["id"];

export const interactions = ["Jianguo", "M1", "T2"] as const;

export type InteractionStudy = (typeof interactions)[number];

export function stepGroupIndex(
  index: number,
  length: number,
  event: KeyboardEvent<HTMLButtonElement>,
): number | null {
  if (event.altKey || event.metaKey || event.ctrlKey || length === 0) return null;
  const offset = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
  if (!offset) return null;
  event.preventDefault();
  return (index + offset + length) % length;
}

export function useLaunchGallery(project: ProjectItem) {
  const modeButtons = useRef<(HTMLButtonElement | null)[]>([]);
  const interactionButtons = useRef<(HTMLButtonElement | null)[]>([]);
  const [mode, setMode] = useState<LaunchMode>("interactions");
  const [interaction, setInteraction] = useState<InteractionStudy>("Jianguo");
  const [unavailable, setUnavailable] = useState(false);
  const [noAudio, setNoAudio] = useState(false);
  const [box, setBox] = useState(lidOn);
  const [lens, setLens] = useState(leftGrille);
  const pages = launchPages(project);
  const [page, setPage] = useState(pages[0]!);

  const interactionDetails = {
    Jianguo: {
      name: "Jianguo",
      origin: "Recreated wave · New piano",
      guide: noAudio ? "Explore all seven colours by touch, mouse or keyboard." : project.summary,
      fallback: "Seven colourful backs rose in a wave on the Jianguo launch page.",
      craftNote: project.craftNote,
      metricBadge: project.metricBadge,
    },
    M1: {
      name: "Smartisan M1",
      origin: "Unboxing · Desktop recording",
      guide: "Open the box, lift the top-right flap, then press Next. Watch the cable.",
      fallback: "The lid lifted to reveal three flaps for the phone, cable and charger.",
      craftNote: launchNotes.box,
      metricBadge: launchNotes.source,
    },
    T2: {
      name: "Smartisan T2",
      origin: "Magnifier · Desktop recording",
      guide: "Slide across the bottom edge to inspect the grilles and charging port.",
      fallback: "A lens revealed the grilles and charging port along the bottom edge.",
      craftNote: launchNotes.lens,
      metricBadge: launchNotes.source,
    },
  }[interaction];

  const current =
    mode === "interactions"
      ? interactionDetails
      : {
          name: page.title,
          origin: "Desktop capture",
          guide: page.note,
          fallback: "The collection covers T2, M1 / M1L and Jianguo Pro.",
          craftNote: launchNotes.captures,
          metricBadge: launchNotes.capturesSource,
        };

  function restoreFocus(target: "mode" | "interaction" = "mode") {
    if (!document.activeElement?.closest(".launch-demo, .jianguo")) return;
    if (target === "interaction" && mode === "interactions") {
      interactionButtons.current[interactions.indexOf(interaction)]?.focus();
      return;
    }
    const modeIndex = launchModes.findIndex((entry) => entry.id === mode);
    modeButtons.current[modeIndex]?.focus();
  }

  function failed() {
    restoreFocus("mode");
    if (mode === "interactions" && interaction === "T2") setLens(leftGrille);
    if (mode === "interactions" && interaction === "M1") setBox(lidOn);
    setUnavailable(true);
  }

  function chooseMode(index: number) {
    const entry = launchModes[index];
    if (!entry) return;
    modeButtons.current[index]?.focus();
    if (mode !== entry.id) {
      setUnavailable(false);
      setMode(entry.id);
    }
  }

  function onModeKeyDown(index: number, event: KeyboardEvent<HTMLButtonElement>) {
    const next = stepGroupIndex(index, launchModes.length, event);
    if (next !== null) chooseMode(next);
  }

  function chooseInteraction(index: number) {
    const name = interactions[index];
    if (!name) return;
    interactionButtons.current[index]?.focus();
    if (interaction !== name) {
      setUnavailable(false);
      setInteraction(name);
    }
  }

  function onInteractionKeyDown(index: number, event: KeyboardEvent<HTMLButtonElement>) {
    const next = stepGroupIndex(index, interactions.length, event);
    if (next !== null) chooseInteraction(next);
  }

  function audioFailed() {
    restoreFocus("interaction");
    setNoAudio(true);
  }

  return {
    mode,
    interaction,
    chooseMode,
    onModeKeyDown,
    bindMode: (index: number, element: HTMLButtonElement | null) => {
      modeButtons.current[index] = element;
    },
    chooseInteraction,
    onInteractionKeyDown,
    bindInteraction: (index: number, element: HTMLButtonElement | null) => {
      interactionButtons.current[index] = element;
    },
    frame: {
      project: {
        ...project,
        name: current.name,
        summary: unavailable ? current.fallback : current.guide,
        craftNote: current.craftNote,
        metricBadge: current.metricBadge,
      },
      origin: current.origin,
      unavailable,
    },
    showCredits: mode === "interactions" && interaction === "Jianguo",
    credits: { piano: project.media!.piano!, playable: !unavailable && !noAudio },
    jianguo: { pianoUnavailable: noAudio, onAudioError: audioFailed, onError: failed },
    m1: { box, change: setBox, onError: failed },
    t2: { position: lens, change: setLens, onError: failed },
    captures: { pages, page, change: setPage, onError: failed },
  };
}
