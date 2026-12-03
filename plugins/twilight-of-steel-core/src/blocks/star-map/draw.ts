// Draws a sector into an <svg> with D3: a starfield, each faction's
// territory as a soft glow with a crisp border, hyperlanes, and the systems
// with their names. Pans and zooms on the site and in the editor; in the
// editor, systems can also be picked and dragged.

import { drag } from "d3-drag";
import { type Selection, select } from "d3-selection";
import { type ZoomTransform, zoom, zoomIdentity } from "d3-zoom";
import {
  type Cell,
  type Point,
  reachOf,
  type Sector,
  type StarSystem,
  sectorGeometry,
} from "./geometry";

export type MapOptions = {
  // In the editor: a system was picked, or dragged to a new place.
  onPick?: (id: string) => void;
  onMove?: (id: string, x: number, y: number) => void;
};

export type MapView = {
  update: (sector: Sector, picked?: string) => void;
  destroy: () => void;
};

const MAX_ZOOM = 8;
const STARS_PER_MEGAPIXEL = 400;

// Every map gets its own ids for its clip paths and filters.
let maps = 0;

// The same starfield each time for the same size of map.
function starfield(width: number, height: number) {
  let seed = width * 7919 + height;
  const random = () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const count = Math.round((width * height * STARS_PER_MEGAPIXEL) / 1e6);
  return Array.from({ length: count }, () => ({
    x: random() * width,
    y: random() * height,
    r: 0.3 + random() ** 3 * 1.4,
    opacity: 0.25 + random() * 0.6,
  }));
}

const ring = (points: Point[]) => `M${points.join("L")}Z`;
const segments = (edges: [Point, Point][]) =>
  edges.map(([a, b]) => `M${a}L${b}`).join("");

