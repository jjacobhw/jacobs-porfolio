// The wallpaper's keyboard: a sixty-key board that can be turned by dragging.
// Keys sink under the pointer, the labelled ones can be clicked, and it
// assembles itself on a PCB when `play` is called. Layout and proportions follow the Keyboard figure in
// @lucasmarkes/hairline (MIT, Copyright (c) 2026 Lucas Marques), whose camera
// is fixed.

// Ground units: u runs along a row, v from the back row to the front, and z is
// height above the top of the case.
const UNIT = 14;
const ROWS = [
  [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2],
  [1.5, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.5],
  [1.75, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2.25],
  [2.25, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2.75],
  [1.5, 1, 1.5, 7, 1.5, 1, 1.5],
];
const ROW_HEIGHT = [12.6, 11.3, 10.4, 11, 11.8];
const WIDTH = 15 * UNIT;
const DEPTH = ROWS.length * UNIT;
const BEZEL = 6; // How far the case reaches past the keys.
const CASE_HEIGHT = 8;
const TRAVEL = 8; // How far a key can sink.
const REACH = 2 * UNIT; // How far a press spreads to its neighbours.

// What the labelled keys do, by row and column.
export type KeyAction =
  | "theme"
  | "resume"
  | "menu"
  | "dock"
  | "info"
  | "github"
  | "email"
  | "linkedin";

const LABELS: Record<
  string,
  {
    action: KeyAction;
    name: string;
    text?: string;
    icons?: Record<string, string>;
  }
> = {
  // Icons are drawn in a 24 by 24 box. CSS shows the one that fits the theme.
  "0,0": {
    action: "theme",
    name: "Toggle dark mode",
    icons: {
      moon: "M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z",
      sun: "M8 12a4 4 0 1 0 8 0a4 4 0 1 0-8 0M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M6.3 17.7l-1.4 1.4M19.1 4.9l-1.4 1.4",
    },
  },
  "0,13": { action: "resume", name: "Open resume", text: "Resume" },
  "1,0": { action: "menu", name: "Show or hide the menu bar", text: "Menu" },
  "1,13": { action: "dock", name: "Show or hide the dock", text: "Dock" },
  "2,0": { action: "info", name: "How to use this site", text: "Info" },
  "2,12": { action: "github", name: "GitHub, in a new tab", text: "GitHub" },
  "3,0": { action: "email", name: "Contact me by email", text: "Contact" },
  "3,11": {
    action: "linkedin",
    name: "LinkedIn, in a new tab",
    text: "LinkedIn",
  },
};

// The view. Yaw turns the board; pitch is how far above it the eye is.
const HOME = { yaw: 24, pitch: 49 };
const MIN_PITCH = 18;
const MAX_PITCH = 85;
const SCALE = 1.65;
const CENTRE = [200, 162];

// A Cherry MX switch, to the datasheet's proportions. A key's 14 units are
// 19.05mm. Widths are from the middle and heights from the PCB.
const SWITCH = {
  pins: -2.4,
  body: 5.15, // The bottom housing, 14mm across.
  flange: 5.7, // The lip that sits on a mounting plate, 15.6mm across.
  lip: 3,
  seam: 3.7, // Where the top housing meets the bottom one, 5mm up.
  skirt: 5.3,
  shoulder: 4.9, // Where the top housing starts to taper in.
  topU: 3.8,
  topV: 4.1,
  top: 8.5, // 11.6mm up.
  collar: 9,
  stem: 11.2, // The stem stands 3.6mm proud.
  arm: 1.5, // The cross: how far an arm reaches, and half its width.
  thick: 0.48,
};

// The assembly: switches drop first, then caps, as a wave across the board.
const DROP = 90;
const FALL = 500;
const CAPS_AT = 650;
const SWEEP = 420;
const ROW_LAG = 45;
// The last cap lands by CAPS_AT + SWEEP + 4 * ROW_LAG + FALL = 1750ms.

type Point = [u: number, v: number, z?: number];
type Screen = [x: number, y: number];

function element<T extends SVGElement>(
  tag: string,
  attributes: Record<string, string> = {},
) {
  const node = document.createElementNS("http://www.w3.org/2000/svg", tag);
  for (const name in attributes) node.setAttribute(name, attributes[name]);
  return node as T;
}

