// Panel: one panel of a comic page. Its artwork is cropped to the panel's
// shape (aspect ratio) around a focal point. The page grid decides where the
// panel goes and how big it is; the panel decides its shape, which stays the
// same at every screen size. Rendered in PHP (render.php) for srcset.
// Speech bubbles sit on top of the artwork (bubbles.tsx).

import {
  BlockControls,
  store as blockEditorStore,
  __experimentalColorGradientSettingsDropdown as ColorGradientSettingsDropdown,
  InspectorControls,
  MediaPlaceholder,
  MediaReplaceFlow,
  PanelColorSettings,
  useBlockProps,
  __experimentalUseMultipleOriginColorsAndGradients as useMultipleOriginColorsAndGradients,
} from "@wordpress/block-editor";
import { type BlockConfiguration, registerBlockType } from "@wordpress/blocks";
import {
  Button,
  Flex,
  FocalPointPicker,
  Notice,
  PanelBody,
  RangeControl,
  SelectControl,
  TextareaControl,
  __experimentalToggleGroupControl as ToggleGroupControl,
  __experimentalToggleGroupControlOption as ToggleGroupControlOption,
  ToolbarButton,
  __experimentalToolsPanelItem as ToolsPanelItem,
} from "@wordpress/components";
import { useDispatch, useSelect } from "@wordpress/data";
import { useRef, useState } from "@wordpress/element";
import { __, sprintf } from "@wordpress/i18n";
import type { CSSProperties } from "react";
import metadata from "./block.json";
import {
  BubbleStage,
  continueBubble,
  defaultFill,
  type Fill,
  family,
  fillOf,
  newBubble,
  type PanelBubble,
  removeBubble,
  restyle,
  SHADOW_MAX,
  setFill,
  stageHeight,
} from "./bubbles";
import {
  BORDER_DEFAULT,
  BORDER_MAX,
  type BorderAlign,
  DEFAULT_LOOK,
  type FocalPoint,
  LAYER_MAX,
  type Look,
  lookVars,
  type MobileLook,
  mobileLook,
  OFFSET_MAX,
} from "./look";
import "./style.css";

type Attributes = Look & {
  id?: number;
  url?: string;
  alt: string;
  aspectRatio: string;
  bubbles: PanelBubble[];
  outlines: string;
  lettering: string;
  overhang: boolean;
  mobile: MobileLook;
};

const LOOK_KEYS = Object.keys(DEFAULT_LOOK).concat([
  "borderColor",
  "borderGradient",
]) as (keyof Look)[];

// The editor's device preview: Mobile edits the look for phones; Desktop
// and Tablet edit it for every size (tablets get no look of their own).
type Device = "Desktop" | "Tablet" | "Mobile";

type Media = { id: number; url: string; alt?: string };

type Attachment = { media_details?: { width?: number; height?: number } };

const SHAPES = [
  { label: __("Square (1:1)", "twilight-of-steel-core"), value: "1/1" },
  { label: __("Landscape (4:3)", "twilight-of-steel-core"), value: "4/3" },
  { label: __("Landscape (3:2)", "twilight-of-steel-core"), value: "3/2" },
  { label: __("Wide (16:9)", "twilight-of-steel-core"), value: "16/9" },
  { label: __("Panoramic (21:9)", "twilight-of-steel-core"), value: "21/9" },
  { label: __("Strip (3:1)", "twilight-of-steel-core"), value: "3/1" },
  { label: __("Portrait (3:4)", "twilight-of-steel-core"), value: "3/4" },
  { label: __("Portrait (2:3)", "twilight-of-steel-core"), value: "2/3" },
  { label: __("Tall (9:16)", "twilight-of-steel-core"), value: "9/16" },
];

const BUBBLE_STYLES = [
  { label: __("Speech", "twilight-of-steel-core"), value: "speech" },
  { label: __("Shout", "twilight-of-steel-core"), value: "shout" },
  { label: __("Thought", "twilight-of-steel-core"), value: "thought" },
  { label: __("Caption", "twilight-of-steel-core"), value: "caption" },
  { label: __("Ellipse", "twilight-of-steel-core"), value: "ellipse" },
  { label: __("Pointed arcs", "twilight-of-steel-core"), value: "pointedArcs" },
  { label: __("Circle", "twilight-of-steel-core"), value: "circle" },
  { label: __("Rectangle", "twilight-of-steel-core"), value: "rectangle" },
  { label: __("Text only", "twilight-of-steel-core"), value: "none" },
];

