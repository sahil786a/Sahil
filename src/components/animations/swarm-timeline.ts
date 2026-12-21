import { gsap } from "gsap";

const selectors = {
  heading: "h2",
  title: "h3",
  text: "p:not(details p)",
  image: ".desk,.browser img",
  card: "article,figure,.timeline,footer > div:first-child",
  layout: ".steps,.browser,.heading,.bio,.actions,.tags,.links",
  button: "a,summary",
  tag: ".tags span",
  icon: ".degree>svg,.tags svg",
  detail: ".eyebrow,small,figcaption,.browser>div",
};

type Kind = keyof typeof selectors;
type Box = { x: number; y: number; w: number; h: number };
type Target = Box & {
  el: HTMLElement;
  kind: Kind;
  opacity: string;
  lineHeight: number;
  lines: Box[];
  blockX: number;
  caret?: HTMLElement;
};
const seconds = 5;
type Options = { cursorCount: number; intensity: number };

const roles: [string, string, Kind[]][] = [
  ["Layout", "#8542e7", ["layout", "card"]],
  ["Typography", "#206bf3", ["heading", "title"]],
  ["Components", "#138451", ["card", "tag"]],
  ["Images", "#ee7424", ["image", "icon", "card"]],
  ["Content", "#d43891", ["text", "detail"]],
  ["Styling", "#06bcd4", ["tag", "heading", "title"]],
  ["Alignment", "#f5be22", ["detail", "layout"]],
  ["UI", "#5046d8", ["button", "card"]],
  ["Interaction", "#087f82", ["button", "tag"]],
  ["Review", "#e44545", ["title", "text"]],
];
const clamp = (n: number, max: number) => Math.max(0, Math.min(n, max));

function measure(section: HTMLElement, bounds: DOMRect) {
  const targets: Target[] = [];
  for (const kind of Object.keys(selectors) as Kind[]) {
    section.querySelectorAll<HTMLElement>(selectors[kind]).forEach((el) => {
      if (el.closest("[data-swarm-section]") !== section) return;
      const block = el.getBoundingClientRect();
      let r = block;
      const lines: DOMRect[] = [];
      const computed = getComputedStyle(el);
      if (!r.width || !r.height) return;
      // Measure the text itself instead of the empty space after a block heading.
      if (kind === "heading" || kind === "title" || kind === "text") {
        const range = document.createRange();
        const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);

        while (walker.nextNode()) {
          range.selectNodeContents(walker.currentNode);
          for (const line of range.getClientRects())
            if (line.width && line.height) lines.push(line);
        }
        if (lines.length) {
          const left = Math.min(...lines.map((line) => line.left));
          const right = Math.max(...lines.map((line) => line.right));
          r = new DOMRect(left, r.top, right - left, r.height);
        }
      }
      targets.push({
        kind,
        opacity: computed.opacity,
        lineHeight: parseFloat(computed.lineHeight) || r.height,
        blockX: block.left - bounds.left,
        lines: lines.map((line) => ({
          x: line.left - block.left,
          y: line.top - block.top,
          w: line.width,
          h: line.height,
        })),
        el,
        x: r.left - bounds.left,
        y: r.top - bounds.top,
        w: r.width,
        h: r.height,
      });
    });
  }
  if (section.matches("[data-swarm-rows] > article")) {
    targets.push({
      kind: "card",
      el: section,
      opacity: "1",
      x: 0,
      y: 0,
      w: bounds.width,
      h: bounds.height,
      lines: [],
      blockX: 0,
      lineHeight: 0,
    });
  }
  return targets;
}

