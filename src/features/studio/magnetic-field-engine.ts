export interface Rgb {
  r: number;
  g: number;
  b: number;
}

export interface FieldPalette {
  isDark: boolean;
  canvasBg: Rgb;
  inkMuted: Rgb;
  inkPrimary: Rgb;
  coding: Rgb;
  shared: Rgb;
  os: Rgb;
}

export interface Pin {
  x: number;
  y: number;
  nx: number;
  ny: number;
  restAngle: number;
  clearingWeight: number;
  edgeFade: number;
  angle: number;
  angVel: number;
  energy: number;
  tintMix: number;
}

export interface Ripple {
  x: number;
  y: number;
  startTime: number;
  duration: number;
  maxRadius: number;
  isIdle: boolean;
  accentIndex: number;
}

export interface PointerState {
  active: boolean;
  rawX: number;
  rawY: number;
  smoothX: number;
  smoothY: number;
  prevX: number;
  prevY: number;
  speed: number;
  strength: number;
}

export interface FieldSimulation {
  width: number;
  height: number;
  spacing: number;
  pins: Pin[];
  ripples: Ripple[];
  nextRippleAccentIndex: number;
  nextIdleRippleAt: number;
  palette: FieldPalette;
  pointer: PointerState;
  lastTimestamp: number;
}

export const LIGHT_FALLBACK_PALETTE: FieldPalette = {
  isDark: false,
  canvasBg: { r: 248, g: 249, b: 252 },
  inkMuted: { r: 88, g: 99, b: 120 },
  inkPrimary: { r: 12, g: 16, b: 24 },
  coding: { r: 79, g: 70, b: 229 },
  shared: { r: 13, g: 148, b: 136 },
  os: { r: 217, g: 119, b: 6 },
};

export const DARK_FALLBACK_PALETTE: FieldPalette = {
  isDark: true,
  canvasBg: { r: 8, g: 10, b: 16 },
  inkMuted: { r: 138, g: 152, b: 179 },
  inkPrimary: { r: 242, g: 245, b: 250 },
  coding: { r: 129, g: 140, b: 248 },
  shared: { r: 45, g: 212, b: 191 },
  os: { r: 251, g: 191, b: 36 },
};

const MAX_CONCURRENT_RIPPLES = 8;
const IDLE_RIPPLE_DURATION_MS = 1950;
export const IDLE_RIPPLE_INTERVAL_MS = 2450;

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

export function wrapAngle(angle: number): number {
  let wrapped = angle;
  while (wrapped > Math.PI) wrapped -= Math.PI * 2;
  while (wrapped < -Math.PI) wrapped += Math.PI * 2;
  return wrapped;
}

function lerpRgb(a: Rgb, b: Rgb, t: number): Rgb {
  const k = clamp(t, 0, 1);
  return {
    r: a.r + (b.r - a.r) * k,
    g: a.g + (b.g - a.g) * k,
    b: a.b + (b.b - a.b) * k,
  };
}

function rgbaString(color: Rgb, alpha: number): string {
  return `rgba(${Math.round(color.r)}, ${Math.round(color.g)}, ${Math.round(color.b)}, ${clamp(alpha, 0, 1).toFixed(3)})`;
}

export function parseCssColor(raw: string, fallback: Rgb): Rgb {
  const value = raw.trim();
  if (!value) return fallback;

  if (value.startsWith("#")) {
    const hex = value.slice(1);
    if (hex.length === 3) {
      const r = Number.parseInt(`${hex[0] ?? "0"}${hex[0] ?? "0"}`, 16);
      const g = Number.parseInt(`${hex[1] ?? "0"}${hex[1] ?? "0"}`, 16);
      const b = Number.parseInt(`${hex[2] ?? "0"}${hex[2] ?? "0"}`, 16);
      if (!Number.isNaN(r) && !Number.isNaN(g) && !Number.isNaN(b)) {
        return { r, g, b };
      }
    } else if (hex.length === 6) {
      const r = Number.parseInt(hex.slice(0, 2), 16);
      const g = Number.parseInt(hex.slice(2, 4), 16);
      const b = Number.parseInt(hex.slice(4, 6), 16);
      if (!Number.isNaN(r) && !Number.isNaN(g) && !Number.isNaN(b)) {
        return { r, g, b };
      }
    }
    return fallback;
  }

  const rgbMatch = value.match(/rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)/i);
  if (rgbMatch) {
    const r = Number.parseFloat(rgbMatch[1] ?? "");
    const g = Number.parseFloat(rgbMatch[2] ?? "");
    const b = Number.parseFloat(rgbMatch[3] ?? "");
    if (!Number.isNaN(r) && !Number.isNaN(g) && !Number.isNaN(b)) {
      return { r, g, b };
    }
  }

  return fallback;
}

