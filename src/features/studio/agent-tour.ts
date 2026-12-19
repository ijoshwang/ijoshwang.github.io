import { ease } from "../motion";
import { clearFrame, drawFlight, fraction, mix, spriteAnchor, type Sprite } from "./agent-flight";

function stop(name: string, sprites: Sprite[]) {
  const group = document.querySelector<HTMLElement>(`[data-stop="${name}"]`)!;
  const actors = sprites.map(({ agent }) =>
    group.querySelector<HTMLElement>(`i[data-agent="${agent}"]`)!,
  );
  return { group, actors };
}

type Stop = ReturnType<typeof stop>;
type Flight = { from: Stop; to: Stop; start: number; end: number };

function fly(
  ctx: CanvasRenderingContext2D,
  sprite: Sprite,
  index: number,
  { from, to, start, end }: Flight,
  width: number,
) {
  const a = spriteAnchor(from.actors[index]!, sprite.agent);
  const b = spriteAnchor(to.actors[index]!, sprite.agent);
  const progress = fraction(scrollY, start, end);
  const gutter = Math.max(38, width * 0.05, (width - 1320) / 2);
  const unit = Math.min(66, gutter * 0.76, innerHeight * 0.1);
  const margin = Math.min(gutter * 0.54, 120);
  const wall = from.group.dataset.stop === "desk" && index === 0 ? margin : width - margin;
  const lane = index - 1;
  const long = to.group.dataset.stop === "footer";
  const distance = end - start;
  const takeoff = Math.min(0.48, (long ? 220 : 330) / distance);
  const turn = Math.min(0.42, (long ? 86 : 210) / distance);
  const lift = Math.min(unit, innerHeight * 0.065);
  const nearby = from.group.dataset.stop === "bank" && width <= 760;

  // The triangle leads out. Fan into single file along the margin, then
  // turn back in with the sphere first. Vertical travel follows the page
  // linearly so no character can outrun the viewport on a long gallery.
  function path(t: number) {
    // The mobile drawer and gallery are only a few characters apart.
    // Slide straight between them with a small stagger.
    if (nearby) {
      const slide = ease(t, (2 - index) * 0.035, 1 - index * 0.035);
      const arc = Math.sin(slide * Math.PI);
      return {
        x: mix(a.x, b.x, slide) + unit * arc * 0.27,
        y: mix(a.y, b.y, slide),
        size: mix(a.size, b.size, slide),
        angle: arc * 0.12,
        cruise: arc * 0.45,
      };
    }
    const out = ease(t, takeoff * (2 - index) * 0.09, takeoff);
    const into = ease(t, 1 - turn, 1 - turn * (2 - index) * 0.09);
    const cruise = out * (1 - into);
    const wave = Math.sin(t * Math.PI * (long ? 6 : 2) - lane * 0.85);
    const jump = Math.sin(out * Math.PI);
    const land = Math.sin(into * Math.PI);
    // Match the motion of the page at each end instead of snapping from
    // upward scrolling to downward flight. Keep the long middle linear.
    const edge = Math.min(0.16, 48 / (b.y - a.y));
    const glide = mix(mix(a.y, b.y, t * ease(t, 0, edge)), b.y, ease(t, 1 - edge, 1));
    // Leave the gallery below the header and gather below the footer links
    // before turning in. The social links sit on the left on phones.
    const drop = long ? 1 - ease(t, 0, 0.48) : 0;
    const gather = long && width > 760 ? ease(t, 1 - turn * 2.2, 1 - turn * 0.4) : 0;
    const y = mix(glide, Math.min(b.y, innerHeight - unit * 1.1), gather);
    const spacing = mix(unit * 1.18, b.size * 0.72, gather);
    const flip = long ? ease(t + lane * 0.05, 0.47, 0.68) * Math.PI * 2 : 0;
    return {
      x: mix(mix(a.x, wall, out), b.x, into) + wave * cruise * unit * 0.085,
      y: y + (lane + drop * 0.78) * spacing * cruise - lift * (jump * 0.4 + land * 0.32),
      size: mix(mix(a.size, unit * 1.5, out), b.size, Math.max(gather, into)),
      angle: (jump - land) * 0.45 + wave * cruise * 0.22 + flip,
      cruise,
    };
  }

  const pose = path(progress);
  const rest = sprite.agent === "codex" ? 5 : 4;
  const frame = Math.round(mix(rest, 10, Math.sin(progress * Math.PI)));
  drawFlight(ctx, sprite, path, progress, frame, pose.size, pose.angle, pose.cruise, unit);
}