function add(
  parent: HTMLElement,
  cls: string,
  styles: Partial<CSSStyleDeclaration> = {},
) {
  const node = document.createElement("div");
  node.className = cls;
  Object.assign(node.style, styles);
  parent.append(node);
  return node;
}
const px = (n: number) => n + "px";
function selection(layer: HTMLElement, t: Box) {
  const box = add(layer, "sw-box", {
    left: px(t.x - 3),
    top: px(t.y - 3),
    width: px(t.w + 6),
    height: px(t.h + 6),
  });
  for (let i = 0; i < 4; i++) box.append(document.createElement("i"));
  const size = document.createElement("span");
  size.textContent = Math.round(t.w) + " × " + Math.round(t.h);
  box.append(size);
  return box;
}
function cursor(layer: HTMLElement, role: string, color: string) {
  const node = add(layer, "sw-pointer");
  node.style.setProperty("--ink-cursor", color);
  if (["Alignment", "Styling", "Images"].includes(role))
    node.style.setProperty("--sw-label", "#182236");
  const ns = "http://www.w3.org/2000/svg";
  const arrow = document.createElementNS(ns, "svg");
  arrow.setAttribute("viewBox", "0 0 20 23");
  const path = document.createElementNS(ns, "path");
  path.setAttribute("d", "M1.5 1.5 18.6 13 10.2 14.2 6 21.4Z");
  path.setAttribute("stroke", "white");
  path.setAttribute("stroke-width", "1.6");
  path.setAttribute("stroke-linejoin", "round");
  path.setAttribute("fill", "currentColor");
  arrow.append(path);
  const label = document.createElement("span");
  label.dataset.role = role;
  node.append(arrow, label);
  return node;
}

function choreograph(
  layer: HTMLElement,
  tl: gsap.core.Timeline,
  targets: Target[],
  bounds: DOMRect,
  count: number,
  intensity: number,
) {
  const mobile = innerWidth < 768;
  const { width, height } = bounds;
  const first = Math.max(0, -bounds.top);
  const last = Math.min(height, first + innerHeight);
  const work = targets.filter((t) => t.y + t.h > first && t.y < last);
  const pool = work.length ? work : targets;
  const heading = pool.find((t) => t.kind === "heading") ?? pool[0];
  const guides = [
    add(layer, "sw-guide vertical", {
      left: px(heading.x),
      height: px(height),
    }),
    add(layer, "sw-guide", { top: px(heading.y), width: px(width) }),
  ];
  if (!mobile) {
    const edge = pool.reduce((max, t) => Math.max(max, t.x + t.w), 0);
    guides.push(
      add(layer, "sw-guide vertical", {
        left: px(edge - 1),
        height: px(height),
      }),
    );
  }
  tl.fromTo(guides, { opacity: 0 }, { opacity: 0.85, duration: 0.32 }, 0);
  tl.to(guides, { opacity: 0.25, duration: 0.45 }, 1.8);
  // Keep highlights sparse. The same measured coordinates drive the handles and cursor tips.
  const picks = ["heading", "image", "card", "title", "button", "tag"] as const;
  const highlights = new Set<Target>();
  for (const kind of picks) {
    const target = pool.find((t) => t.kind === kind);
    if (!target) continue;
    const start = {
      heading: 0.12,
      image: 0.85,
      card: 0.55,
      title: 1.57,
      button: 3.18,
      tag: 3.45,
    }[kind];
    const box = selection(layer, target);
    const hold = kind === "heading" ? 1.36 : kind === "image" ? 1.6 : 0.82;
    tl.fromTo(box, { opacity: 0 }, { opacity: 0.9, duration: 0.12 }, start);
    tl.to(box, { opacity: 0, duration: 0.18 }, start + hold);
    highlights.add(target);
    if (kind === "image" || kind === "card") {
      tl.fromTo(
        box,
        { scaleX: 0.7, scaleY: 0.6, transformOrigin: "left top" },
        { scaleX: 1, scaleY: 1, duration: 0.54, ease: "power2.out" },
        start,
      );
    }
  }
  for (const kind of ["heading", "title", "text"] as const) {
    const target = pool.find((t) => t.kind === kind);
    if (target)
      target.caret = add(layer, "sw-caret", {
        height: px(Math.min(target.h, target.lineHeight)),
        left: px(target.blockX),
        top: px(target.y),
      });
  }
  const points: Array<Array<{ x: number; y: number }>> = [[], [], []];
  const used = new Set<Target>();
  const order = mobile
    ? [1, 3, 2, 4]
    : count <= 6
      ? [0, 1, 2, 3, 4, 8]
      : roles.map((_, i) => i);
  order.slice(0, count).forEach((index, i) => {
    const [role, color, kinds] = roles[index];
    const node = cursor(layer, role, color);
    const preferred = kinds.flatMap((kind) =>
      pool.filter((t) => t.kind === kind),
    );
    const initial =
      preferred.find((t) => !used.has(t)) ??
      pool.find((t) => !used.has(t)) ??
      heading;
    used.add(initial);
    const next =
      preferred.find((t) => t !== initial && highlights.has(t)) ??
      preferred.find((t) => t !== initial) ??
      pool[(i + 1) % pool.length];
    const final = pool.filter((t) =>
      ["tag", "button", "icon", "detail"].includes(t.kind),
    );
    const finish = final[i] ?? initial;
    const steps = [initial, next, finish].map((target, phase) => {
      // Prefer a real corner on the assigned element and avoid other labels.
      const corners = [
        [0, 0],
        [1, 1],
        [1, 0],
        [0, 1],
        [0.5, 0],
        [0.5, 1],
        [0, 0.5],
        [1, 0.5],
      ];
      const anchors = (box: Target) =>
        corners.map((_, j) => {
          const [u, v] = corners[(j + i + phase) % corners.length];
          return {
            x: clamp(box.x + box.w * u, width - (mobile ? 83 : 109)),
            y: clamp(box.y + box.h * v, height - 46),
          };
        });
      const available = (p: { x: number; y: number }) =>
        points[phase].every(
          (prev) =>
            Math.abs(prev.x - p.x) > (mobile ? 80 : 102) ||
            Math.abs(prev.y - p.y) > 44,
        );
      const candidates = anchors(target);
      let point = candidates.find(available);
      if (!point) {
        for (const fallback of pool) {
          point = anchors(fallback).find(available);
          if (point) break;
        }
      }
      point ??= candidates[0];
      points[phase].push(point);
      return point;
    });
    const [a, b, c] = steps,
      delay = (i % 5) * 0.04;
    tl.fromTo(
      node,
      {
        x: clamp(a.x + (i % 2 ? 1 : -1) * 68 * intensity, width - 40),
        y: clamp(
          Math.min(a.y - 45 * intensity, first + 8 + i * 3),
          height - 40,
        ),
        opacity: 0,
        scale: 0.78,
      },
      { ...a, opacity: 1, scale: 1, duration: 0.4, ease: "power2.out" },
      delay,
    );
    tl.to(node, { ...b, duration: 1.05, ease: "power2.inOut" }, 0.78 + delay);
    tl.to(
      node,
      { scale: 0.82, yoyo: true, repeat: 1, duration: 0.11 },
      1.88 + delay,
    );
    tl.to(node, { ...c, duration: 1.1, ease: "power2.inOut" }, 2.32 + delay);
    tl.to(
      node,
      {
        x: c.x + 5 * intensity,
        y: c.y - 4 * intensity,
        duration: 0.36,
        ease: "power1.inOut",
      },
      3.84 + delay,
    );
  });
  tl.to(layer, { opacity: 0, duration: 0.5, ease: "power1.inOut" }, 4.5);
}

