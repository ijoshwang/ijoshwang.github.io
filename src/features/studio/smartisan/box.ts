// Each recording's filename encodes the three open flaps as bits.
// A separate still shows the box before the lid comes off.
export const lidOn = 8;
const flaps = [
  { part: "phone", bit: 1 },
  { part: "cable", bit: 2 },
  { part: "charger", bit: 4 },
] as const;

export const lidOff = 0;
export function boxView(box: number) {
  const closed = box === lidOn;
  const open = flaps.filter(({ bit }) => box & bit);
  const firstClosed = flaps.find(({ bit }) => !(box & bit));
  const lastOpen = open.at(-1);
  const status = closed
    ? "Lid on"
    : !lastOpen
      ? "Lid off"
      : !firstClosed
        ? "Fully open"
        : open.map(({ part }) => part.charAt(0).toUpperCase() + part.slice(1)).join(" + ");
  const alt = closed
    ? "Closed Smartisan M1 box"
    : lastOpen
      ? "Visible in the box, " + open.map(({ part }) => part).join(", ")
      : "Lid off, all three compartments closed";

  return {
    closed,
    status,
    alt,
    flaps: flaps.map(({ part, bit }) => ({
      part,
      visible: Boolean(box & bit),
      destination: box ^ bit,
    })),
    previousBox: closed ? null : lastOpen ? box ^ lastOpen.bit : lidOn,
    nextBox: closed ? lidOff : firstClosed ? box | firstClosed.bit : null,
  };
}

export function boxImage(box: number, from: number | null) {
  const recording = from === null ? "box-" + box : "move-" + from + "-" + box;
  return "/work/phone-launch/" + recording + ".webp";
}
