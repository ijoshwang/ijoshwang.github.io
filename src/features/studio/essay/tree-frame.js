const midLayout = (n) =>
  n
    ? {
        left: 6,
        right: 260,
        top: 32,
        bottom: 364,
        xx: 78,
        zz: 209,
        seed: 78,
        first: 130,
        start: 185,
        second: 244,
        last: 308,
        card: 29,
        q: 113,
        res: 79,
        pw: 111,
        fs: 12.05,
        small: 10.5,
        fx: 321,
        fy: 201,
        scale: 0.415,
        ty: 85,
      }
    : {
        left: 192,
        right: 615,
        top: 39,
        bottom: 425,
        xx: 312,
        zz: 518,
        seed: 91,
        first: 149,
        start: 213,
        second: 278,
        last: 355,
        card: 38,
        q: 162,
        res: 130,
        pw: 164,
        fs: 17.4,
        small: 15,
        fx: 750,
        fy: 250,
        scale: 0.99,
        ty: 106,
      };
// Interpolate the thought bubble, paths and folder across all five stages.

const mix = (a, b, t) => a + (b - a) * t;
const smooth = (x, l = 0, r = 1) => {
  const v = Math.min(1, Math.max(0, (x - l) / (r - l)));
  return v * v * (3 - 2 * v);
};
const layout = (n) =>
  n
    ? {
        w: 374,
        h: 504,
        x: 108,
        y: 247,
        fy: 247,
        fx: 300,
        sy: 52,
        rows: [110, 170, 230, 291, 349],
        widths: [144, 154, 146, 154],
        sw: 109,
        card: 30,
        fs: 13.1,
        ss: 11.8,
        case: 0.536,
        left: 9,
        right: 365,
        top: 12,
        bottom: 396,
        drift: 33,
        finalX: 84,
        finalW: 142,
        finalH: 96,
      }
    : {
        w: 880,
        h: 488,
        x: 387,
        y: 234,
        fy: 234,
        fx: 748,
        sy: 69,
        rows: [130, 202, 274, 346, 418],
        widths: [213, 229, 277, 282],
        sw: 207,
        card: 38,
        fs: 18.25,
        ss: 16,
        case: 1,
        left: 200,
        right: 863,
        top: 17,
        bottom: 469,
        drift: 50,
        finalX: 328,
        finalW: 237,
        finalH: 130,
      };
const tr = (x, y, k = 1, r = 0) =>
  "translate(" + x + " " + y + ") rotate(" + r + ") scale(" + k + ")";