// All cues are absolute times in the same five-second section clock.
const cues: Record<Kind, [number, number]> = {
  layout: [0.55, 0.55],
  heading: [0.4, 1.08],
  text: [1.5, 1.52],
  image: [1.35, 1.55],
  card: [0.74, 0.9],
  title: [1.54, 0.96],
  button: [3.14, 0.85],
  tag: [3.32, 0.86],
  icon: [2.15, 0.67],
  detail: [0.4, 0.52],
};

// Reveal the original text in reading order without splitting or reflowing it.
// Each polygon includes every finished line and the typed part of this line.
function typeLines(
  tl: gsap.core.Timeline,
  target: Target,
  start: number,
  duration: number,
) {
  const { el, lines, caret, opacity } = target;
  const total = lines.reduce((sum, line) => sum + line.w, 0);
  let at = start;
  tl.set(el, { opacity }, start);
  if (caret) tl.set(caret, { opacity: 1 }, start);
  lines.forEach((line, i) => {
    const time = (duration * line.w) / total;
    const top = i === 0 ? -8 : (lines[i - 1].y + lines[i - 1].h + line.y) / 2;
    const bottom =
      i === lines.length - 1
        ? target.h + 10
        : (line.y + line.h + lines[i + 1].y) / 2;
    const mask = (x: number) =>
      `polygon(-4% -10%,104% -10%,104% ${top}px,${x}px ${top}px,${x}px ${bottom}px,-4% ${bottom}px)`;
    const ease =
      "steps(" +
      Math.max(4, Math.round(line.w / (target.lineHeight * 0.4))) +
      ")";
    tl.fromTo(
      el,
      { clipPath: mask(line.x - 5) },
      {
        clipPath: mask(line.x + line.w + 7),
        ease,
        duration: time,
        immediateRender: false,
      },
      at,
    );
    if (caret)
      tl.fromTo(
        caret,
        { x: line.x, y: i * target.lineHeight },
        { x: line.x + line.w, duration: time, ease, immediateRender: false },
        at,
      );
    at += time;
  });
  tl.set(el, { clipPath: "none" }, start + duration);
  if (caret) tl.to(caret, { opacity: 0, duration: 0.1 }, start + duration);
}

