// Star map: a sector of space, its star systems and the factions that hold
// them. Territory and borders are worked out from where the systems are
// (geometry.ts), so moving a system or changing who holds it redraws the
// borders. Drag systems on the map to move them; pick one to rename it,
// change its faction, or set how far it reaches and how hard it pushes its
// borders in the sidebar. Claim points shape borders without being shown.

import { InspectorControls, useBlockProps } from "@wordpress/block-editor";
import { type BlockConfiguration, registerBlockType } from "@wordpress/blocks";
import {
  Button,
  ColorPalette,
  Dropdown,
  Flex,
  FlexBlock,
  PanelBody,
  Placeholder,
  RangeControl,
  SelectControl,
  TextControl,
  ToggleControl,
} from "@wordpress/components";
import { useEffect, useRef, useState } from "@wordpress/element";
import { __ } from "@wordpress/i18n";
import metadata from "./block.json";
import { drawMap, type MapView } from "./draw";
import {
  type Faction,
  INFLUENCE_MAX,
  REACH_MAX,
  REACH_MIN,
  type Sector,
  type StarSystem,
} from "./geometry";
import { SAMPLE_SECTOR } from "./sample";
import "./style.css";

type Attributes = Sector;

const COLORS = [
  "#e0533d",
  "#3d8fe0",
  "#d9b23a",
  "#4fbf7a",
  "#a35de0",
  "#e07ab8",
  "#5dd6d6",
  "#c9d1e0",
].map((color) => ({ color, name: color }));

// Where to put a new system: of a few random spots away from the edges, the
// one farthest from every system already there, so it doesn't land on one.
function openSpot(width: number, height: number, systems: StarSystem[]) {
  let best = { x: Math.round(width / 2), y: Math.round(height / 2) };
  let bestDistance = -1;
  for (let i = 0; i < 40; i++) {
    const x = Math.round(width * (0.1 + 0.8 * Math.random()));
    const y = Math.round(height * (0.1 + 0.8 * Math.random()));
    const distance = Math.min(
      ...systems.map((s) => Math.hypot(s.x - x, s.y - y)),
    );
    if (distance > bestDistance) {
      best = { x, y };
      bestDistance = distance;
    }
  }
  return best;
}

