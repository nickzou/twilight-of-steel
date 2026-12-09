// A panel's look: its border, overlap and focal point. Each is set for every
// screen size and can be set again for phones (WordPress's @mobile
// breakpoint, 480px and narrower), where anything not set for phones follows
// the rest. The look goes onto the panel as custom properties, --twilight-d-*
// for every size and --twilight-m-* for phones, which style.css turns into
// the panel's styles. render.php does the same on the site.

export type BorderAlign = "inside" | "center" | "outside";

export type FocalPoint = { x: number; y: number };

export type Look = {
  // The border's width in px, its colour or a gradient in its place, and
  // where it sits on the panel's edge (style.css).
  borderWidth: number;
  borderColor?: string;
  borderGradient?: string;
  borderAlign: BorderAlign;
  // The panel's offset from its place in the page grid, in percent of its
  // own width and height (so it scales with the panel), and its layer,
  // higher drawing over lower.
  offsetX: number;
  offsetY: number;
  layer: number;
  // Kept in view when the artwork is cropped.
  focalPoint: FocalPoint;
};

// What's set for phones only.
export type MobileLook = Partial<Look>;

export const BORDER_MAX = 10;
export const BORDER_DEFAULT = 3;
export const OFFSET_MAX = 50;
export const LAYER_MAX = 10;

export const DEFAULT_LOOK: Look = {
  borderWidth: BORDER_DEFAULT,
  borderAlign: "inside",
  offsetX: 0,
  offsetY: 0,
  layer: 0,
  focalPoint: { x: 0.5, y: 0.5 },
};

const ALIGN_SHARE: Record<BorderAlign, number> = {
  inside: 0,
  center: 0.5,
  outside: 1,
};

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

// The look on phones: what's set for them, the rest as on every size. Except
// offsets, which start at 0 (panels stack on phones, and would be pushed
// off-screen); and the colour and gradient, which go together, since one
// replaces the other.
export function mobileLook(look: Look, mobile: MobileLook): Look {
  const ownColor = "borderColor" in mobile || "borderGradient" in mobile;
  return {
    ...look,
    offsetX: 0,
    offsetY: 0,
    ...mobile,
    borderColor: ownColor ? mobile.borderColor : look.borderColor,
    borderGradient: ownColor ? mobile.borderGradient : look.borderGradient,
  };
}

// The custom properties for a look: all of it (--twilight-d-*), or what's set
// for phones (--twilight-m-*).
export function lookVars(
  look: Partial<Look>,
  prefix: "d" | "m",
): Record<string, string> {
  const vars: Record<string, string> = {};
  const set = (name: string, value: string) => {
    vars[`--twilight-${prefix}-${name}`] = value;
  };

  if (look.borderWidth !== undefined) {
    set("stroke-width", `${clamp(look.borderWidth, 0, BORDER_MAX)}px`);
  }
  if (look.borderColor) set("stroke-color", look.borderColor);
  if (look.borderGradient) {
    set("border-gradient", look.borderGradient);
  } else if (prefix === "m" && "borderColor" in look) {
    // A colour for phones replaces a gradient set for every size.
    set("border-gradient", "none");
  }
  if (look.borderAlign !== undefined) {
    set("stroke-align", String(ALIGN_SHARE[look.borderAlign] ?? 0));
  }
  if (look.offsetX) {
    set("offset-x", `${clamp(look.offsetX, -OFFSET_MAX, OFFSET_MAX)}%`);
  }
  if (look.offsetY) {
    set("offset-y", `${clamp(look.offsetY, -OFFSET_MAX, OFFSET_MAX)}%`);
  }
  if (look.layer) {
    set("layer", String(clamp(Math.round(look.layer), 0, LAYER_MAX)));
  }
  if (look.focalPoint) {
    const { x, y } = look.focalPoint;
    set("focal", `${clamp(x, 0, 1) * 100}% ${clamp(y, 0, 1) * 100}%`);
  }
  return vars;
}