function reveal(tl: gsap.core.Timeline, targets: Target[], intensity: number) {
  const indices = new Map<Kind, number>();
  for (const target of targets) {
    const { el, kind, opacity } = target;
    if (kind === "layout" && !el.matches(".steps,.browser")) continue;
    const index = indices.get(kind) ?? 0;
    indices.set(kind, index + 1);
    const [offset, duration] = cues[kind];
    const start = offset + (index % 5) * 0.055;
    // Do not depend on lazy GSAP rendering. Set every starting value while the
    // section itself is still hidden, then expose the prepared scene atomically.
    el.style.opacity = "0";
    if (target.lines.length) {
      el.style.clipPath = "inset(0 100% 0 0)";
      typeLines(tl, target, start, duration);
    } else if (kind === "image") {
      tl.fromTo(
        el,
        { opacity: 0, clipPath: "inset(0 100% 0 0)" },
        {
          opacity,
          clipPath: "inset(0 0% 0 0)",
          duration,
          ease: "power1.inOut",
        },
        start,
      );
    } else {
      tl.fromTo(
        el,
        {
          opacity: 0,
          scale: 1 - (kind === "icon" ? 0.32 : 0.035) * intensity,
          y: 6 * intensity,
        },
        { opacity, duration, scale: 1, y: 0, ease: "power2.out" },
        start,
      );
    }
  }
}

export function buildSwarm(
  section: HTMLElement,
  options: Options,
  onEnd: () => void,
) {
  const bounds = section.getBoundingClientRect();
  const targets = measure(section, bounds);
  if (!targets.length || !bounds.height) return;
  const count = Math.min(
    options.cursorCount,
    section.matches("[data-swarm-rows] > article,.heading") ? 5 : 10,
    innerWidth < 768
      ? 4
      : innerWidth < 1100
        ? 6
        : section.matches("footer")
          ? 5
          : Math.max(8, Math.min(10, targets.length)),
  );
  const original = targets.flatMap(({ el }) =>
    (el instanceof SVGElement
      ? ["style", "transform", "data-svg-origin"]
      : ["style"]
    ).map((attr) => [el, attr, el.getAttribute(attr)] as const),
  );
  const local = section.matches(".project");
  const layer = local
    ? add(section, "swarm-layer")
    : add(document.body, "swarm-layer", {
        left: px(bounds.left + scrollX),
        top: px(bounds.top + scrollY),
        width: px(bounds.width),
        height: px(bounds.height),
      });
  layer.setAttribute("aria-hidden", "true");
  layer.dataset.section = section.dataset.swarmSection;
  const tl = gsap.timeline({ paused: true });
  let timer = 0,
    finished = false;
  const stop = () => {
    if (finished) return;
    finished = true;
    clearTimeout(timer);
    gsap.ticker.remove(tick);
    tl.kill();
    layer.remove();
    original.forEach(([el, attr, style]) => {
      if (style === null) el.removeAttribute(attr);
      else el.setAttribute(attr, style);
    });
    onEnd();
  };
  let epoch = 0;
  function tick() {
    const progress = (performance.now() - epoch) / (seconds * 1000);
    if (progress >= 1) stop();
    else tl.progress(progress);
  }
  try {
    choreograph(layer, tl, targets, bounds, count, options.intensity);
    reveal(tl, targets, options.intensity);
    // Drive a single paused timeline from elapsed time, independent of ticker lag smoothing.
    section.dataset.swarmState = "building";
    epoch = performance.now();
    gsap.ticker.add(tick);
    // A wall-clock deadline also recovers from paused tabs and dropped frames.
    timer = window.setTimeout(stop, seconds * 1000);

    return stop;
  } catch (error) {
    stop();
    console.error("Swarm animation skipped", error);
  }
}