const TEXT_SIZES = [
  { label: __("Small", "twilight-of-steel-core"), value: "22" },
  { label: __("Medium", "twilight-of-steel-core"), value: "28" },
  { label: __("Large", "twilight-of-steel-core"), value: "36" },
  { label: __("Huge", "twilight-of-steel-core"), value: "48" },
];

const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);

// Says which look the settings beside it edit, and how to edit the other.
function DeviceNote({ device }: { device: Device }) {
  const message =
    device === "Mobile"
      ? __(
          "Editing phones (480px and narrower). Anything not set here follows the other sizes; offsets start at 0. Switch the preview to Desktop to edit those.",
          "twilight-of-steel-core",
        )
      : device === "Tablet"
        ? __(
            "Tablets use the same settings as desktop. Switch the preview to Mobile to set some for phones.",
            "twilight-of-steel-core",
          )
        : __(
            "For every size. Switch the preview to Mobile to set some for phones.",
            "twilight-of-steel-core",
          );
  return (
    <Notice
      status={device === "Mobile" ? "warning" : "info"}
      isDismissible={false}
    >
      {message}
    </Notice>
  );
}

// block.json is read as plain JSON, so literal fields (category and so on)
// are widened to string; the cast restores the block.json shape.
// A bubble's fill: a colour, or a gradient from top to bottom, and its drop
// shadow. Captions start with a gradient and a shadow; the rest are white.
function BubbleFill({
  fill,
  linked,
  onChange,
  onReset,
}: {
  fill: Fill;
  linked: boolean;
  onChange: (fill: Fill) => void;
  onReset: () => void;
}) {
  const gradient = fill.colors.length > 1;
  const [top, bottom = top] = fill.colors;
  const setColor = (index: number, color?: string) => {
    const colors = [...fill.colors];
    colors[index] = color || "transparent";
    onChange({ ...fill, colors });
  };

  return (
    <PanelColorSettings
      title={__("Bubble fill", "twilight-of-steel-core")}
      enableAlpha
      colorSettings={
        gradient
          ? [
              {
                label: __("Top", "twilight-of-steel-core"),
                value: top,
                onChange: (color?: string) => setColor(0, color),
              },
              {
                label: __("Bottom", "twilight-of-steel-core"),
                value: bottom,
                onChange: (color?: string) => setColor(1, color),
              },
            ]
          : [
              {
                label: __("Colour", "twilight-of-steel-core"),
                value: top,
                onChange: (color?: string) => setColor(0, color),
              },
            ]
      }
    >
      <div style={{ display: "grid", gap: 16 }}>
        <ToggleGroupControl
          __next40pxDefaultSize
          __nextHasNoMarginBottom
          isBlock
          label={__("Fill", "twilight-of-steel-core")}
          help={
            linked
              ? __(
                  "For all of this speech's linked bubbles.",
                  "twilight-of-steel-core",
                )
              : undefined
          }
          value={gradient ? "gradient" : "solid"}
          onChange={(value) =>
            onChange({
              ...fill,
              colors:
                value === "gradient"
                  ? [top, gradient ? bottom : "#DFB28B"]
                  : [top],
            })
          }
        >
          <ToggleGroupControlOption
            value="solid"
            label={__("Solid", "twilight-of-steel-core")}
          />
          <ToggleGroupControlOption
            value="gradient"
            label={__("Gradient", "twilight-of-steel-core")}
          />
        </ToggleGroupControl>
        <RangeControl
          __next40pxDefaultSize
          __nextHasNoMarginBottom
          label={__("Shadow", "twilight-of-steel-core")}
          help={__(
            "How far the drop shadow falls behind the bubble.",
            "twilight-of-steel-core",
          )}
          value={fill.shadow}
          min={0}
          max={SHADOW_MAX}
          onChange={(shadow?: number) =>
            onChange({ ...fill, shadow: shadow ?? 0 })
          }
        />
        <Button variant="secondary" onClick={onReset}>
          {__("Reset to the style's fill", "twilight-of-steel-core")}
        </Button>
      </div>
    </PanelColorSettings>
  );
}