export function readPaletteFromTheme(element: HTMLElement): FieldPalette {
  const themeHost = element.closest<HTMLElement>("[data-theme]") ?? document.documentElement;
  const isDark = themeHost.getAttribute("data-theme") === "dark";
  const fallback = isDark ? DARK_FALLBACK_PALETTE : LIGHT_FALLBACK_PALETTE;
  const styles = window.getComputedStyle(themeHost);

  return {
    isDark,
    canvasBg: parseCssColor(styles.getPropertyValue("--bg-canvas"), fallback.canvasBg),
    inkMuted: parseCssColor(styles.getPropertyValue("--ink-muted"), fallback.inkMuted),
    inkPrimary: parseCssColor(styles.getPropertyValue("--ink-primary"), fallback.inkPrimary),
    coding: parseCssColor(styles.getPropertyValue("--accent-coding"), fallback.coding),
    shared: parseCssColor(styles.getPropertyValue("--accent-shared"), fallback.shared),
    os: parseCssColor(styles.getPropertyValue("--accent-os"), fallback.os),
  };
}

function sampleSpectrum(palette: FieldPalette, mix: number): Rgb {
  const t = clamp(mix, 0, 1);
  if (t <= 0.5) {
    return lerpRgb(palette.coding, palette.shared, t * 2);
  }
  return lerpRgb(palette.shared, palette.os, (t - 0.5) * 2);
}

function getRippleAccent(palette: FieldPalette, index: number): Rgb {
  const mod = index % 3;
  if (mod === 0) return palette.coding;
  if (mod === 1) return palette.shared;
  return palette.os;
}

export function buildPinGrid(width: number, height: number): { pins: Pin[]; spacing: number } {
  const spacing = width < 520 ? 28 : width < 960 ? 30 : 32;
  const cols = Math.max(8, Math.floor((width - 20) / spacing));
  const rows = Math.max(10, Math.floor((height - 20) / spacing));

  const gridWidth = (cols - 1) * spacing;
  const gridHeight = (rows - 1) * spacing;
  const offsetX = (width - gridWidth) * 0.5;
  const offsetY = (height - gridHeight) * 0.5;

  const cx = width * 0.5;
  const cy = height * 0.5;
  const poleOffset = Math.max(120, width * 0.27);
  const poleSoftening = Math.pow(Math.max(96, height * 0.28), 2);

  const clearingRx = width < 640 ? width * 0.42 : Math.min(width * 0.34, 380);
  const clearingRy = Math.min(height * 0.35, 165);
  const edgeMarginX = Math.min(64, width * 0.1);
  const edgeMarginY = Math.min(44, height * 0.1);

  const pins: Pin[] = [];

  for (let row = 0; row < rows; row += 1) {
    const y = offsetY + row * spacing;
    const ny = height > 0 ? y / height : 0.5;

    for (let col = 0; col < cols; col += 1) {
      const x = offsetX + col * spacing;
      const nx = width > 0 ? x / width : 0.5;

      const dx = x - cx;
      const dy = y - cy;

      const leftDx = dx + poleOffset;
      const rightDx = dx - poleOffset;
      const leftDenom = leftDx * leftDx + dy * dy + poleSoftening;
      const rightDenom = rightDx * rightDx + dy * dy + poleSoftening;
      const vx = leftDx / leftDenom - rightDx / rightDenom;
      const vy = dy / leftDenom - dy / rightDenom;
      const restAngle = Math.atan2(vy, vx);

      const ellipDist = Math.hypot(dx / clearingRx, dy / clearingRy);
      const clearingWeight = 0.22 + 0.78 * smoothstep(0.55, 1.32, ellipDist);

      const fadeLeft = smoothstep(0, edgeMarginX, x);
      const fadeRight = smoothstep(0, edgeMarginX, width - x);
      const fadeTop = smoothstep(0, edgeMarginY, y);
      const fadeBottom = smoothstep(0, edgeMarginY, height - y);
      const edgeFade = 0.08 + 0.92 * fadeLeft * fadeRight * fadeTop * fadeBottom;

      const tintMix = clamp(nx * 0.88 + (1 - ny) * 0.12, 0, 1);

      pins.push({
        x,
        y,
        nx,
        ny,
        restAngle,
        clearingWeight,
        edgeFade,
        angle: restAngle,
        angVel: 0,
        energy: 0,
        tintMix,
      });
    }
  }

  return { pins, spacing };
}

