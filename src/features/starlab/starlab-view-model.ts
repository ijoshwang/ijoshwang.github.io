import type { Profile, MomentId, StarLabMoment, StarLabAgentId } from "@/domain/profile-schema";

export interface DayState {
  moments: readonly StarLabMoment[];
  index: number;
  status: "idle" | "selected" | "playing" | "paused" | "still";
}

export function createDay(moments: readonly StarLabMoment[]): DayState {
  return { moments, index: 0, status: "idle" };
}

export type DayAction =
  | { type: "select"; id: MomentId }
  | { type: "choose"; agentId: StarLabAgentId }
  | { type: "watch" | "settled" | "advance" | "toggle" | "stop" };

export function reduceDay(state: DayState, action: DayAction): DayState {
  const last = state.index === state.moments.length - 1;
  switch (action.type) {
    case "choose": {
      const index = state.moments.findIndex(({ agentId }) => agentId === action.agentId);
      return { ...state, index, status: "selected" };
    }
    case "watch":
      return { ...state, status: "playing" };
    case "select": {
      const index = state.moments.findIndex(({ id }) => id === action.id);
      return { ...state, index, status: "selected" };
    }
    case "settled":
      return state.status === "idle" ? { ...state, status: "playing" } : state;
    case "stop":
      return state.status === "idle" || state.status === "still"
        ? state
        : { ...state, status: "still" };
    case "advance":
      if (state.status !== "playing") return state;
      return last ? { ...state, status: "still" } : { ...state, index: state.index + 1 };
    case "toggle":
      if (state.status === "playing") return { ...state, status: "paused" };
      return {
        ...state,
        index: last && state.status !== "paused" ? 0 : state.index,
        status: "playing",
      };
    default:
      return state;
  }
}

export function dayView({ moments, index, status }: DayState) {
  const moment = moments[index]!;
  const notes = moments.slice(0, index + 1).map(({ id, note, agentId, chats }) => ({
    id,
    note,
    author: chats.length > 1 ? null : agentId,
    tag:
      id === moment.id
        ? "Saved"
        : moment.reads.includes(id)
          ? moment.chats.length > 1
            ? "Used by both"
            : "Used"
          : "",
  }));
  const control =
    status === "playing"
      ? "Pause"
      : index === moments.length - 1 && status !== "paused"
        ? "Replay"
        : "Play";
  return { moment, notes, control } as const;
}

export function exampleFiles(starlab: Profile["starlab"]) {
  return starlab.workspaces.flatMap(({ examples }) =>
    examples.map((file) => ({
      ...file,
      hash: "#example-" + file.path.replace(".md", "").replace("/", "-"),
    })),
  );
}