registerBlockType<Attributes>(metadata as BlockConfiguration<Attributes>, {
  edit: ({ attributes, setAttributes, isSelected, clientId }) => {
    const {
      id,
      url,
      alt,
      aspectRatio,
      bubbles,
      outlines,
      lettering,
      overhang,
    } = attributes;
    // An empty object comes back from the server as an empty array.
    const mobile: MobileLook = Array.isArray(attributes.mobile)
      ? {}
      : attributes.mobile;

    // Which look the controls edit: phones' with the preview on Mobile.
    const device = useSelect(
      (select) =>
        (
          select("core/editor") as { getDeviceType?: () => Device } | undefined
        )?.getDeviceType?.() ?? "Desktop",
      [],
    );
    const isMobile = device === "Mobile";
    const desktop = Object.fromEntries(
      LOOK_KEYS.map((key) => [key, attributes[key]]),
    ) as Look;
    const look = isMobile ? mobileLook(desktop, mobile) : desktop;
    const {
      borderWidth,
      borderColor,
      borderGradient,
      borderAlign,
      offsetX,
      offsetY,
      layer,
      focalPoint,
    } = look;

    // Changes the look being edited. For phones, a value left undefined goes
    // back to following the rest. The colour control calls two handlers in a
    // row, so phones' look is kept in a ref rather than read from props.
    const mobileRef = useRef(mobile);
    mobileRef.current = mobile;
    const setLook = (changes: Partial<Look>) => {
      if (!isMobile) {
        setAttributes(changes);
        return;
      }
      const next: MobileLook = { ...mobileRef.current };
      for (const [key, value] of Object.entries(changes)) {
        if (value === undefined) delete next[key as keyof Look];
        else Object.assign(next, { [key]: value });
      }
      mobileRef.current = next;
      setAttributes({ mobile: next });
    };
    // Whether a value differs from where it'd otherwise come from: the
    // default for every size, or the rest for phones.
    const isSet = (key: keyof Look) =>
      isMobile
        ? key in mobile
        : JSON.stringify(attributes[key]) !== JSON.stringify(DEFAULT_LOOK[key]);
    const reset = (key: keyof Look) =>
      setLook({ [key]: isMobile ? undefined : DEFAULT_LOOK[key] });
    const resetAll = (keys: (keyof Look)[]) => (attrs: Partial<Attributes>) =>
      isMobile
        ? {
            ...attrs,
            mobile: Object.fromEntries(
              Object.entries(mobileRef.current).filter(
                ([key]) => !keys.includes(key as keyof Look),
              ),
            ),
          }
        : {
            ...attrs,
            ...Object.fromEntries(keys.map((key) => [key, DEFAULT_LOOK[key]])),
          };
    // Labels say which look they're for.
    const forDevice = (label: string) =>
      isMobile
        ? // translators: %s: a setting's name.
          sprintf(__("%s · Phones", "twilight-of-steel-core"), label)
        : label;

    const blockProps = useBlockProps({
      // Bubbles that hang over the edge stay above the neighbouring panels;
      // while it's being edited, any bubble might.
      className: overhang || isSelected ? "has-overhang" : undefined,
      style: {
        aspectRatio,
        ...lookVars(desktop, "d"),
        ...lookVars(mobile, "m"),
      } as CSSProperties,
      // A selected block can be dragged by any part of it, which takes over
      // drags on the panel: comical-js's tail handles lose theirs to it. The
      // panel's bubbles are edited while it's selected, so it's moved with
      // the toolbar's drag handle instead.
      ...(isSelected && { draggable: false }),
    });
    // The theme's colours and gradients, as the colour controls offer them.
    const colorSettings = useMultipleOriginColorsAndGradients();
    const stageRef = useRef<HTMLDivElement>(null);
    // The outlines are re-exported after each bubble change; fold that into
    // the change's undo step, so one undo reverts both.
    const { __unstableMarkNextChangeAsNotPersistent: markNotPersistent } =
      useDispatch(blockEditorStore);
    const [activeId, setActiveId] = useState<string | null>(null);
    const active = bubbles.find((b) => b.id === activeId);

    const setBubbles = (next: PanelBubble[]) =>
      setAttributes({ bubbles: next });
    const updateActive = (changes: Partial<PanelBubble>) =>
      active &&
      setBubbles(
        bubbles.map((b) => (b.id === active.id ? { ...b, ...changes } : b)),
      );

    // The artwork's own shape, offered as a panel shape, in lowest terms so
    // a 900×900 image matches the 1/1 preset.
    const imageShape = useSelect(
      (select) => {
        if (!id) return undefined;
        const media = (
          select("core") as {
            getMedia: (id: number) => Attachment | undefined;
          }
        ).getMedia(id);
        const { width, height } = media?.media_details ?? {};
        if (!width || !height) return undefined;
        const divisor = gcd(width, height);
        return `${width / divisor}/${height / divisor}`;
      },
      [id],
    );

    const onSelect = (media: Media) =>
      setAttributes({ id: media.id, url: media.url, alt: media.alt ?? "" });

    if (!url) {
      return (
        <figure {...blockProps}>
          <MediaPlaceholder
            icon="format-image"
            labels={{
              title: __("Panel", "twilight-of-steel-core"),
              instructions: __(
                "Upload or choose the panel's artwork.",
                "twilight-of-steel-core",
              ),
            }}
            accept="image/*"
            allowedTypes={["image"]}
            onSelect={onSelect}
          />
        </figure>
      );
    }

    const shapes = SHAPES.some((shape) => shape.value === aspectRatio)
      ? SHAPES
      : [...SHAPES, { label: aspectRatio, value: aspectRatio }];

    return (
      <>
        <BlockControls group="other">
          <MediaReplaceFlow
            mediaId={id}
            mediaURL={url}
            accept="image/*"
            allowedTypes={["image"]}
            onSelect={onSelect}
            name={__("Replace artwork", "twilight-of-steel-core")}
          />
          <ToolbarButton
            icon="format-chat"
            label={__("Add bubble", "twilight-of-steel-core")}
            onClick={() => {
              const bubble = newBubble(bubbles, stageHeight(aspectRatio));
              setBubbles([...bubbles, bubble]);
              setActiveId(bubble.id);
            }}
          />
        </BlockControls>
        <InspectorControls group="styles">
          <PanelBody title={__("Overlap", "twilight-of-steel-core")}>
            <DeviceNote device={device} />
            <RangeControl
              __next40pxDefaultSize
              __nextHasNoMarginBottom
              label={forDevice(__("Offset X (%)", "twilight-of-steel-core"))}
              help={__(
                "Moves the panel from its place, by a share of its width. Negative is left.",
                "twilight-of-steel-core",
              )}
              value={offsetX}
              min={-OFFSET_MAX}
              max={OFFSET_MAX}
              step={1}
              allowReset
              onChange={(value?: number) =>
                value === undefined
                  ? reset("offsetX")
                  : setLook({ offsetX: value })
              }
            />
            <RangeControl
              __next40pxDefaultSize
              __nextHasNoMarginBottom
              label={forDevice(__("Offset Y (%)", "twilight-of-steel-core"))}
              help={__(
                "By a share of its height. Negative is up.",
                "twilight-of-steel-core",
              )}
              value={offsetY}
              min={-OFFSET_MAX}
              max={OFFSET_MAX}
              step={1}
              allowReset
              onChange={(value?: number) =>
                value === undefined
                  ? reset("offsetY")
                  : setLook({ offsetY: value })
              }
            />
            <RangeControl
              __next40pxDefaultSize
              __nextHasNoMarginBottom
              label={forDevice(__("Layer", "twilight-of-steel-core"))}
              help={__(
                "Where panels overlap, higher layers are drawn on top.",
                "twilight-of-steel-core",
              )}
              value={layer}
              min={0}
              max={LAYER_MAX}
              step={1}
              allowReset
              onChange={(value?: number) =>
                value === undefined ? reset("layer") : setLook({ layer: value })
              }
            />
          </PanelBody>
        </InspectorControls>
        <InspectorControls group="border">
          <ToolsPanelItem
            panelId={clientId}
            label={forDevice(__("Border width", "twilight-of-steel-core"))}
            isShownByDefault
            hasValue={() => isSet("borderWidth")}
            onDeselect={() => reset("borderWidth")}
            resetAllFilter={resetAll(["borderWidth"])}
          >
            <RangeControl
              __next40pxDefaultSize
              __nextHasNoMarginBottom
              label={forDevice(
                __("Border width (px)", "twilight-of-steel-core"),
              )}
              value={borderWidth}
              min={0}
              max={BORDER_MAX}
              step={1}
              onChange={(value?: number) =>
                setLook({ borderWidth: value ?? BORDER_DEFAULT })
              }
            />
          </ToolsPanelItem>
          <ColorGradientSettingsDropdown
            __experimentalIsRenderedInSidebar
            panelId={clientId}
            settings={[
              {
                label: forDevice(__("Border colour", "twilight-of-steel-core")),
                colorValue: borderColor,
                gradientValue: borderGradient,
                isShownByDefault: true,
                // One or the other: picking either, the control clears the
                // other itself (calling its handler with no value), so each
                // handler sets only its own.
                onColorChange: (value?: string) =>
                  setLook({ borderColor: value || undefined }),
                onGradientChange: (value?: string) =>
                  setLook({ borderGradient: value || undefined }),
                resetAllFilter: resetAll(["borderColor", "borderGradient"]),
              },
            ]}
            {...colorSettings}
          />
          <ToolsPanelItem
            panelId={clientId}
            label={forDevice(__("Border position", "twilight-of-steel-core"))}
            isShownByDefault
            hasValue={() => isSet("borderAlign")}
            onDeselect={() => reset("borderAlign")}
            resetAllFilter={resetAll(["borderAlign"])}
          >
            <ToggleGroupControl
              __next40pxDefaultSize
              __nextHasNoMarginBottom
              isBlock
              label={forDevice(__("Border position", "twilight-of-steel-core"))}
              help={__(
                "Where the border sits on the panel's edge. The panel keeps its size.",
                "twilight-of-steel-core",
              )}
              value={borderAlign}
              onChange={(value) =>
                setLook({ borderAlign: value as BorderAlign })
              }
            >
              <ToggleGroupControlOption
                value="inside"
                label={__("Inside", "twilight-of-steel-core")}
              />
              <ToggleGroupControlOption
                value="center"
                label={__("Centre", "twilight-of-steel-core")}
              />
              <ToggleGroupControlOption
                value="outside"
                label={__("Outside", "twilight-of-steel-core")}
              />
            </ToggleGroupControl>
          </ToolsPanelItem>
        </InspectorControls>
        <InspectorControls>
          <PanelBody title={__("Panel", "twilight-of-steel-core")}>
            <SelectControl
              __next40pxDefaultSize
              label={__("Shape", "twilight-of-steel-core")}
              help={__(
                "Stays the same on every screen size.",
                "twilight-of-steel-core",
              )}
              value={aspectRatio}
              options={shapes}
              onChange={(value: string) =>
                setAttributes({ aspectRatio: value })
              }
            />
            {imageShape && imageShape !== aspectRatio && (
              <div style={{ marginBlockEnd: 16 }}>
                <Button
                  variant="secondary"
                  size="compact"
                  onClick={() => setAttributes({ aspectRatio: imageShape })}
                >
                  {__("Use the artwork's shape", "twilight-of-steel-core")}
                </Button>
              </div>
            )}
            <DeviceNote device={device} />
            <FocalPointPicker
              __nextHasNoMarginBottom
              label={forDevice(__("Focal point", "twilight-of-steel-core"))}
              help={__(
                "Kept in view when the artwork is cropped.",
                "twilight-of-steel-core",
              )}
              url={url}
              value={focalPoint}
              onChange={(value: FocalPoint) => setLook({ focalPoint: value })}
            />
            <TextareaControl
              __nextHasNoMarginBottom
              label={__("Description", "twilight-of-steel-core")}
              help={__(
                "What happens in this panel, for readers using a screen reader.",
                "twilight-of-steel-core",
              )}
              value={alt}
              onChange={(value: string) => setAttributes({ alt: value })}
            />
          </PanelBody>
          {active && (
            <>
              <PanelBody title={__("Bubble", "twilight-of-steel-core")}>
                <SelectControl
                  __next40pxDefaultSize
                  label={__("Style", "twilight-of-steel-core")}
                  value={active.spec.style}
                  options={BUBBLE_STYLES}
                  help={
                    family(bubbles, active).length > 1
                      ? __(
                          "For all of this speech's linked bubbles.",
                          "twilight-of-steel-core",
                        )
                      : undefined
                  }
                  onChange={(style: string) => {
                    // Linked bubbles share the first one's style.
                    const restyled = new Map(
                      family(bubbles, active).map((b) => [
                        b.id,
                        restyle(stageRef.current, b, style),
                      ]),
                    );
                    setBubbles(
                      bubbles.map((b) => {
                        const spec = restyled.get(b.id);
                        return spec ? { ...b, spec } : b;
                      }),
                    );
                  }}
                />
                <SelectControl
                  __next40pxDefaultSize
                  label={__("Text size", "twilight-of-steel-core")}
                  value={String(active.size)}
                  options={TEXT_SIZES}
                  onChange={(size: string) =>
                    updateActive({ size: Number(size) })
                  }
                />
                <RangeControl
                  __next40pxDefaultSize
                  label={__("Width", "twilight-of-steel-core")}
                  value={active.width}
                  min={80}
                  max={900}
                  step={10}
                  onChange={(width?: number) =>
                    width && updateActive({ width })
                  }
                />
                <Flex justify="flex-start" wrap>
                  <Button
                    variant="secondary"
                    onClick={() => {
                      const next = continueBubble(
                        stageRef.current,
                        bubbles,
                        active,
                        stageHeight(aspectRatio),
                      );
                      setBubbles(next.bubbles);
                      setActiveId(next.added.id);
                    }}
                  >
                    {__("Continue speech", "twilight-of-steel-core")}
                  </Button>
                  <Button
                    variant="secondary"
                    isDestructive
                    onClick={() => {
                      setBubbles(
                        removeBubble(stageRef.current, bubbles, active.id),
                      );
                      setActiveId(null);
                    }}
                  >
                    {__("Delete bubble", "twilight-of-steel-core")}
                  </Button>
                </Flex>
                <p className="components-base-control__help">
                  {__(
                    "Continue speech adds a bubble linked to this one, for the same speaker after a pause. Apart, they're joined by a connector; overlapping, their outlines merge.",
                    "twilight-of-steel-core",
                  )}
                </p>
              </PanelBody>
              <BubbleFill
                fill={fillOf(active)}
                linked={family(bubbles, active).length > 1}
                onChange={(fill) => setBubbles(setFill(bubbles, active, fill))}
                onReset={() =>
                  setBubbles(
                    setFill(bubbles, active, defaultFill(active.spec.style)),
                  )
                }
              />
            </>
          )}
        </InspectorControls>
        <figure {...blockProps}>
          <img src={url} alt={alt} />
          <BubbleStage
            stageRef={stageRef}
            bubbles={bubbles}
            aspectRatio={aspectRatio}
            outlines={outlines}
            lettering={lettering}
            isEditing={isSelected}
            activeId={activeId}
            onChangeBubbles={setBubbles}
            onChangeDrawing={(drawing) => {
              if (
                drawing.outlines === outlines &&
                drawing.lettering === lettering &&
                drawing.overhang === overhang
              )
                return;
              // Outlines redrawn for new lettering are a change of their
              // own, to be saved; otherwise they follow a bubble change.
              if (drawing.lettering === lettering) markNotPersistent();
              setAttributes(drawing);
            }}
            onActivate={setActiveId}
          />
        </figure>
      </>
    );
  },
  // Rendered in PHP (render.php).
  save: () => null,
});