const shape = (className: string) =>
  element<SVGPathElement>("path", { class: className });

function rounded(
  [u0, v0, u1, v1]: [number, number, number, number],
  radius: number,
  z: number,
): Point[] {
  const corners = [
    [u1 - radius, v1 - radius, 0],
    [u0 + radius, v1 - radius, 90],
    [u0 + radius, v0 + radius, 180],
    [u1 - radius, v0 + radius, 270],
  ];
  return corners.flatMap(([u, v, start]) =>
    [0, 30, 60, 90].map((turn): Point => {
      const angle = ((start + turn) * Math.PI) / 180;
      return [u + radius * Math.cos(angle), v + radius * Math.sin(angle), z];
    }),
  );
}

const square = (u: number, v: number, half: number, z = 0): Point[] => [
  [u - half, v - half, z],
  [u + half, v - half, z],
  [u + half, v + half, z],
  [u - half, v + half, z],
];

const circle = (u: number, v: number, radius: number, z = 0): Point[] =>
  Array.from({ length: 12 }, (_, i) => {
    const angle = (i / 12) * Math.PI * 2;
    return [u + radius * Math.cos(angle), v + radius * Math.sin(angle), z];
  });

/** A box with rounded corners, centred on u, v. */
const plate = (
  u: number,
  v: number,
  halfU: number,
  halfV: number,
  z: number,
  radius = 0.8,
) => rounded([u - halfU, v - halfV, u + halfU, v + halfV], radius, z);

/** The outline of the cross on top of a switch's stem. */
function cross(u: number, v: number, z: number): Point[] {
  const { arm: a, thick: t } = SWITCH;
  return [
    [-t, -a],
    [t, -a],
    [t, -t],
    [a, -t],
    [a, t],
    [t, t],
    [t, a],
    [-t, a],
    [-t, t],
    [-a, t],
    [-a, -t],
    [-t, -t],
  ].map(([du, dv]): Point => [u + du, v + dv, z]);
}