const newId = (prefix: string) =>
  `${prefix}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

registerBlockType<Attributes>(metadata as BlockConfiguration<Attributes>, {
  edit: function Edit({ attributes, setAttributes, isSelected }) {
    const { width, height, reach, lanes, factions, systems } = attributes;
    const svgRef = useRef<SVGSVGElement>(null);
    const mapRef = useRef<MapView>(null);
    const [picked, setPicked] = useState<string>();

    // The map's callbacks see the latest systems through this.
    const systemsRef = useRef(systems);
    systemsRef.current = systems;

    useEffect(() => {
      if (!svgRef.current) return;
      const map = drawMap(svgRef.current, attributes, {
        onPick: setPicked,
        onMove: (id, x, y) =>
          setAttributes({
            systems: systemsRef.current.map((s) =>
              s.id === id ? { ...s, x, y } : s,
            ),
          }),
      });
      mapRef.current = map;
      return () => map.destroy();
      // Drawn once; changes go through update() below.
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [systems.length > 0]);

    useEffect(() => {
      mapRef.current?.update(
        { width, height, reach, lanes, factions, systems },
        picked,
      );
    }, [width, height, reach, lanes, factions, systems, picked]);

    const blockProps = useBlockProps({
      // Dragging a system shouldn't drag the block.
      ...(isSelected && { draggable: false }),
    });

    if (!systems.length) {
      return (
        <div {...blockProps}>
          <Placeholder
            icon="star-filled"
            label={__("Star Map", "twilight-of-steel-core")}
            instructions={__(
              "Map a sector: place star systems and give them to factions, and their borders are drawn for you.",
              "twilight-of-steel-core",
            )}
          >
            <Button
              variant="primary"
              onClick={() => setAttributes(structuredClone(SAMPLE_SECTOR))}
            >
              {__("Start from a sample sector", "twilight-of-steel-core")}
            </Button>
            <Button
              variant="secondary"
              onClick={() =>
                setAttributes({
                  systems: [
                    {
                      id: newId("s"),
                      name: __("New system", "twilight-of-steel-core"),
                      x: width / 2,
                      y: height / 2,
                    },
                  ],
                })
              }
            >
              {__("Start empty", "twilight-of-steel-core")}
            </Button>
          </Placeholder>
        </div>
      );
    }

    const system = systems.find((s) => s.id === picked);
    const setSystem = (change: Partial<StarSystem>) =>
      setAttributes({
        systems: systems.map((s) =>
          s.id === picked ? { ...s, ...change } : s,
        ),
      });
    const setFaction = (id: string, change: Partial<Faction>) =>
      setAttributes({
        factions: factions.map((f) => (f.id === id ? { ...f, ...change } : f)),
      });

    return (
      <>
        <InspectorControls>
          <PanelBody
            title={
              system?.hidden
                ? __("Claim point", "twilight-of-steel-core")
                : __("System", "twilight-of-steel-core")
            }
          >
            {system ? (
              <>
                {system.hidden ? (
                  <p>
                    {__(
                      "Claims space for its faction like a system, but isn't shown on the site. Use it to shape borders.",
                      "twilight-of-steel-core",
                    )}
                  </p>
                ) : (
                  <TextControl
                    __next40pxDefaultSize
                    label={__("Name", "twilight-of-steel-core")}
                    value={system.name}
                    onChange={(name) => setSystem({ name })}
                  />
                )}
                <SelectControl
                  __next40pxDefaultSize
                  label={__("Held by", "twilight-of-steel-core")}
                  value={system.faction ?? ""}
                  options={[
                    {
                      value: "",
                      label: __("Unclaimed", "twilight-of-steel-core"),
                    },
                    ...factions.map((f) => ({ value: f.id, label: f.name })),
                  ]}
                  onChange={(faction) =>
                    setSystem({ faction: faction || undefined })
                  }
                />
                <RangeControl
                  __next40pxDefaultSize
                  label={__("Reach", "twilight-of-steel-core")}
                  help={__(
                    "How far its territory reaches into empty space. Reset to follow the sector's.",
                    "twilight-of-steel-core",
                  )}
                  value={system.reach ?? reach}
                  min={REACH_MIN}
                  max={REACH_MAX}
                  allowReset
                  resetFallbackValue={reach}
                  onChange={(value) =>
                    setSystem({
                      reach:
                        value === undefined || value === reach
                          ? undefined
                          : value,
                    })
                  }
                />
                <RangeControl
                  __next40pxDefaultSize
                  label={__("Influence", "twilight-of-steel-core")}
                  help={__(
                    "Pushes its borders with neighbouring systems away from it, deeper into theirs.",
                    "twilight-of-steel-core",
                  )}
                  value={system.influence ?? 0}
                  min={0}
                  max={INFLUENCE_MAX}
                  step={5}
                  allowReset
                  resetFallbackValue={0}
                  onChange={(value) =>
                    setSystem({ influence: value || undefined })
                  }
                />
                <Button
                  variant="secondary"
                  isDestructive
                  onClick={() => {
                    setAttributes({
                      systems: systems.filter((s) => s.id !== picked),
                    });
                    setPicked(undefined);
                  }}
                >
                  {system.hidden
                    ? __("Remove claim point", "twilight-of-steel-core")
                    : __("Remove system", "twilight-of-steel-core")}
                </Button>
              </>
            ) : (
              <p>
                {__(
                  "Pick a system or claim point on the map to edit it, or drag it to move it.",
                  "twilight-of-steel-core",
                )}
              </p>
            )}
            <Flex justify="flex-start" style={{ marginTop: 16 }}>
              <Button
                variant="secondary"
                onClick={() => {
                  const id = newId("s");
                  setAttributes({
                    systems: [
                      ...systems,
                      {
                        id,
                        name: __("New system", "twilight-of-steel-core"),
                        ...openSpot(width, height, systems),
                        faction: system?.faction,
                      },
                    ],
                  });
                  setPicked(id);
                }}
              >
                {__("Add system", "twilight-of-steel-core")}
              </Button>
              <Button
                variant="secondary"
                disabled={!factions.length}
                onClick={() => {
                  const id = newId("c");
                  // Next to the picked system, for its faction; or else in
                  // open space for the first faction.
                  const spot = system
                    ? {
                        x: Math.round(
                          Math.min(
                            width,
                            system.x + (system.reach ?? reach) / 2,
                          ),
                        ),
                        y: Math.round(system.y),
                      }
                    : openSpot(width, height, systems);
                  setAttributes({
                    systems: [
                      ...systems,
                      {
                        id,
                        name: __("Claim point", "twilight-of-steel-core"),
                        ...spot,
                        faction: system?.faction ?? factions[0]?.id,
                        hidden: true,
                      },
                    ],
                  });
                  setPicked(id);
                }}
              >
                {__("Add claim point", "twilight-of-steel-core")}
              </Button>
            </Flex>
          </PanelBody>

          <PanelBody title={__("Factions", "twilight-of-steel-core")}>
            {factions.map((faction) => (
              <Flex
                key={faction.id}
                align="flex-end"
                style={{ marginBottom: 12 }}
              >
                <Dropdown
                  popoverProps={{ placement: "left-start" }}
                  renderToggle={({ onToggle }) => (
                    <Button
                      onClick={onToggle}
                      label={__("Colour", "twilight-of-steel-core")}
                      style={{
                        width: 32,
                        height: 32,
                        marginBottom: 4,
                        borderRadius: "50%",
                        background: faction.color,
                      }}
                    />
                  )}
                  renderContent={() => (
                    <div style={{ padding: 16, width: 260 }}>
                      <ColorPalette
                        colors={COLORS}
                        value={faction.color}
                        clearable={false}
                        onChange={(color) =>
                          color && setFaction(faction.id, { color })
                        }
                      />
                    </div>
                  )}
                />
                <FlexBlock>
                  <TextControl
                    __next40pxDefaultSize
                    label={__("Name", "twilight-of-steel-core")}
                    hideLabelFromVision
                    value={faction.name}
                    onChange={(name) => setFaction(faction.id, { name })}
                  />
                </FlexBlock>
                <Button
                  icon="trash"
                  label={__("Remove faction", "twilight-of-steel-core")}
                  onClick={() =>
                    setAttributes({
                      factions: factions.filter((f) => f.id !== faction.id),
                      systems: systems.map((s) =>
                        s.faction === faction.id
                          ? { ...s, faction: undefined }
                          : s,
                      ),
                    })
                  }
                />
              </Flex>
            ))}
            <p>
              <Button
                variant="secondary"
                onClick={() =>
                  setAttributes({
                    factions: [
                      ...factions,
                      {
                        id: newId("f"),
                        name: __("New faction", "twilight-of-steel-core"),
                        color: COLORS[factions.length % COLORS.length].color,
                      },
                    ],
                  })
                }
              >
                {__("Add faction", "twilight-of-steel-core")}
              </Button>
            </p>
          </PanelBody>

          <PanelBody title={__("Sector", "twilight-of-steel-core")}>
            <RangeControl
              __next40pxDefaultSize
              label={__("Reach", "twilight-of-steel-core")}
              help={__(
                "How far a system's territory reaches, unless it has its own. Space farther from every system is unclaimed.",
                "twilight-of-steel-core",
              )}
              value={reach}
              min={40}
              max={300}
              onChange={(value) => setAttributes({ reach: value ?? 130 })}
            />
            <ToggleControl
              label={__("Hyperlanes", "twilight-of-steel-core")}
              help={__(
                "Lines between neighbouring systems within reach of each other.",
                "twilight-of-steel-core",
              )}
              checked={lanes}
              onChange={(value) => setAttributes({ lanes: value })}
            />
          </PanelBody>
        </InspectorControls>

        <figure {...blockProps}>
          <svg ref={svgRef} viewBox={`0 0 ${width} ${height}`} />
          {factions.length > 0 && (
            <ul className="twilight-star-map__legend">
              {factions.map((f) => (
                <li
                  key={f.id}
                  style={{ "--faction": f.color } as React.CSSProperties}
                >
                  {f.name}
                </li>
              ))}
            </ul>
          )}
        </figure>
      </>
    );
  },
});