const show = (opacity, transform) => ({
  opacity,
  visibility: opacity > 0 ? "visible" : "hidden",
  ...(transform ? { transform } : {}),
});
// Each edge of the scalloped cloud is a sequence of unequal, shallow arcs.
function outline(X, Y, W, H) {
  const radius = Math.min(H * 0.245, W * 0.14);
  const start = [X + radius, Y + 10],
    right = X + W,
    bottom = Y + H;
  let d = "M" + start.join(" ");
  const side = (x, y, dx, dy, count, a) => {
    for (let i = 0; i < count; i++) {
      const f = i / count,
        g = (i + 1) / count;
      const u = a * (i % 2 ? 0.9 : 1.09),
        nx = dy ? Math.sign(dy) : 0,
        ny = dx ? -Math.sign(dx) : 0;
      const pt = (m, h = 0) => [x + dx * m + u * nx * h, y + dy * m + u * ny * h].join(" ");
      d += "C" + pt(f + 0.19 / count, 0.9) + " " + pt(g - 0.23 / count, 1.08) + " " + pt(g);
    }
  };
  const amp = Math.min(H / 13, W / 17, 16);
  side(X + radius, Y + 10, W - 2 * radius, 0, 5, amp);
  d += "Q" + (right - 4) + " " + (Y - 1) + " " + (right - 10) + " " + (Y + radius);
  side(right - 10, Y + radius, 0, H - 2 * radius, 4, amp);
  d += "Q" + (right - 1) + " " + (bottom - 1) + " " + (right - radius) + " " + (bottom - 10);
  side(right - radius, bottom - 10, -W + 2 * radius, 0, 5, amp);
  d += "Q" + (X + 1) + " " + (bottom - 1) + " " + (X + 10) + " " + (bottom - radius);
  side(X + 10, bottom - radius, 0, -H + 2 * radius, 4, amp);
  return d + "Q" + (X + 1) + " " + (Y + 1) + " " + start.join(" ") + "Z";
}
function frame(p, n) {
  const g = layout(n),
    { x, y, fx, fy, rows, sy } = g;
  const t = (l, r) => smooth(p, l, r),
    out = (l, r) => 1 - t(l, r);
  const state = {};
  const m = midLayout(n);
  const clear1 = t(0.36, 0.87),
    clear2 = t(1.32, 1.92),
    clear3 = t(2.26, 2.82);
  const narrow = t(0.52, 0.92);
  const top = mix(g.top, m.top, clear1) + clear2 * (m.ty - m.top);
  const bottom = mix(g.bottom, m.bottom, clear1);
  const lx = mix(mix(g.left, m.left, narrow), g.finalX - g.finalW / 2, clear3);
  const rx = mix(mix(g.right, m.right, narrow), g.finalX + g.finalW / 2, clear3);
  const ty = mix(top, y - g.finalH / 2, clear3),
    by = mix(bottom, y + g.finalH / 2, clear3);
  const d = outline(lx, ty, rx - lx, by - ty);
  state.cloud = { d };
  state.shadow = { d };
  const lift = n ? clear1 * 23 + clear3 * 35 : clear3 * 29;
  const cx = n ? 56 : 96,
    cy = (n ? 456 : 344) - lift;
  state.actor = show(1, tr(cx, cy));
  state.worried = show(out(0.76, 0.875), tr(0, 0, 1 - 0.075 * t(0.57, 0.78)));
  state.focused = show(t(0.79, 0.93));
  state.relaxed = show(t(2.68, 2.99));
  const dotfrom = n ? [57, cy - 45] : [99, cy - 81];
  const dotto = n ? [mix(131, 75, clear3), by + 15] : [lx, mix(161, 227, clear3)];
  [0.18, 0.47, 0.8].forEach((a, i) => {
    const b = Math.sin(Math.PI * a);
    state["tail" + i] = {
      cx: mix(dotfrom[0], dotto[0], a) - (n ? 2 * b : 9 * b),
      cy: mix(dotfrom[1], dotto[1], a) - (n ? 0 : 5 * b),
      r: (n ? [2.7, 4.4, 6.25] : [4.4, 7.4, 10.8])[i],
    };
  });
  state.flow = show(1);
  const tip = mix(sy, m.seed, narrow) + clear2 * (m.ty - m.top);
  state.seed = show(1, tr(mix(mix(x, m.xx, narrow), g.finalX, clear3), mix(tip, y, clear3)));
  state.idea = show(out(2.29, 2.44));
  state.question = show(t(2.44, 2.61));
  const vanish = (key, a, b) => {
    const u = t(a, b);
    state["out" + key] = show(1 - smooth(u, 0, 0.48), tr(-10 * u, 0));
    state["tag" + key] = show(1 - smooth(u, 0.12, 0.4));
    state["line" + key] = {
      ...show(1 - smooth(u, 0.57, 1)),
      "stroke-dashoffset": smooth(u, 0.16, 0.86),
    };
    state["choice" + key] = show(
      1 - smooth(u, 0.46, 0.97),
      tr(x, rows[key], 1 - 0.22 * smooth(u, 0.41, 1)),
    );
  };
  vanish(3, 0.02, 0.39);
  vanish(2, 0.29, 0.68);
  vanish(0, 1, 1.86);
  vanish(1, 2, 2.36);
  state.base = show(out(0.0, 0.22));
  state.loopEnd = show(out(0.25, 0.45));
  state.lastLink = show(out(0.28, 0.49));
  state.next = show(out(2.04, 2.25));
  state.old = show(out(0.6, 0.68));
  state.oldTag = state.oldDown = state.old;
  state.current = show(t(0.68, 0.76));
  state.currentTag = state.current;
  const old = out(0.45, 0.585);
  state.work = show(old);
  const sx = mix(x, m.xx, narrow);
  const rim = mix(g.card, m.card, narrow) / 2;
  const secondEnd = mix(rows[1], m.second, narrow) - rim - 2;
  state.stem = {
    ...show(out(2.12, 2.26)),
    d: "M" + sx + " " + (tip + (n ? 13 : 17)) + "V" + secondEnd,
  };
  state.introTip = show(out(1.27, 1.55), tr(sx, mix(rows[0], m.first, narrow) - rim - 2));
  state.stemEnd = show(out(2.1, 2.21), tr(sx, secondEnd));
  state.next = show(out(0.4, 0.54));
  state.beforeBot = show(1);
  state.bot = show(0);
  state.current = show(0);
  state.currentTag = show(0);
  for (const i of [0, 1]) {
    state["line" + i] = show(old);
    state["out" + i] = show(old);
    const stop = i ? out(2.09, 2.32) : out(1.24, 1.61);
    state["choice" + i] = show(
      stop,
      tr(mix(x, m.xx, narrow), mix(rows[i], i ? m.second : m.first, narrow)),
    );
  }
  state.old = state.oldTag = state.oldDown = show(out(0.545, 0.585));
  state.oldOne = state.oldZero = show(p < 0.58 ? 1 : 0);
  state.newOne = state.newZero = show(p >= 0.58 ? 1 : 0);
  state.early = show(t(0.82, 0.96) * out(1.16, 1.48));
  state.task = show(t(0.82, 0.96) * out(2.02, 2.23));
  state.casual = show(t(0.82, 0.96) * out(1.44, 1.54));
  state.simple = show(t(1.54, 1.69) * out(2.02, 2.17));
  state.direct = show(t(0.8, 0.96) * out(1.44, 1.54));
  state.relay = show(t(1.54, 1.69) * out(2.02, 2.2));
  state.once = show(t(1.7, 1.92) * out(2.04, 2.28));
  const via = t(1.17, 1.61) * out(2.2, 2.49);
  state.contact = show(t(0.87, 0.99) * out(2.06, 2.23) * (out(1.2, 1.4) + t(1.74, 1.93)));
  state.workLabel = show(out(1.4, 1.52));
  state.dotLabel = show(t(1.52, 1.75));
  state.dotWindow = show(
    t(1.55, 1.85) * out(2.06, 2.27),
    tr(m.fx, m.start + (n ? -24 : -49) + out(1.36, 1.8) * -12, n ? 0.48 : 1),
  );
  const travel = t(2.13, 2.91),
    arc = Math.sin(Math.PI * travel);
  const start = m.last,
    end = fy - g.case * 47;
  state.transfer = show(
    t(0.81, 0.97),
    tr(
      mix(m.xx, fx, travel),
      mix(start, end, travel) - (n ? 124 : 157) * arc,
      mix(1, n ? 0.82 : 1, travel),
      -8 * arc,
    ),
  );
  state.project = show(p < 2.58 ? 1 : 0);
  state.saved = show(p >= 2.58 ? 1 : 0);
  state.path = show(t(2.19, 2.41) * out(2.71, 2.97));
  // Central is created once and stays in place. My dot occupies its own conversation.
  const intro = t(0.78, 0.97),
    flScale = m.scale * (1 - 0.15 * via);
  const fY = mix(m.fy, fy, clear3) + (n ? 82 : 79) * via;
  const fc = mix(flScale, g.case, clear3);
  const fX = mix(m.fx, fx, clear3);
  state.filing = show(intro * (1 - 0.63 * via), tr(fX, fY + (1 - intro) * 24, fc));
  state.front = state.filing;
  state.originName = show(
    intro * out(3.1, 3.34) * (1 - 0.45 * via),
    tr(fX, fY + fc * 102 + (n ? 18 : 28)),
  );
  state.newThread = show(1 - t(2.32, 2.57));
  state.file = show(t(2.89, 2.975));
  state.straight = { ...show(t(2.7, 2.87)), "stroke-dashoffset": out(2.65, 2.93) };
  state.pointer = show(t(2.87, 2.95));
  state.open = show(t(2.75, 2.93));
  state.local = show(out(3.44, 3.5));
  state.lab = show(t(3.5, 3.56));
  const tabs = t(3.03, 3.91);
  state.rules = show(smooth(tabs, 0, 0.28), tr(0, -34 * tabs));
  state.skills = show(smooth(tabs, 0, 0.28), tr(0, -65 * tabs));
  state.tabs1 = show(smooth(tabs, 0.75, 0.96));
  state.tabs2 = show(smooth(tabs, 0.81, 0.99));
  state.star = show(t(3.34, 3.84), tr(0, 0, 0.7 + 0.3 * tabs, 30 * (tabs - 1)));
  state.marks = show(out(3.16, 3.48));
  const load = [0.32, 0.625, 1.55, 2.25].filter((v) => v <= p).length;
  state.numbers = show(1, tr(0, -lift));
  for (let i = 0; i <= 4; i++) state["load" + i] = show(load === i ? 1 : 0);
  return state;
}