/** The outline round a set of points, which is how a solid looks from afar. */
function hull(points: Screen[]) {
  const sorted = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const turn = (o: Screen, a: Screen, b: Screen) =>
    (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const half = (list: Screen[]) => {
    const out: Screen[] = [];
    for (const p of list) {
      while (out.length > 1 && turn(out.at(-2)!, out.at(-1)!, p) <= 0) {
        out.pop();
      }
      out.push(p);
    }
    return out.slice(0, -1);
  };
  return [...half(sorted), ...half(sorted.reverse())];
}

function makeCamera() {
  let cos = 1;
  let sin = 0;
  let flat = 0.5; // How much depth is foreshortened.
  let upright = 0.87; // And height.

  function aim(yaw: number, pitch: number) {
    cos = Math.cos((yaw * Math.PI) / 180);
    sin = Math.sin((yaw * Math.PI) / 180);
    flat = Math.sin((pitch * Math.PI) / 180);
    upright = Math.cos((pitch * Math.PI) / 180);
  }

  function project([u, v, z = 0]: Point): Screen {
    const du = u - WIDTH / 2;
    const dv = v - DEPTH / 2;
    return [
      CENTRE[0] + SCALE * (du * cos - dv * sin),
      CENTRE[1] + SCALE * ((du * sin + dv * cos) * flat - z * upright),
    ];
  }

  /** The spot at height z that is drawn at x, y. */
  function unproject([x, y]: Screen, z: number) {
    const across = (x - CENTRE[0]) / SCALE;
    const deep = ((y - CENTRE[1]) / SCALE + z * upright) / flat;
    return [
      across * cos + deep * sin + WIDTH / 2,
      deep * cos - across * sin + DEPTH / 2,
    ];
  }

  const path = (points: Screen[], closed = true) =>
    `M${points.map(([x, y]) => `${x.toFixed(2)} ${y.toFixed(2)}`).join("L")}${closed ? "Z" : ""}`;

  /** Lays a flat drawing, centred on 0 0, onto the plane at height z. */
  function lay(u: number, v: number, z: number) {
    const [x, y] = project([u, v, z]);
    const matrix = [cos, sin * flat, -sin, cos * flat].map((n) => n * SCALE);
    return `matrix(${[...matrix, x, y].map((n) => n.toFixed(4)).join(" ")})`;
  }

  return {
    aim,
    unproject,
    lay,
    line: (points: Point[], closed = true) => path(points.map(project), closed),
    solid: (points: Point[]) => path(hull(points.map(project))),
    /** Which way u and v run: +1 towards the viewer, -1 away. */
    facing: () => ({ u: sin >= 0 ? 1 : -1, v: cos >= 0 ? 1 : -1 }),
  };
}

export function createKeyboard(
  svg: SVGSVGElement,
  reducedMotion: boolean,
  onAction: (action: KeyAction) => void,
) {
  const camera = makeCamera();
  let { yaw, pitch } = HOME;
  // Every drawn line, so that turning the board can redraw them all.
  const redraws: (() => void)[] = [];

  function draw(parent: SVGElement, className: string, d: () => string) {
    const path = shape(className);
    const redraw = () => path.setAttribute("d", d());
    redraws.push(redraw);
    redraw();
    parent.append(path);
    return { path, redraw };
  }

  camera.aim(yaw, pitch);

  // The case and the PCB on it.
  const base = element("g");
  const caseBox = [-BEZEL, -BEZEL, WIDTH + BEZEL, DEPTH + BEZEL] as const;
  draw(base, "sil", () =>
    camera.solid([
      ...rounded([...caseBox], 9, -CASE_HEIGHT),
      ...rounded([...caseBox], 9, 0),
    ]),
  );
  draw(base, "nf lo", () => camera.line(rounded([...caseBox], 9, 0)));

  const keys = ROWS.flatMap((row, r) => {
    let x = 0;
    return row.map((w, column) => {
      const u0 = x * UNIT;
      const u1 = (x += w) * UNIT;
      return {
        u0,
        u1,
        u: (u0 + u1) / 2,
        v: (r + 0.5) * UNIT,
        row: r,
        column,
        full: ROW_HEIGHT[r],
        height: ROW_HEIGHT[r],
        target: ROW_HEIGHT[r],
        cap: element<SVGGElement>("g"),
      };
    });
  });
  type Key = (typeof keys)[number];

  const flatLine = (className: string, points: Point[], closed = true) =>
    draw(base, className, () => camera.line(points, closed));

  // Each row's scan line, stepping round the sockets at 45 degrees.
  ROWS.forEach((_, r) => {
    const v = (r + 1) * UNIT - 1.2;
    const steps = keys
      .filter((key) => key.row === r)
      .flatMap(({ u }): Point[] => [
        [u - 5, v - 2],
        [u - 3, v],
        [u + 3, v],
        [u + 5, v - 2],
      ]);
    flatLine("nf lo", [[-2, v - 2], ...steps, [WIDTH + 2, v - 2]], false);
  });

  for (const { u, v, row } of keys) {
    // A socket: its outline, centre hole, pin holes and trace.
    flatLine("nf lo", square(u, v, 5));
    flatLine("nf", circle(u, v, 1.7));
    flatLine("nf", circle(u - 2.8, v - 2, 0.8));
    flatLine("nf", circle(u + 1.8, v - 3.3, 0.8));
    const end = row === ROWS.length - 1 ? 3 : 5;
    flatLine(
      "nf lo",
      [
        [u + 1.8, v - 3.3],
        [u + 6, v - 3.3],
        [u + 6, v + end],
      ],
      false,
    );
  }

  // Screw holes, set between keys.
  for (const [u, v] of [
    [UNIT, UNIT],
    [WIDTH - 2 * UNIT, UNIT],
    [WIDTH / 2, 2 * UNIT],
    [UNIT * 2.25, DEPTH - UNIT],
    [WIDTH - UNIT * 2.75, DEPTH - UNIT],
  ]) {
    flatLine("nf", circle(u, v, 2));
  }

  const caps = keys.map((key) => {
    const v0 = key.row * UNIT;
    const inset = (by: number, z: number) =>
      rounded(
        [key.u0 + by, v0 + by, key.u1 - by, v0 + UNIT - by],
        by > 1 ? 2 : 2.6,
        z,
      );
    const side = draw(key.cap, "sil", () =>
      camera.solid([...inset(0.8, 1), ...inset(2.6, key.height)]),
    );
    const top = draw(key.cap, "nf lo", () =>
      camera.line(inset(2.6, key.height)),
    );
    const label = LABELS[`${key.row},${key.column}`];
    let redrawLabel = () => {};
    if (label) {
      const group = element<SVGGElement>("g", { class: "label" });
      if (label.text) {
        const text = element<SVGTextElement>("text", {
          "text-anchor": "middle",
          "dominant-baseline": "central",
        });
        text.textContent = label.text;
        group.append(text);
      } else {
        for (const [name, d] of Object.entries(label.icons!)) {
          group.append(
            element("path", {
              class: `nf icon ${name}`,
              d,
              // Centres the 24 unit box, then shrinks it to fit the cap.
              transform: "scale(0.25) translate(-12 -12)",
            }),
          );
        }
      }
      redrawLabel = () =>
        group.setAttribute(
          "transform",
          camera.lay(key.u, v0 + UNIT / 2, key.height),
        );
      redraws.push(redrawLabel);
      redrawLabel();
      key.cap.append(group);
      key.cap.setAttribute("role", "button");
      key.cap.setAttribute("tabindex", "0");
      key.cap.setAttribute("aria-label", label.name);
    }

    return {
      side: side.path,
      redraw: () => {
        side.redraw();
        top.redraw();
        redrawLabel();
      },
    };
  });

  const switchLayer = element("g");
  const capLayer = element("g");
  svg.append(base, switchLayer, capLayer);

  // Far things are painted first. Rows never overlap one another, nor keys
  // within a row, so ordering by row and then column is always right.
  let painted = "";
  let switches: { key: Key; group: SVGGElement }[] = [];

  function restack() {
    const facing = camera.facing();
    const order = `${facing.u},${facing.v}`;
    if (order === painted) return;
    painted = order;

    const byDepth = (a: Key, b: Key) =>
      (a.row - b.row) * facing.v || (a.column - b.column) * facing.u;
    capLayer.append(...[...keys].sort(byDepth).map((key) => key.cap));
    switchLayer.append(
      ...[...switches]
        .sort((a, b) => byDepth(a.key, b.key))
        .map((part) => part.group),
    );
  }
  restack();

  // Pressing keys.
  let lit: Key | null = null;
  let frame = 0;
  let last = 0;

  function step(now: number) {
    const ease = reducedMotion
      ? 1
      : 1 - Math.exp(-Math.min(now - last, 50) / 55);
    last = now;
    let moving = false;
    keys.forEach((key, i) => {
      if (key.height === key.target) return;
      key.height += (key.target - key.height) * ease;
      if (Math.abs(key.target - key.height) < 0.02) key.height = key.target;
      else moving = true;
      caps[i].redraw();
    });
    frame = moving ? requestAnimationFrame(step) : 0;
  }

  /** Moves the keys to their targets and outlines the one being pressed. */
  function settle(pressed: Key | null) {
    if (lit !== pressed) {
      if (lit) caps[keys.indexOf(lit)].side.classList.remove("hi");
      if (pressed) caps[keys.indexOf(pressed)].side.classList.add("hi");
      lit = pressed;
    }
    if (!frame) {
      last = performance.now();
      frame = requestAnimationFrame(step);
    }
  }

  function press(pressed: Key, at: number[], reach: number) {
    for (const key of keys) {
      const du = Math.max(key.u0 - at[0], 0, at[0] - key.u1);
      const v0 = key.row * UNIT;
      const dv = Math.max(v0 - at[1], 0, at[1] - v0 - UNIT);
      const share =
        key === pressed ? 1 : Math.max(0, 1 - Math.hypot(du, dv) / reach);
      key.target = key.full - TRAVEL * share;
    }
    settle(pressed);
  }

  // At rest, every key is all the way up.
  function rest() {
    for (const key of keys) key.target = key.full;
    settle(null);
  }

  /** The key under the pointer, and where on the ground it was hit. */
  function hit(event: MouseEvent) {
    const matrix = svg.getScreenCTM();
    if (!matrix) return;
    const { x, y } = new DOMPoint(event.clientX, event.clientY).matrixTransform(
      matrix.inverse(),
    );
    for (const key of keys) {
      const [u, v] = camera.unproject([x, y], key.full);
      if (
        u >= key.u0 &&
        u < key.u1 &&
        v >= key.row * UNIT &&
        v < (key.row + 1) * UNIT
      ) {
        return { key, at: [u, v] };
      }
    }
  }

  const labelOf = (key: Key) => LABELS[`${key.row},${key.column}`];

  function hover(event: PointerEvent) {
    const found = hit(event);
    svg.style.cursor = found && labelOf(found.key) ? "pointer" : "";
    if (found) press(found.key, found.at, REACH);
    else rest();
  }

  // Turning.
  function turnTo(nextYaw: number, nextPitch: number) {
    yaw = nextYaw;
    pitch = Math.min(Math.max(nextPitch, MIN_PITCH), MAX_PITCH);
    camera.aim(yaw, pitch);
    for (const redraw of redraws) redraw();
    restack();
  }

  let grab: { x: number; y: number; yaw: number; pitch: number } | null = null;
  // Tells a click apart from the end of a turn.
  let dragged = false;
  const listeners = new AbortController();
  const { signal } = listeners;
  const listen = <K extends keyof SVGSVGElementEventMap>(
    type: K,
    handler: (event: SVGSVGElementEventMap[K]) => void,
  ) => svg.addEventListener(type, handler, { signal });

  listen("pointerdown", (event) => {
    if (event.button !== 0) return;
    event.preventDefault();
    svg.setPointerCapture(event.pointerId);
    grab = { x: event.clientX, y: event.clientY, yaw, pitch };
    dragged = false;
    hover(event);
  });
  listen("pointermove", (event) => {
    if (!grab) return hover(event);
    const moved = Math.hypot(event.clientX - grab.x, event.clientY - grab.y);
    // Ignore jitter, so that a click doesn't turn the board.
    if (!dragged && moved < 5) return;
    dragged = true;
    svg.style.cursor = "";
    // The near edge follows the pointer.
    turnTo(
      grab.yaw - (event.clientX - grab.x) * 0.4,
      grab.pitch + (event.clientY - grab.y) * 0.3,
    );
  });
  listen("lostpointercapture", () => (grab = null));
  listen("pointerleave", () => {
    if (!grab) rest();
  });
  listen("click", (event) => {
    if (dragged) return;
    const found = hit(event);
    const label = found && labelOf(found.key);
    if (label) onAction(label.action);
  });
  listen("dblclick", (event) => {
    const found = hit(event);
    // Clicking a labelled key twice shouldn't also move the board.
    if (!found || !labelOf(found.key)) turnTo(HOME.yaw, HOME.pitch);
  });
  const focusedKey = (target: EventTarget | null) =>
    keys.find((key) => key.cap === target);
  listen("focusin", (event) => {
    const key = focusedKey(event.target);
    if (key) press(key, [key.u, key.v], REACH);
  });
  listen("focusout", rest);
  listen("keydown", (event) => {
    const key = focusedKey(event.target);
    if (key && (event.key === "Enter" || event.key === " ")) {
      event.preventDefault();
      if (!event.repeat) onAction(labelOf(key).action);
      return;
    }
    const turns: Record<string, [number, number]> = {
      ArrowLeft: [10, 0],
      ArrowRight: [-10, 0],
      ArrowUp: [0, -5],
      ArrowDown: [0, 5],
    };
    const turn = turns[event.key];
    if (!turn) return;
    event.preventDefault();
    turnTo(yaw + turn[0], pitch + turn[1]);
  });

  // Painted from the bottom up, so that higher parts hide lower ones.
  function drawSwitch(group: SVGGElement, u: number, v: number) {
    const part = (className: string, d: () => string) =>
      draw(group, className, d);
    const solid = (points: Point[]) =>
      part("sil", () => camera.solid(points));
    const line = (className: string, points: Point[], closed = true) =>
      part(className, () => camera.line(points, closed));
    const s = SWITCH;

    // The two metal pins, over the sockets' pin holes, and the plastic post.
    for (const [du, dv] of [
      [-2.8, -2],
      [1.8, -3.3],
    ]) {
      solid([
        ...circle(u + du, v + dv, 0.25, s.pins),
        ...circle(u + du, v + dv, 0.5, 0),
      ]);
    }
    solid([
      ...circle(u, v, 1, s.pins),
      ...circle(u, v, 1.45, s.pins / 2),
      ...circle(u, v, 1.45, 0),
    ]);

    // The bottom housing and its lip.
    const body = (half: number, z: number) => plate(u, v, half, half, z);
    solid([...body(s.body - 0.4, 0), ...body(s.body, s.lip)]);
    solid([...body(s.flange, s.lip), ...body(s.flange, s.seam)]);
    line("nf lo", body(s.flange, s.seam));

    // The top housing: a straight skirt, then a taper to a flat top.
    const top = (z: number) => plate(u, v, s.topU, s.topV, z);
    solid([...body(s.skirt, s.seam), ...body(s.skirt, s.shoulder)]);
    solid([...body(s.skirt, s.shoulder), ...top(s.top)]);
    line("nf lo", body(s.skirt, s.shoulder));
    line("nf", top(s.top));
    // The three corners of the taper that can face the viewer.
    for (const [a, b] of [
      [1, 1],
      [-1, 1],
      [1, -1],
    ]) {
      part("nf lo", () => {
        const facing = camera.facing();
        const du = a * facing.u;
        const dv = b * facing.v;
        const low = s.skirt - 0.25;
        return camera.line(
          [
            [u + du * low, v + dv * low, s.shoulder],
            [u + du * (s.topU - 0.25), v + dv * (s.topV - 0.25), s.top],
          ],
          false,
        );
      });
    }

    // The snap-fit latch, on whichever of the front and back is in view.
    part("sil", () => {
      const face = v + camera.facing().v * s.flange;
      return camera.line([
        [u - 2.5, face, 1.4],
        [u - 1.6, face, s.shoulder],
        [u + 1.6, face, s.shoulder],
        [u + 2.5, face, 1.4],
        [u + 1.3, face, 1.4],
        [u + 0.9, face, s.seam],
        [u - 0.9, face, s.seam],
        [u - 1.3, face, 1.4],
      ]);
    });

    // The window for an LED, then the stem in its collar.
    line("nf", circle(u, v + 2.7, 0.9, s.top));
    const collar = (z: number) => plate(u, v, 2.4, 1.9, z, 0.3);
    solid([...collar(s.top), ...collar(s.collar)]);
    line("nf", collar(s.collar));
    for (const [halfU, halfV] of [
      [s.arm, s.thick],
      [s.thick, s.arm],
    ]) {
      const end = (z: number): Point[] => [
        [u - halfU, v - halfV, z],
        [u + halfU, v - halfV, z],
        [u + halfU, v + halfV, z],
        [u - halfU, v + halfV, z],
      ];
      solid([...end(s.collar), ...end(s.stem)]);
    }
    line("sil", cross(u, v, s.stem));
  }

  // Assembly.
  const animations: Animation[] = [];
  // Until `play`, the board is bare.
  if (!reducedMotion) capLayer.style.visibility = "hidden";

  function drop(part: SVGElement, delay: number) {
    const animation = part.animate(
      [
        {
          transform: `translateY(-${DROP}px)`,
          opacity: 0,
          easing: "cubic-bezier(0.45, 0, 0.85, 0.55)", // gathers speed
        },
        { opacity: 1, offset: 0.3 },
        { transform: "translateY(0)", offset: 0.76, easing: "ease-out" },
        { transform: "translateY(-2.5px)", offset: 0.88, easing: "ease-in" },
        { transform: "translateY(0)", opacity: 1 },
      ],
      { duration: FALL, delay, fill: "backwards" },
    );
    animations.push(animation);
    return animation;
  }

  function play() {
    if (reducedMotion) return;

    const drawn = redraws.length;
    switches = keys.map((key) => {
      const group = element<SVGGElement>("g");
      drawSwitch(group, key.u, key.v);
      return { key, group };
    });
    painted = "";
    restack();
    capLayer.style.visibility = "";

    const landings = keys.map((key, i) => {
      const delay = (key.u / WIDTH) * SWEEP + key.row * ROW_LAG;
      drop(switches[i].group, delay);
      return drop(key.cap, CAPS_AT + delay).finished;
    });

    // Once every cap has landed the switches can't be seen.
    // Drop them, so that turning the board doesn't go on redrawing them.
    Promise.all(landings).then(
      () => {
        switchLayer.remove();
        switches = [];
        redraws.length = drawn;
      },
      () => {},
    );
  }

  function destroy() {
    listeners.abort();
    cancelAnimationFrame(frame);
    for (const animation of animations) animation.cancel();
    svg.replaceChildren();
  }

  return { play, destroy };
}