function top(node: HTMLElement) {
  return node.getBoundingClientRect().top + scrollY;
}

function centered(element: HTMLElement) {
  return top(element) + (element.offsetHeight - innerHeight) / 2;
}

export function mountTour(canvas: HTMLCanvasElement, sprites: Sprite[], header: HTMLElement) {
  const context = canvas.getContext("2d");
  if (!context) return undefined;
  const desk = stop("desk", sprites);
  const rack = stop("rack", sprites);
  const bank = stop("bank", sprites);
  const work = stop("work", sprites);
  const footer = stop("footer", sprites);
  const stops = [desk, rack, bank, work, footer];
  const diagram = document.getElementById("architecture")!;
  const day = document.getElementById("day")!;
  const gallery = document.getElementById("work")!;
  let flights: Flight[];
  let frame = 0;
  let resting: Stop | null | undefined;

  const paint = () => {
    frame = 0;
    const next = flights.find(({ end }) => scrollY < end);
    const here = !next ? footer : scrollY <= next.start ? next.from : null;
    if (here !== resting) {
      for (const place of stops) place.group.toggleAttribute("data-away", place !== here);
      resting = here;
    }
    if (here || !next) {
      if (!canvas.hidden) {
        canvas.hidden = true;
        canvas.width = 0;
      }
      return;
    }
    const width = clearFrame(canvas, context);
    sprites.forEach((sprite, index) => fly(context, sprite, index, next, width));
    canvas.hidden = false;
  };

  function queue() {
    if (!frame) frame = requestAnimationFrame(paint);
  }

  function measure() {
    // Keep each landing through both its section link and a centered view.
    // The drawer moves the trio up beside its title when the third note arrives.
    const inset = header.offsetHeight;
    const bottom =
      document.documentElement.scrollHeight - innerHeight - Math.min(80, innerHeight * 0.1);
    const start = Math.min(top(diagram) - inset + Math.min(112, innerHeight * 0.14), bottom * 0.8);
    const dayLink = top(day) - inset - 16;
    const drawer = centered(bank.group);
    const title = centered(work.group);
    const gap = title - drawer;
    const pause = Math.min(innerHeight * 0.15, gap * 0.2);
    // A landscape phone may need to scroll beyond #day to see the drawer.
    // On tall screens reserve enough scroll distance for each flight.
    const travel = Math.min(310, (bottom - start) / 6, gap * 0.53);
    const arrive = Math.min(
      bottom - 4 * travel,
      Math.max(
        start + travel,
        drawer - innerHeight * 0.27,
        Math.min(dayLink - innerHeight * 0.12, drawer - innerHeight * 0.14),
      ),
    );
    // Wait for the trio to approach the header. Reserve travel first when
    // both stops fit on screen together.
    const nearHeader = (group: HTMLElement, clearance: number) => top(group) - inset - clearance;
    const leave = Math.min(
      bottom - 3 * travel,
      Math.max(
        arrive,
        dayLink + 56,
        Math.min(nearHeader(bank.group, bank.group.offsetHeight), title - pause - travel),
      ),
    );
    const land = Math.min(bottom - 2 * travel, Math.max(leave + travel, title - pause));
    const depart = Math.min(
      bottom - travel,
      Math.max(land + pause, nearHeader(work.group, work.group.offsetHeight * 0.42)),
    );
    flights = [
      { from: rack, to: bank, start, end: arrive },
      { from: bank, to: work, start: leave, end: land },
      { from: work, to: footer, start: depart, end: bottom },
    ];
    // Short viewports lay the two diagrams out in reading order instead of
    // pinning the assembly. Bridge those positions without pinning the page.
    if (getComputedStyle(desk.group.parentElement!).position !== "sticky") {
      flights.unshift({
        from: desk,
        to: rack,
        start: nearHeader(desk.actors[0]!, 48),
        end: Math.min(start - 64, centered(rack.actors[0]!) - innerHeight * 0.1),
      });
    }
    queue();
  }

  const resize = new ResizeObserver(measure);
  for (const element of [header, document.body, day, gallery, bank.group, work.group, rack.group]) {
    resize.observe(element);
  }
  window.addEventListener("scroll", queue, { passive: true });
  window.addEventListener("resize", measure);
  measure();
  return () => {
    cancelAnimationFrame(frame);
    resize.disconnect();
    window.removeEventListener("scroll", queue);
    window.removeEventListener("resize", measure);
    for (const place of stops) place.group.removeAttribute("data-away");
    canvas.hidden = true;
    canvas.width = 0;
  };
}
