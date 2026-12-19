export type Drawing = Record<string, string | number>;
/** Position runs from 0 (Codex) through 4 (StarLab), including fractional transitions. */
export function expressiveFrame(position: number, phone: boolean): Record<string, Drawing>;
