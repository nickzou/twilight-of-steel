// The design system's icons (Twilight of Steel Design System › Icon), for
// block editor code. icons.json is the one copy of the drawings: PHP prints
// the same SVG from it (inc/icons.php), so a block's editor view and its
// rendered page match.
//
// Each icon is a single path on a 16px grid, drawn with a 1.5px line in the
// text colour. Beside text, size 12–16; standing alone, 20–24 with a label.
// chevron-left isn't in the design system: it's chevron-right mirrored, for
// the comic reader's Previous button.

import icons from "./icons.json";

export type IconName = keyof typeof icons;

export const iconNames = Object.keys(icons) as IconName[];

type Props = {
  name: IconName;
  /** Width and height in pixels. CSS can override it, in ems say. */
  size?: number;
  /**
   * What the icon means, when no text beside it says so. Without one the
   * icon is decorative and hidden from screen readers.
   */
  label?: string;
  className?: string;
};

export function Icon({ name, size = 16, label, className }: Props) {
  return (
    <svg
      className={className ? `twilight-icon ${className}` : "twilight-icon"}
      viewBox="0 0 16 16"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="square"
      strokeLinejoin="miter"
      focusable="false"
      role={label ? "img" : undefined}
      aria-label={label || undefined}
      aria-hidden={label ? undefined : true}
    >
      <path d={icons[name]} />
    </svg>
  );
}
