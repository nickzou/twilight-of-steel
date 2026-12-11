// Speech bubbles over a panel's artwork, edited with comical-js.
//
// Bubbles live on a stage STAGE_WIDTH units wide (and as tall as the panel's
// shape makes it), scaled to fit the panel, so their positions and tails
// mean the same thing at any size. comical-js draws the outlines and tails
// around each bubble's text while the panel is selected. The outlines are
// exported as a static SVG as they change, which is what the site shows:
// readers never load comical-js. render.php lays the text out with the same
// proportions, in percentages and container units.
//
// comical-js isn't bundled: it's loaded into the editor's canvas iframe
// (inc/comic-blocks.php), and used from the panel's own window.

import { RichText } from "@wordpress/block-editor";
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "@wordpress/element";
import { __ } from "@wordpress/i18n";
import type { BubbleSpec } from "comicaljs";
import type { PointerEvent as ReactPointerEvent, RefObject } from "react";

// Width of the stage in units. render.php relies on the same number.
export const STAGE_WIDTH = 1000;

export type PanelBubble = {
  id: string;
  // Rich text (bold, italic).
  text: string;
  // Top-left corner and width, in stage units.
  x: number;
  y: number;
  width: number;
  // Font size, in stage units.
  size: number;
  // comical-js's description of the outline and tails. Tail points are in
  // stage units too.
  spec: BubbleSpec;
};

export const stageHeight = (aspectRatio: string): number => {
  const [w, h] = aspectRatio.split("/").map(Number);
  return w > 0 && h > 0 ? (STAGE_WIDTH * h) / w : STAGE_WIDTH;
};

type ComicalJS = typeof import("comicaljs");

// comical-js as loaded in the window an element belongs to.
const comical = (element: Element): ComicalJS => {
  const view = element.ownerDocument.defaultView as
    | (Window & { ComicalJS?: ComicalJS })
    | null;
  if (!view?.ComicalJS) {
    throw new Error("comical-js isn't loaded in the editor canvas.");
  }
  return view.ComicalJS;
};

// Bubbles can hang over the panel's edge, by up to half their size and
// STAGE_MARGIN units at most. comical-js only draws inside its container,
// so the stage reaches that far past the panel on every side. Bubble
// positions and tails are stored relative to the panel; on the stage they're
// STAGE_MARGIN further in.
export const STAGE_MARGIN = 200;

// How far a bubble may hang over the edge, on each axis.
const overhangLimit = (size: number) => Math.min(size / 2, STAGE_MARGIN);

// Tail points moved by a distance on both axes. Rounded, so moving them
// onto the stage and back gives the same numbers.
function shiftTails(spec: BubbleSpec, by: number): BubbleSpec {
  const move = (value: number) => Math.round((value + by) * 1000) / 1000;
  return {
    ...spec,
    tails: (spec.tails ?? []).map((tail) => ({
      ...tail,
      tipX: move(tail.tipX),
      tipY: move(tail.tipY),
      midpointX: move(tail.midpointX),
      midpointY: move(tail.midpointY),
    })),
  };
}