export function drawMap(
  svg: SVGSVGElement,
  first: Sector,
  options: MapOptions = {},
): MapView {
  const id = `twilight-star-map-${++maps}`;
  const root = select(svg);
  root.selectAll("*").remove();
  // The editor ignores the pointer over SVGs in blocks unless they say
  // whether they can be dragged.
  root.attr("draggable", "false");

  const defs = root.append("defs");
  // Territories blur into a glow; borders get a faint halo.
  defs
    .append("filter")
    .attr("id", `${id}-glow`)
    .attr("x", "-20%")
    .attr("y", "-20%")
    .attr("width", "140%")
    .attr("height", "140%")
    .append("feGaussianBlur")
    .attr("stdDeviation", 10);
  const halo = defs
    .append("filter")
    .attr("id", `${id}-halo`)
    .attr("x", "-10%")
    .attr("y", "-10%")
    .attr("width", "120%")
    .attr("height", "120%");
  halo
    .append("feGaussianBlur")
    .attr("stdDeviation", 2.5)
    .attr("result", "blur");
  const merge = halo.append("feMerge");
  merge.append("feMergeNode").attr("in", "blur");
  merge.append("feMergeNode").attr("in", "SourceGraphic");
  const clips = defs.append("g");

  const viewport = root
    .append("g")
    .attr("class", "twilight-star-map__viewport");
  const stars = viewport.append("g").attr("class", "twilight-star-map__stars");
  const territories = viewport
    .append("g")
    .attr("class", "twilight-star-map__territories")
    .attr("filter", `url(#${id}-glow)`);
  const borders = viewport
    .append("g")
    .attr("class", "twilight-star-map__borders")
    .attr("filter", `url(#${id}-halo)`);
  const lanes = viewport.append("g").attr("class", "twilight-star-map__lanes");
  const systems = viewport
    .append("g")
    .attr("class", "twilight-star-map__systems");

  let sector = first;
  let picked: string | undefined;

  // Territories, borders and lanes: everything that moves when a system
  // does.
  function drawTerritory() {
    const { cells, lanes: pairs } = sectorGeometry(sector);
    const key = (c: Cell) => c.system.id;

    clips
      .selectAll("clipPath")
      .data(cells, key as never)
      .join((enter) => {
        const clip = enter.append("clipPath");
        clip.append("path");
        return clip;
      })
      .attr("id", (c) => `${id}-cell-${c.system.id}`)
      .select("path")
      .attr("d", (c) => ring(c.polygon));

    territories
      .selectAll("path")
      .data(cells, key as never)
      .join("path")
      .attr("d", (c) => ring(c.polygon))
      .attr("fill", (c) => c.faction.color)
      // Close the hairline seams between a faction's cells.
      .attr("stroke", (c) => c.faction.color);

    // Each border is drawn twice as wide and clipped to its own cell, so
    // where two factions meet, each shows its colour on its own side.
    borders
      .selectAll("path")
      .data(cells, key as never)
      .join("path")
      .attr("d", (c) => segments(c.borders))
      .attr("stroke", (c) => c.faction.color)
      .attr("clip-path", (c) => `url(#${id}-cell-${c.system.id})`);

    lanes
      .selectAll("line")
      .data(pairs)
      .join("line")
      .attr("x1", ([a]) => a.x)
      .attr("y1", ([a]) => a.y)
      .attr("x2", ([, b]) => b.x)
      .attr("y2", ([, b]) => b.y);
  }

  // Systems, and in the editor claim points too (on the site they're
  // hidden). The picked one shows how far it reaches.
  function drawSystems() {
    const colors = new Map(sector.factions.map((f) => [f.id, f.color]));
    const editing = Boolean(options.onMove);
    const group = systems
      .selectAll<SVGGElement, StarSystem>("g")
      .data(
        sector.systems.filter((s) => editing || !s.hidden),
        (s) => s.id,
      )
      .join((enter) => {
        const g = enter.append("g").attr("class", "twilight-star-map__system");
        g.append("circle").attr("class", "twilight-star-map__reach");
        g.append("circle").attr("class", "twilight-star-map__ring");
        g.append("circle").attr("class", "twilight-star-map__star");
        g.append("text");
        return g;
      })
      .attr("transform", (s) => `translate(${s.x},${s.y})`)
      .classed("is-picked", (s) => s.id === picked)
      .classed("is-claim", (s) => Boolean(s.hidden))
      .classed("is-unclaimed", (s) => !colors.has(s.faction ?? ""))
      .style("--faction", (s) => colors.get(s.faction ?? "") ?? "#c9d1e0");
    group
      .select(".twilight-star-map__reach")
      .attr("r", (s) => reachOf(s, sector));
    group.select("text").text((s) => (s.hidden ? "" : s.name));

    if (editing) group.call(dragging);
  }

  // Dragging a system in the editor: the territory follows as it goes, and
  // the new place is saved when it's let go.
  const dragging = drag<SVGGElement, StarSystem>()
    .on("start", function (_event, s) {
      options.onPick?.(s.id);
      select(this).raise();
    })
    .on("drag", function (event, { id }) {
      // The system as the map has it now: picking it redraws the map with
      // fresh copies.
      const s = sector.systems.find((system) => system.id === id);
      if (!s) return;
      s.x = Math.min(sector.width, Math.max(0, event.x));
      s.y = Math.min(sector.height, Math.max(0, event.y));
      select(this).attr("transform", `translate(${s.x},${s.y})`);
      drawTerritory();
    })
    .on("end", (_event, { id }) => {
      const s = sector.systems.find((system) => system.id === id);
      if (s) options.onMove?.(id, Math.round(s.x), Math.round(s.y));
    });

  // Names and stars stay the same size on screen, however big the map is
  // drawn and however far it's zoomed: style.css divides their sizes by
  // --twilight-zoom, how many screen pixels a map unit takes up.
  let zoomed = 1;
  const rescale = () => {
    const pixels = svg.getBoundingClientRect().width / sector.width;
    if (pixels) {
      svg.style.setProperty("--twilight-zoom", String(zoomed * pixels));
    }
  };
  const resizing = new ResizeObserver(rescale);
  resizing.observe(svg);

  // Pan and zoom. On touch screens it takes two fingers, so one still
  // scrolls the page.
  const zooming = zoom<SVGSVGElement, unknown>()
    .scaleExtent([1, MAX_ZOOM])
    .filter(
      (event) =>
        (!event.ctrlKey || event.type === "wheel") &&
        !event.button &&
        (!event.touches || event.touches.length > 1),
    )
    .on("zoom", (event: { transform: ZoomTransform }) => {
      viewport.attr("transform", event.transform.toString());
      zoomed = event.transform.k;
      rescale();
    });
  (root as Selection<SVGSVGElement, unknown, null, undefined>).call(zooming);

  function update(next: Sector, nextPicked?: string) {
    // Copies, since dragging moves systems in place.
    sector = {
      ...next,
      factions: next.factions.map((f) => ({ ...f })),
      systems: next.systems.map((s) => ({ ...s })),
    };
    picked = nextPicked;

    const { width, height } = sector;
    root.attr("viewBox", `0 0 ${width} ${height}`);
    zooming
      .extent([
        [0, 0],
        [width, height],
      ])
      .translateExtent([
        [0, 0],
        [width, height],
      ]);
    // A new size keeps the zoom, within the new bounds.
    zooming.scaleBy(root as never, 1);

    stars
      .selectAll("circle")
      .data(starfield(width, height))
      .join("circle")
      .attr("cx", (d) => d.x)
      .attr("cy", (d) => d.y)
      .attr("r", (d) => d.r)
      .attr("opacity", (d) => d.opacity);

    drawTerritory();
    drawSystems();
    rescale();
  }

  update(first);

  return {
    update,
    destroy() {
      resizing.disconnect();
      root.on(".zoom", null);
      root.selectAll("*").remove();
      root.property("__zoom", zoomIdentity);
    },
  };
}