// Keep the expression on the same timeline as the tree.
const folderTransform = (x, y, k = 1) => "translate(" + x + " " + y + ") scale(" + k + ")";
const round = (x) => Number(x.toFixed(3));
function placeCentral(p, box, indexed) {
  const ease = (a, b) => {
    const u = Math.max(0, Math.min(1, (p - a) / (b - a)));
    return u * u * (3 - 2 * u);
  };
  const via = ease(1.17, 1.61) * (1 - ease(2.2, 2.49));
  const index = ease(2.26, 2.82);
  const x = mix(box.x, indexed.fx, index);
  const y = mix(box.y, indexed.fy, index) + box.drop * via + 24 * (1 - ease(0.78, 0.97));
  const scale = mix(box.scale * (1 - 0.15 * via), indexed.case, index);
  const folder = folderTransform(x, y, scale);
  const label = folderTransform(x + 4 * scale, y + 42 * scale, 0.94 - 0.09 * via);
  const dot = folderTransform(
    box.x,
    box.start - box.dotLift - 12 * (1 - ease(1.36, 1.8)),
    (110 * box.scale) / 109,
  );
  return { filing: folder, front: folder, originName: label, dotWindow: dot };
}
const earlyFolder = {
  wide: { x: 754, y: 240, scale: 0.72, start: 213, gap: 6, dotLift: 34, drop: 63, font: 24 },
  narrow: { x: 321, y: 201, scale: 0.415, start: 185, gap: 3, dotLift: 18, drop: 82, font: 27 },
};
export function expressiveFrame(p, phone) {
  const state = frame(p, phone);
  const poses = placeCentral(p, phone ? earlyFolder.narrow : earlyFolder.wide, layout(phone));
  for (const key in poses) state[key].transform = poses[key];
  const ease = (a, b) => {
    const t = Math.max(0, Math.min(1, (p - a) / (b - a)));
    return t * t * (3 - 2 * t);
  };
  const progress = [ease(0.28, 0.91), ease(1.38, 1.92), ease(2.4, 2.97), ease(3.33, 3.9)];
  const key = (...values) =>
    progress.reduce((total, t, i) => total + (values[i + 1] - values[i]) * t, values[0]);

  const z = phone ? 0.76 : 0.94;
  const left = phone ? 68 : 89;
  const top = phone ? 462 - 22 * ease(0.35, 0.87) - 36 * ease(2.3, 2.86) : 294;
  if (phone) {
    // Follow the disappearing branches while leaving room for the folder’s arc.
    const y = key(0, 18, 70, 132, 132);
    state.viewport = { viewBox: `0 ${round(y)} 374 ${round(top + 42 - y)}` };
  }
  state.actor = { transform: "translate(" + left + " " + top + ") scale(" + z + ")" };
  state.numbers = {
    transform: phone ? "translate(222 " + top + ") scale(.92)" : "translate(89 363)",
  };
  const dotGap = 1 - ease(0.36, 0.87);
  const points = phone
    ? [
        [72 + 16 * dotGap, top - 39 + dotGap * 6],
        [88 + 16 * dotGap, top - 52 + dotGap * 9],
        [107 + 16 * dotGap, top - 61 + dotGap * 10],
      ]
    : [
        [108, 239],
        [131, 211],
        [164, 181],
      ];
  const change = ease(2.26, 2.82);
  points.forEach(([x, y], i) => {
    state["tail" + i] = {
      cx: round(mix(x, (phone ? [70, 72, 78] : [114, 140, 175])[i], change)),
      cy: round(mix(y, (phone ? [363, 341, 317] : [247, 231, 226])[i], change)),
      r: (phone ? [2.4, 4, 6] : [3.2, 5.8, 8.8])[i],
    };
  });
  // Codex looks between the two routes. The glance tracks the disappearing branches.
  const unsure = 1 - progress[0],
    delight = ease(2.61, 2.96),
    pride = progress[3];
  const glance = 1.35 - 2.85 * ease(0.02, 0.26) + 1.5 * ease(0.33, 0.85);
  const choosing = 1 - ease(0.28, 0.72);
  const twinkle = ease(3.49, 3.91);
  state.head = { transform: "rotate(" + round(-5 - 7 * pride) + ")" };
  state.choice = {
    opacity: round(choosing),
    transform: "translate(0 " + round(4 * (1 - choosing)) + ")",
  };
  state.spark = {
    opacity: round(twinkle),
    transform: "translate(34 -25) scale(" + round(0.6 + 0.4 * twinkle) + ")",
  };
  state.whites = { opacity: round(unsure) };
  const lid = (x) => {
    const cx = mix(x, x < 0 ? -2 : 18, delight) + glance;
    const half = mix(1.95, 4, delight) + 0.22 * unsure;
    const y = mix(1.55, 3, delight) - 3 * pride - 1.15 * unsure;
    const arch = mix(-3.65, -14 / 3, delight) + (22 / 3) * pride;
    const lower = mix(3.65, -14 / 3, delight) + (22 / 3) * pride;
    const u = mix(1.95, 4 / 3, delight) + 0.22 * unsure;
    const point = (dx, dy) => round(cx + dx) + " " + round(y + dy);
    return (
      "M" +
      point(-half, 0) +
      "C" +
      point(-u, arch) +
      " " +
      point(u, arch) +
      " " +
      point(half, 0) +
      "C" +
      point(u, lower) +
      " " +
      point(-u, lower) +
      " " +
      point(-half, 0) +
      "Z"
    );
  };
  state.eyes = {
    d: lid(-1.8) + lid(18.2),
    "stroke-width": round(mix(0.54, 2.05, delight)),
    fill: unsure > 0.5 ? "#70432e" : "#895844",
  };
  state.brows = {
    d:
      "M" +
      round(-6 - pride) +
      " " +
      round(key(-6, -4.4, -5, -6, -5)) +
      "Q" +
      round(-2 - pride) +
      " " +
      round(key(-9, -5.7, -6.2, -7, -8)) +
      " " +
      round(2 - pride) +
      " " +
      round(key(-6, -5.4, -5, -6, -6)) +
      "M" +
      round(14 + unsure + pride) +
      " " +
      round(key(-6, -5.4, -5, -6, -5)) +
      "Q18 " +
      round(key(-8, -6.6, -6.2, -7, -6)) +
      " " +
      round(22 - pride) +
      " " +
      round(key(-5, -4.8, -5, -6, -5)),
    opacity: round(key(1, 0.84, 0.42, 0, 1)),
    "stroke-width": round(1.9 - 0.25 * unsure - 0.3 * pride),
  };
  // Keep the same landmarks at Central and my dot. Index opens into a broad
  // smile. The final expression closes the mouth and raises just one corner.
  const joy = delight - pride;
  const leftX = key(5, 5.1, 5.15, 2, 3),
    rightX = key(13, 11.5, 11.45, 14, 15);
  const leftY = key(10, 8.5, 7.9, 6, 7),
    rightY = key(7, 8.4, 7.4, 6, 4);
  const midX = key(9, 8.3, 8.3, 8, 11),
    midY = key(8, 7.9, 9.5, 8, 11);
  const pt = (x, y) => round(x) + " " + round(y);
  const begin = "M" + pt(leftX, leftY);
  const upper = "Q" + pt(midX, midY) + " " + pt(rightX, rightY);
  const lip = (x, y, cx, cy) =>
    pt(mix((x + 2 * midX) / 3, cx, joy), mix((y + 2 * midY) / 3, cy, joy));
  const lower =
    "C" +
    lip(rightX, rightY, 13, 15) +
    " " +
    lip(leftX, leftY, 4, 15) +
    " " +
    pt(leftX, leftY) +
    "Z";
  const split =
    "Q" +
    pt(mix(6.7, 7, unsure), mix(8.2, 6, unsure)) +
    " " +
    pt(mix(8.3, 9, unsure), mix(8.175, 8, unsure)) +
    "Q" +
    pt(mix(9.9, 11, unsure), mix(8.15, 10, unsure)) +
    " " +
    pt(rightX, rightY);
  state.mouth = {
    d: begin + (unsure > 0 ? split : upper) + (joy > 0 ? lower : ""),
    fill: joy > 0 ? "#895844" : "none",
    "stroke-width": round(1.9 - 0.6 * joy + 0.15 * pride),
  };
  state.tongue = {
    opacity: round(ease(2.8, 2.97) * (1 - ease(3.33, 3.58))),
    transform: "translate(0 " + round(-3 * (1 - joy)) + ")",
  };
  state.blush = { opacity: round(key(0, 0.3, 0.55, 1, 1)) };
  return state;
}