// comical-js keeps the spec in a data-bubble attribute, as JSON with
// backticks for quotes. Its tails are in stage coordinates.
const specAttribute = (spec: BubbleSpec): string =>
  JSON.stringify(shiftTails(spec, STAGE_MARGIN)).replace(/"/g, "`");

// A bubble's spec as comical-js has it, with its tails back relative to the
// panel.
const specOf = (element: HTMLElement): BubbleSpec =>
  shiftTails(comical(element).Bubble.getBubbleSpec(element), -STAGE_MARGIN);

// The inset for a saved outline drawing, so it lines up with the panel. Its
// viewBox says how far past the panel it reaches; drawings from before
// bubbles could hang over the edge stop at the panel. render.php does the
// same.
export function outlinesInset(svg: string, aspectRatio: string): string {
  const width = Number(/viewBox="0 0 ([\d.]+)/i.exec(svg)?.[1] ?? STAGE_WIDTH);
  const margin = Math.max(0, (width - STAGE_WIDTH) / 2);
  if (!margin) return "0";
  const percent = (of: number) => `${-((margin / of) * 100).toFixed(3)}%`;
  return `${percent(stageHeight(aspectRatio))} ${percent(STAGE_WIDTH)}`;
}

// Whether anything drawn on the stage (a bubble or a tail) reaches past the
// panel, so the panel has to sit above its neighbours.
function overhangs(stage: HTMLElement, height: number): boolean {
  const outside = (x: number, y: number) =>
    x < 0 || y < 0 || x > STAGE_WIDTH || y > height;
  for (const element of stage.querySelectorAll<HTMLElement>("[data-bubble]")) {
    const left = element.offsetLeft - STAGE_MARGIN;
    const top = element.offsetTop - STAGE_MARGIN;
    if (
      outside(left, top) ||
      outside(left + element.offsetWidth, top + element.offsetHeight)
    ) {
      return true;
    }
    for (const tail of specOf(element).tails ?? []) {
      if (outside(tail.tipX, tail.tipY)) return true;
    }
  }
  return false;
}

const bubbleElement = (
  stage: HTMLElement | null,
  id: string,
): HTMLElement | null =>
  stage?.querySelector<HTMLElement>(`[data-bubble-id="${id}"]`) ?? null;

// Loads the bubble lettering in each style bubble text can use, so comical-js
// measures text in it. A browser fetches a font only once text needs it, which
// for a panel's first bubble is after comical-js has measured it. The family
// is a theme's --twilight-bubble-font, or the default in style.css.
function loadBubbleFont(stage: HTMLElement): Promise<unknown> {
  const family =
    getComputedStyle(stage).getPropertyValue("--twilight-bubble-font").trim() ||
    '"Anime Ace"';
  const { fonts } = stage.ownerDocument;
  return Promise.all(
    ["", "bold ", "italic ", "italic bold "].map((style) =>
      fonts.load(`${style}1em ${family}`).catch(() => []),
    ),
  );
}

// Bump when a change to the bubbles' CSS (padding, line height) changes how
// much room text takes, so saved outlines are redrawn to fit.
const LETTERING_VERSION = 1;

// What the outlines were measured with: the lettering's font and how the
// bubbles lay it out. Saved with the outlines; a panel whose outlines were
// measured with other lettering has them redrawn (see BubbleStage).
export function letteringOf(stage: HTMLElement): string {
  const bubble = stage.querySelector(".twilight-bubble") ?? stage;
  return `${getComputedStyle(bubble).fontFamily}; v${LETTERING_VERSION}`;
}

// comical-js draws each bubble's outline asynchronously, then the tails once
// every outline is in place. Resolves when it has, or after two seconds.
function outlinesDrawn(stage: HTMLElement): Promise<void> {
  const { Comical } = comical(stage);
  const ready = () => {
    const data = Comical.activeContainers.get(stage) as
      | {
          batchInitializing?: boolean;
          bubbleList: { outline?: unknown }[];
        }
      | undefined;
    return (
      !data ||
      (!data.batchInitializing &&
        data.bubbleList.every((bubble) => bubble.outline !== undefined))
    );
  };
  return new Promise((resolve) => {
    const started = Date.now();
    const check = () => {
      if (ready() || Date.now() - started > 2000) {
        requestAnimationFrame(() => resolve());
      } else {
        setTimeout(check, 20);
      }
    };
    check();
  });
}

// Redraws one panel's outlines without selecting it, and returns them. One
// panel at a time: comical-js draws in a shared paper.js scope.
let redrawing: Promise<unknown> = Promise.resolve();
function redrawOutlines(
  stage: HTMLElement,
  height: number,
): Promise<Drawing | null> {
  const run = async () => {
    await loadBubbleFont(stage);
    const { Comical } = comical(stage);
    // Gone, or being edited (and exported) meanwhile.
    if (!stage.isConnected || Comical.activeContainers.has(stage)) return null;
    Comical.convertBubbleJsonToCanvas(stage);
    try {
      await outlinesDrawn(stage);
      // Selecting another panel stops every drawing, this one too: try
      // again next time the chapter is opened, rather than save nothing.
      if (!Comical.activeContainers.has(stage)) return null;
      return drawingOf(stage, height);
    } finally {
      if (Comical.activeContainers.has(stage))
        Comical.convertCanvasToSvgImg(stage);
      for (const svg of stage.querySelectorAll("svg.comical-generated"))
        svg.remove();
    }
  };
  const result = redrawing.then(run, run);
  redrawing = result.catch(() => null);
  return result;
}

// What's saved of the drawing: the outlines, what they were measured with,
// and whether they reach past the panel.
export type Drawing = {
  outlines: string;
  lettering: string;
  overhang: boolean;
};

const drawingOf = (stage: HTMLElement, height: number): Drawing => ({
  outlines: exportOutlines(stage),
  lettering: letteringOf(stage),
  overhang: overhangs(stage, height),
});

// The outlines as a standalone SVG for the site, scaled to the panel by CSS.
// Without the comical-generated class, so comical-js never mistakes a saved
// drawing for one of its own.
function exportOutlines(stage: HTMLElement): string {
  const copy = stage.cloneNode(true) as HTMLElement;
  comical(stage).Comical.exportSvgToCopyOfParent(stage, copy);
  const svg = copy.querySelector("svg.comical-generated");
  if (!svg) return "";
  svg.removeAttribute("class");
  svg.removeAttribute("width");
  svg.removeAttribute("height");
  // comical-js sizes its canvas, and so the viewBox, to make up for the
  // stage's scale; the drawing itself is in stage units.
  svg.setAttribute("viewBox", `0 0 ${stage.offsetWidth} ${stage.offsetHeight}`);
  svg.setAttribute("preserveAspectRatio", "none");
  return svg.outerHTML;
}

export function newBubble(bubbles: PanelBubble[], height: number): PanelBubble {
  const width = 280;
  const x = (STAGE_WIDTH - width) / 2;
  const y = Math.round(height * 0.15);
  return {
    id: Math.random().toString(36).slice(2, 10),
    text: "",
    x,
    y,
    width,
    size: 28,
    spec: {
      version: "1.0",
      style: "speech",
      // Bubbles sharing a level are one family whose outlines merge, so each
      // gets its own.
      level: Math.max(0, ...bubbles.map((b) => b.spec.level ?? 0)) + 1,
      tails: [
        {
          tipX: x + width / 2 - 60,
          tipY: Math.min(height - 20, y + 260),
          midpointX: x + width / 2 - 20,
          midpointY: Math.min(height - 60, y + 180),
          autoCurve: true,
        },
      ],
    },
  };
}

// Linked bubbles: one speaker's speech split across bubbles, read in order.
// In comical-js they're a family, sharing a level, each with its own order.
// The first (the parent) points its tail at the speaker and sets the style
// for all of them; each of the others has a joiner, a short tail to the one
// before it, drawn as a connector when they're apart. Where they overlap,
// their outlines merge instead.

// A bubble's family, in order. A bubble with no level is on its own.
export function family(
  bubbles: PanelBubble[],
  bubble: PanelBubble,
): PanelBubble[] {
  if (bubble.spec.level === undefined) return [bubble];
  return bubbles
    .filter((b) => b.spec.level === bubble.spec.level)
    .sort((a, b) => (a.spec.order ?? 0) - (b.spec.order ?? 0));
}

// A bubble's height on the stage, while it's drawn; a guess from its text
// size otherwise.
const heightOf = (stage: HTMLElement | null, bubble: PanelBubble) =>
  bubbleElement(stage, bubble.id)?.offsetHeight ?? bubble.size * 3;

const centreOf = (stage: HTMLElement | null, bubble: PanelBubble) => ({
  x: bubble.x + bubble.width / 2,
  y: bubble.y + heightOf(stage, bubble) / 2,
});

// The joiner from a bubble to the one before it, as initializeChild in
// comical-js makes it: from centre to centre. comical-js keeps it attached
// as either moves.
function joiner(
  stage: HTMLElement | null,
  bubble: PanelBubble,
  before: PanelBubble,
): BubbleSpec["tails"][number] {
  const root = centreOf(stage, bubble);
  const tip = centreOf(stage, before);
  return {
    tipX: Math.round(tip.x),
    tipY: Math.round(tip.y),
    midpointX: Math.round((root.x + tip.x) / 2),
    midpointY: Math.round((root.y + tip.y) / 2),
    joiner: true,
    autoCurve: true,
  };
}

// Continue a bubble's speech in a new bubble, linked after the last of its
// family: below it, or beside it if there's no room below.
export function continueBubble(
  stage: HTMLElement | null,
  bubbles: PanelBubble[],
  from: PanelBubble,
  height: number,
): { bubbles: PanelBubble[]; added: PanelBubble } {
  // A bubble from before families get its own level now.
  const level =
    from.spec.level ??
    Math.max(0, ...bubbles.map((b) => b.spec.level ?? 0)) + 1;
  const linked = bubbles.map((b) =>
    // Order 0 counts as none in comical-js, so a family starts at 1.
    b.id === from.id && (!b.spec.order || b.spec.level === undefined)
      ? { ...b, spec: { ...b.spec, level, order: b.spec.order || 1 } }
      : b,
  );
  const members = family(linked, linked.find((b) => b.id === from.id) ?? from);
  const parent = members[0];
  const last = members[members.length - 1];

  const gap = 60;
  const lastHeight = heightOf(stage, last);
  const clampX = (x: number) =>
    Math.round(Math.max(0, Math.min(STAGE_WIDTH - last.width, x)));
  let x = clampX(last.x + 40);
  let y = last.y + lastHeight + gap;
  if (y + lastHeight > height) {
    x = clampX(last.x + last.width + gap);
    y = last.y;
  }

  const added: PanelBubble = {
    id: Math.random().toString(36).slice(2, 10),
    text: "",
    x,
    y: Math.round(Math.max(0, y)),
    width: last.width,
    size: last.size,
    spec: {
      version: parent.spec.version,
      style: parent.spec.style,
      outerBorderColor: parent.spec.outerBorderColor,
      level,
      order: (last.spec.order ?? 1) + 1,
      tails: [],
    },
  };
  added.spec.tails = [joiner(stage, added, last)];
  return { bubbles: [...linked, added], added };
}

// Remove a bubble, keeping the rest of its family linked: if it was the
// first, the next takes over its tail to the speaker.
export function removeBubble(
  stage: HTMLElement | null,
  bubbles: PanelBubble[],
  id: string,
): PanelBubble[] {
  const gone = bubbles.find((b) => b.id === id);
  const rest = bubbles.filter((b) => b.id !== id);
  if (!gone || gone.spec.level === undefined) return rest;

  const members = family(rest, gone);
  const relinked = new Map<string, PanelBubble>();
  members.forEach((bubble, k) => {
    const tails =
      k === 0
        ? bubble.spec.tails.some((t) => t.joiner)
          ? gone.spec.tails.filter((t) => !t.joiner)
          : bubble.spec.tails
        : [joiner(stage, bubble, members[k - 1])];
    relinked.set(bubble.id, {
      ...bubble,
      spec: {
        ...bubble.spec,
        // The new first bubble sets the style for the rest.
        style: members[0].spec.style,
        tails,
      },
    });
  });
  return rest.map((b) => relinked.get(b.id) ?? b);
}

// A bubble's fill: one colour, or several for a gradient from top to bottom
// (comical-js spaces them evenly), and how far its drop shadow falls, in
// stage units. Linked bubbles share it, as they share a style.
export type Fill = { colors: string[]; shadow: number };

export const SHADOW_MAX = 12;

// What comical-js gives each style (Bubble.getDefaultBubbleSpec): a white
// to tan gradient and a shadow for captions, see-through for text only,
// white for the rest.
export function defaultFill(style: string): Fill {
  if (style === "caption") return { colors: ["#FFFFFF", "#DFB28B"], shadow: 5 };
  if (style === "none") return { colors: ["transparent"], shadow: 0 };
  return { colors: ["#FFFFFF"], shadow: 0 };
}

export function fillOf(bubble: PanelBubble): Fill {
  const fallback = defaultFill(bubble.spec.style);
  return {
    colors: bubble.spec.backgroundColors?.length
      ? bubble.spec.backgroundColors
      : fallback.colors,
    shadow: bubble.spec.shadowOffset ?? fallback.shadow,
  };
}

// Set the fill of a bubble and the bubbles linked to it. Stored in full,
// defaults too: comical-js only fills in a style's defaults when a bubble is
// made or restyled.
export function setFill(
  bubbles: PanelBubble[],
  bubble: PanelBubble,
  fill: Fill,
): PanelBubble[] {
  const ids = new Set(family(bubbles, bubble).map((b) => b.id));
  return bubbles.map((b) =>
    ids.has(b.id)
      ? {
          ...b,
          spec: {
            ...b.spec,
            backgroundColors: fill.colors,
            shadowOffset: fill.shadow,
          },
        }
      : b,
  );
}

// Switch a bubble to another comical-js style, keeping its tail and level.
// Works on the live element, so only while editing.
export function restyle(
  stage: HTMLElement | null,
  bubble: PanelBubble,
  style: string,
): BubbleSpec {
  const element = bubbleElement(stage, bubble.id);
  if (!element) return { ...bubble.spec, style };
  const { Bubble } = comical(element);
  new Bubble(element).mergeWithNewBubbleProps({ style });
  return specOf(element);
}

type StageProps = {
  stageRef: RefObject<HTMLDivElement | null>;
  bubbles: PanelBubble[];
  aspectRatio: string;
  outlines: string;
  // What the outlines were measured with (letteringOf).
  lettering: string;
  isEditing: boolean;
  activeId: string | null;
  onChangeBubbles: (bubbles: PanelBubble[]) => void;
  onChangeDrawing: (drawing: Drawing) => void;
  onActivate: (id: string | null) => void;
};

export function BubbleStage({
  stageRef,
  bubbles,
  aspectRatio,
  outlines,
  lettering,
  isEditing,
  activeId,
  onChangeBubbles,
  onChangeDrawing,
  onActivate,
}: StageProps) {
  const [scale, setScale] = useState(1);
  const outlinesRef = useRef<HTMLDivElement>(null);
  const height = stageHeight(aspectRatio);

  // Effects that comical-js triggers need the current values, not the ones
  // from the render that set them up.
  const latest = useRef({
    bubbles,
    onChangeBubbles,
    onChangeDrawing,
    onActivate,
  });
  latest.current = { bubbles, onChangeBubbles, onChangeDrawing, onActivate };

  // Every change to the bubbles goes through here, which keeps
  // latest.current.bubbles up to date at once, not only on the next render.
  // comical-js reacts to a change before that render (bold text is wider,
  // so it redraws the outline and rewrites the spec), and copying its spec
  // into the bubbles as they were before would undo the change.
  const changeBubbles = (next: PanelBubble[]) => {
    latest.current.bubbles = next;
    latest.current.onChangeBubbles(next);
  };

  // Scale the stage to the panel's width.
  useLayoutEffect(() => {
    const panel = stageRef.current?.parentElement;
    if (!panel) return;
    const observer = new ResizeObserver(() =>
      setScale(panel.clientWidth / STAGE_WIDTH),
    );
    observer.observe(panel);
    return () => observer.disconnect();
  }, [stageRef]);

  // The saved outlines, shown while comical-js isn't drawing them live.
  useEffect(() => {
    if (outlinesRef.current)
      outlinesRef.current.innerHTML = isEditing ? "" : outlines;
  }, [outlines, isEditing]);

  // Outlines measured with other lettering (an older font, say) no longer
  // fit their text: redraw them when the chapter is opened, so saving it
  // brings the site up to date.
  const hasBubbles = bubbles.length > 0;
  useEffect(() => {
    const stage = stageRef.current;
    if (isEditing || !hasBubbles || !stage) return;
    if (lettering === letteringOf(stage)) return;
    let cancelled = false;
    redrawOutlines(stage, height).then((drawing) => {
      if (!cancelled && drawing) latest.current.onChangeDrawing(drawing);
    });
    return () => {
      cancelled = true;
    };
  }, [lettering, isEditing, hasBubbles, stageRef, height]);

  // comical-js runs while the panel is selected. It sizes each outline to its
  // bubble's text, so it waits for the lettering font (assets/css/bubble-font.css):
  // measured in a fallback font, the outlines wouldn't fit on the site.
  useEffect(() => {
    const stage = stageRef.current;
    if (!isEditing || !stage) return;

    let stop: (() => void) | undefined;
    let cancelled = false;
    loadBubbleFont(stage).then(() => {
      if (!cancelled) stop = startComical(stage);
    });
    return () => {
      cancelled = true;
      stop?.();
    };
  }, [isEditing, stageRef]);

  // Starts comical-js on the stage; returns a function that stops it.
  function startComical(stage: HTMLDivElement): () => void {
    const { Comical } = comical(stage);
    Comical.startEditing([stage]);
    Comical.setActiveBubbleListener((element) =>
      latest.current.onActivate(element?.dataset.bubbleId ?? null),
    );

    // Dragging a tail rewrites the bubble's data-bubble attribute; copy the
    // new spec into the block's attributes.
    const observer = new MutationObserver(() => {
      const current = latest.current.bubbles;
      let changed = false;
      const next = current.map((bubble) => {
        const element = bubbleElement(stage, bubble.id);
        if (!element) return bubble;
        const spec = specOf(element);
        if (JSON.stringify(spec) === JSON.stringify(bubble.spec)) return bubble;
        changed = true;
        return { ...bubble, spec };
      });
      if (changed) changeBubbles(next);
    });
    observer.observe(stage, {
      subtree: true,
      attributes: true,
      attributeFilter: ["data-bubble"],
    });

    return () => {
      observer.disconnect();
      latest.current.onChangeDrawing(drawingOf(stage, height));
      Comical.setActiveBubbleListener(undefined);
      Comical.stopEditing();
      // stopEditing leaves its own SVG in the stage; the saved copy is shown instead.
      for (const svg of stage.querySelectorAll("svg.comical-generated"))
        svg.remove();
      latest.current.onActivate(null);
    };
  }

  // Redraw when bubbles are added, removed, restyled or refilled. (Moves and text
  // changes comical-js notices by itself.)
  const shape = bubbles
    .map(
      (b) =>
        `${b.id}:${b.spec.style}:${b.spec.level}:${b.spec.order}:${b.spec.backgroundColors}:${b.spec.shadowOffset}`,
    )
    .join();
  useEffect(() => {
    const stage = stageRef.current;
    if (!isEditing || !stage) return;
    const { Comical } = comical(stage);
    if (Comical.activeContainers.has(stage)) Comical.update(stage);
  }, [shape, isEditing, stageRef]);

  // Keep the saved outlines in step while editing, so saving with the panel
  // still selected stores the latest drawing.
  useEffect(() => {
    if (!isEditing) return;
    const timer = setTimeout(() => {
      const stage = stageRef.current;
      if (stage && comical(stage).Comical.activeContainers.has(stage)) {
        latest.current.onChangeDrawing(drawingOf(stage, height));
      }
    }, 400);
    return () => clearTimeout(timer);
  }, [bubbles, isEditing, stageRef]);

  // A new bubble, still empty, is ready to type into.
  useEffect(() => {
    const bubble = latest.current.bubbles.find((b) => b.id === activeId);
    if (!isEditing || !bubble || bubble.text) return;
    bubbleElement(stageRef.current, bubble.id)
      ?.querySelector<HTMLElement>("[contenteditable]")
      ?.focus();
  }, [activeId, isEditing, stageRef]);

  const update = (id: string, changes: Partial<PanelBubble>) =>
    changeBubbles(
      latest.current.bubbles.map((b) =>
        b.id === id ? { ...b, ...changes } : b,
      ),
    );

  // Moving a bubble: comical-js draws tails but leaves placement to us.
  const startMove = (event: ReactPointerEvent, bubble: PanelBubble) => {
    event.preventDefault();
    event.stopPropagation();
    const handle = event.currentTarget as HTMLElement;
    handle.setPointerCapture(event.pointerId);
    const start = {
      x: event.clientX,
      y: event.clientY,
      bubbleX: bubble.x,
      bubbleY: bubble.y,
    };
    const element = bubbleElement(stageRef.current, bubble.id);
    const move = (e: PointerEvent) => {
      const x = start.bubbleX + (e.clientX - start.x) / scale;
      const y = start.bubbleY + (e.clientY - start.y) / scale;
      const clamp = (value: number, size: number, room: number) => {
        const over = overhangLimit(size);
        return Math.round(Math.max(-over, Math.min(room - size + over, value)));
      };
      changeBubbles(
        latest.current.bubbles.map((b) =>
          b.id === bubble.id
            ? {
                ...b,
                x: clamp(x, b.width, STAGE_WIDTH),
                y: clamp(y, element?.offsetHeight ?? 0, height),
              }
            : b,
        ),
      );
    };
    const end = () => {
      handle.removeEventListener("pointermove", move);
      handle.removeEventListener("pointerup", end);
      handle.removeEventListener("pointercancel", end);
    };
    handle.addEventListener("pointermove", move);
    handle.addEventListener("pointerup", end);
    handle.addEventListener("pointercancel", end);
  };

  return (
    <>
      <div
        className="twilight-bubbles__outlines"
        ref={outlinesRef}
        style={{
          inset: isEditing ? 0 : outlinesInset(outlines, aspectRatio),
        }}
      />
      <div
        ref={stageRef}
        className={`twilight-bubbles__stage${isEditing ? " is-editing" : ""}`}
        style={{
          width: STAGE_WIDTH + 2 * STAGE_MARGIN,
          height: height + 2 * STAGE_MARGIN,
          transform: `scale(${scale}) translate(${-STAGE_MARGIN}px, ${-STAGE_MARGIN}px)`,
        }}
      >
        {bubbles.map((bubble) => (
          <div
            key={bubble.id}
            className={`twilight-bubble is-${bubble.spec.style}${bubble.id === activeId ? " is-active" : ""}`}
            data-bubble={specAttribute(bubble.spec)}
            data-bubble-id={bubble.id}
            style={{
              left: bubble.x + STAGE_MARGIN,
              top: bubble.y + STAGE_MARGIN,
              width: bubble.width,
              fontSize: bubble.size,
            }}
            onPointerDown={(event) => {
              if (!isEditing) return;
              comical(event.currentTarget).Comical.activateElement(
                event.currentTarget,
              );
              onActivate(bubble.id);
            }}
          >
            {isEditing && bubble.id === activeId && (
              <button
                type="button"
                className="twilight-bubble__move"
                aria-label={__("Move bubble", "twilight-of-steel-core")}
                onPointerDown={(event) => startMove(event, bubble)}
              >
                ✥
              </button>
            )}
            <RichText
              tagName="div"
              className="twilight-bubble__text"
              identifier={`bubble-${bubble.id}`}
              value={bubble.text}
              allowedFormats={["core/bold", "core/italic"]}
              placeholder={__("Speech…", "twilight-of-steel-core")}
              onChange={(text: string) => update(bubble.id, { text })}
            />
          </div>
        ))}
      </div>
    </>
  );
}