export function drawStaticReducedMotionField(
  ctx: CanvasRenderingContext2D,
  sim: FieldSimulation,
): void {
  const { width, height, pins, spacing, palette } = sim;
  ctx.clearRect(0, 0, width, height);

  const cx = width * 0.5;
  const cy = height * 0.5;
  const maxDist = Math.hypot(cx, cy) || 1;
  const baseLen = spacing * 0.44;
  ctx.lineCap = "round";

  for (const pin of pins) {
    const radialNorm = clamp(Math.hypot(pin.x - cx, pin.y - cy) / maxDist, 0, 1);
    const subtleLuminance = smoothstep(0.28, 0.86, radialNorm) * 0.44 * pin.clearingWeight;
    const spectrum = sampleSpectrum(palette, pin.tintMix);
    const strokeRgb = lerpRgb(palette.inkMuted, spectrum, subtleLuminance);
    const alpha =
      ((palette.isDark ? 0.34 : 0.3) + subtleLuminance * 0.42) *
      pin.edgeFade *
      (0.38 + 0.62 * pin.clearingWeight);

    const len = baseLen * (0.76 + 0.24 * pin.clearingWeight);
    const cos = Math.cos(pin.restAngle);
    const sin = Math.sin(pin.restAngle);

    const tx = pin.x - cos * len * 0.36;
    const ty = pin.y - sin * len * 0.36;
    const hx = pin.x + cos * len * 0.64;
    const hy = pin.y + sin * len * 0.64;

    ctx.beginPath();
    ctx.moveTo(tx, ty);
    ctx.lineTo(hx, hy);
    ctx.strokeStyle = rgbaString(strokeRgb, alpha);
    ctx.lineWidth = 1.25 + subtleLuminance * 0.55;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(pin.x, pin.y, 1.05, 0, Math.PI * 2);
    ctx.fillStyle = rgbaString(palette.inkMuted, alpha * 0.55);
    ctx.fill();
  }
}

export function addFieldRipple(
  sim: FieldSimulation,
  x: number,
  y: number,
  now: number,
  kind: "click" | "idle" = "click",
): void {
  const isIdle = kind === "idle";
  const farCorner = Math.hypot(Math.max(x, sim.width - x), Math.max(y, sim.height - y));
  const maxRadius = isIdle
    ? clamp(Math.min(sim.width * 0.24, sim.height * 0.34), 72, 210)
    : farCorner + 72;

  if (sim.ripples.length >= MAX_CONCURRENT_RIPPLES) {
    sim.ripples.shift();
  }
  sim.ripples.push({
    x,
    y,
    startTime: now,
    duration: isIdle ? IDLE_RIPPLE_DURATION_MS : clamp(1250 + farCorner * 0.55, 1350, 2100),
    maxRadius,
    isIdle,
    accentIndex: sim.nextRippleAccentIndex,
  });
  sim.nextRippleAccentIndex += 1;
  sim.nextIdleRippleAt = now + IDLE_RIPPLE_INTERVAL_MS;
}

export function stepAndDrawField(
  ctx: CanvasRenderingContext2D,
  sim: FieldSimulation,
  now: number,
): void {
  const { width, height, pins, ripples, spacing, palette, pointer } = sim;
  const rawDt = sim.lastTimestamp > 0 ? (now - sim.lastTimestamp) / 1000 : 1 / 60;
  const dt = clamp(rawDt, 0.001, 0.04);
  sim.lastTimestamp = now;

  const pointerFollow = 1 - Math.exp(-20 * dt);
  pointer.smoothX += (pointer.rawX - pointer.smoothX) * pointerFollow;
  pointer.smoothY += (pointer.rawY - pointer.smoothY) * pointerFollow;

  const moveDist = Math.hypot(pointer.smoothX - pointer.prevX, pointer.smoothY - pointer.prevY);
  const instSpeed = clamp(moveDist / (dt * 950), 0, 1);
  pointer.speed += (instSpeed - pointer.speed) * (1 - Math.exp(-10 * dt));
  pointer.prevX = pointer.smoothX;
  pointer.prevY = pointer.smoothY;

  const targetStrength = pointer.active ? 1 : 0;
  pointer.strength += (targetStrength - pointer.strength) * (1 - Math.exp(-8 * dt));

  for (let i = ripples.length - 1; i >= 0; i -= 1) {
    const ripple = ripples[i];
    if (!ripple || now - ripple.startTime >= ripple.duration) {
      ripples.splice(i, 1);
    }
  }

  if (now >= sim.nextIdleRippleAt && ripples.length === 0) {
    const insetX = Math.min(spacing, width * 0.08);
    const insetY = Math.min(spacing, height * 0.08);
    const x = insetX + Math.random() * (width - 2 * insetX);
    const y = insetY + Math.random() * (height - 2 * insetY);
    addFieldRipple(sim, x, y, now, "idle");
  }

  ctx.clearRect(0, 0, width, height);

  if (pointer.strength > 0.015) {
    const auraRadius = clamp(width * 0.24, 150, 290);
    const auraColor = sampleSpectrum(palette, clamp(pointer.smoothX / Math.max(width, 1), 0, 1));
    const aura = ctx.createRadialGradient(
      pointer.smoothX,
      pointer.smoothY,
      0,
      pointer.smoothX,
      pointer.smoothY,
      auraRadius,
    );
    const peakAlpha = (palette.isDark ? 0.11 : 0.075) * pointer.strength;
    aura.addColorStop(0, rgbaString(auraColor, peakAlpha));
    aura.addColorStop(0.55, rgbaString(auraColor, peakAlpha * 0.35));
    aura.addColorStop(1, rgbaString(auraColor, 0));
    ctx.fillStyle = aura;
    ctx.fillRect(0, 0, width, height);
  }

  const activeRipples: Array<{
    x: number;
    y: number;
    waveR: number;
    reach: number;
    band: number;
    decay: number;
    accent: Rgb;
  }> = [];

  for (const ripple of ripples) {
    const progress = clamp((now - ripple.startTime) / ripple.duration, 0, 1);
    const eased = 1 - Math.pow(1 - progress, ripple.isIdle ? 1.35 : 2.2);
    const waveR = eased * ripple.maxRadius;
    const reach = ripple.isIdle ? ripple.maxRadius : Infinity;
    const band = ripple.isIdle ? ripple.maxRadius * (0.085 + progress * 0.045) : 34 + progress * 44;
    const decay = Math.pow(1 - progress, 1.3);
    const accent = getRippleAccent(palette, ripple.accentIndex);

    activeRipples.push({ x: ripple.x, y: ripple.y, waveR, reach, band, decay, accent });

    if (!ripple.isIdle && waveR > 2 && decay > 0.01) {
      ctx.beginPath();
      ctx.arc(ripple.x, ripple.y, waveR, 0, Math.PI * 2);
      ctx.strokeStyle = rgbaString(accent, (palette.isDark ? 0.28 : 0.22) * decay);
      ctx.lineWidth = 1.25;
      ctx.stroke();
    }
  }

  const pointerRadius = clamp(width * 0.21, 150, 260);
  const pointerRadiusSq2 = 2 * pointerRadius * pointerRadius;
  const baseLen = spacing * 0.44;
  const attackRate = 1 - Math.exp(-18 * dt);
  const releaseRate = 1 - Math.exp(-4.6 * dt);

  ctx.lineCap = "round";

  for (const pin of pins) {
    let targetAngle = pin.restAngle;
    let pointerEnergy = 0;

    if (pointer.strength > 0.008) {
      const pdx = pointer.smoothX - pin.x;
      const pdy = pointer.smoothY - pin.y;
      const pDistSq = pdx * pdx + pdy * pdy;

      if (pDistSq < pointerRadiusSq2 * 3.4) {
        const pull = pointer.strength * Math.exp(-pDistSq / pointerRadiusSq2);
        const pointerAngle = Math.atan2(pdy, pdx);
        const anglePull = clamp(pull * 1.35, 0, 1);
        targetAngle = wrapAngle(targetAngle + wrapAngle(pointerAngle - targetAngle) * anglePull);
        pointerEnergy = clamp(pull * (1.08 + pointer.speed * 0.42), 0, 1);
      }
    }

    let rippleEnergy = 0;
    let dominantRippleWeight = 0;
    let dominantRippleAccent: Rgb | null = null;

    for (const wave of activeRipples) {
      const rdx = pin.x - wave.x;
      const rdy = pin.y - wave.y;
      const rDist = Math.hypot(rdx, rdy);
      const delta = rDist - wave.waveR;

      if (rDist < wave.reach && Math.abs(delta) < wave.band * 2.75) {
        const crest = Math.exp(-(delta * delta) / (2 * wave.band * wave.band));
        const edgeWeight = smoothstep(0, wave.band * 2, wave.reach - rDist);
        const waveAmp = crest * wave.decay * edgeWeight;
        if (waveAmp > 0.01) {
          const radialAngle = Math.atan2(rdy, rdx);
          const elasticTwist = Math.sin(delta * 0.075) * 0.92;
          const desiredRippleAngle = wrapAngle(radialAngle + elasticTwist);
          const torque = wrapAngle(desiredRippleAngle - pin.angle);

          pin.angVel += torque * waveAmp * 30 * dt;
          rippleEnergy = clamp(rippleEnergy + waveAmp * 1.28, 0, 1);

          if (waveAmp > dominantRippleWeight) {
            dominantRippleWeight = waveAmp;
            dominantRippleAccent = wave.accent;
          }
        }
      }
    }

    const springDiff = wrapAngle(targetAngle - pin.angle);
    pin.angVel += (springDiff * 60 - pin.angVel * 9.2) * dt;
    pin.angle = wrapAngle(pin.angle + pin.angVel * dt);

    const targetEnergy = Math.max(pointerEnergy, rippleEnergy);
    const rate = targetEnergy > pin.energy ? attackRate : releaseRate;
    pin.energy += (targetEnergy - pin.energy) * rate;

    const baseSpectrum = sampleSpectrum(palette, pin.tintMix);
    const activeSpectrum = dominantRippleAccent
      ? lerpRgb(baseSpectrum, dominantRippleAccent, clamp(dominantRippleWeight * 1.4, 0, 0.85))
      : baseSpectrum;

    const colorT = Math.pow(pin.energy, 0.72);
    const strokeRgb = lerpRgb(palette.inkMuted, activeSpectrum, colorT);

    const restAlpha = palette.isDark ? 0.34 : 0.3;
    const peakAlpha = palette.isDark ? 0.96 : 0.92;
    const clearingPresence =
      0.36 + 0.64 * pin.clearingWeight + pin.energy * (1 - pin.clearingWeight) * 0.24;
    const strokeAlpha =
      (restAlpha + (peakAlpha - restAlpha) * pin.energy) * pin.edgeFade * clearingPresence;

    const len = baseLen * (0.74 + 0.26 * pin.clearingWeight) * (1 + pin.energy * 0.28);
    const cos = Math.cos(pin.angle);
    const sin = Math.sin(pin.angle);

    const tx = pin.x - cos * len * 0.36;
    const ty = pin.y - sin * len * 0.36;
    const hx = pin.x + cos * len * 0.64;
    const hy = pin.y + sin * len * 0.64;

    const lineWidth = (1.15 + pin.energy * 0.95) * (0.86 + 0.14 * pin.clearingWeight);

    if (palette.isDark && pin.energy > 0.22) {
      ctx.beginPath();
      ctx.moveTo(tx, ty);
      ctx.lineTo(hx, hy);
      ctx.strokeStyle = rgbaString(
        activeSpectrum,
        pin.energy * 0.2 * pin.edgeFade * clearingPresence,
      );
      ctx.lineWidth = lineWidth + 3.4;
      ctx.stroke();
    }

    ctx.beginPath();
    ctx.moveTo(tx, ty);
    ctx.lineTo(hx, hy);
    ctx.strokeStyle = rgbaString(strokeRgb, strokeAlpha);
    ctx.lineWidth = lineWidth;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(pin.x, pin.y, 1.0, 0, Math.PI * 2);
    ctx.fillStyle = rgbaString(
      palette.inkMuted,
      (palette.isDark ? 0.28 : 0.24) * pin.edgeFade * clearingPresence,
    );
    ctx.fill();

    if (pin.energy > 0.16) {
      ctx.beginPath();
      ctx.arc(hx, hy, 1.25 + pin.energy * 0.65, 0, Math.PI * 2);
      ctx.fillStyle = rgbaString(activeSpectrum, clamp(strokeAlpha * 1.05, 0, 1));
      ctx.fill();
    }
  }
}
