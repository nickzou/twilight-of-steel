// A sector's territories, worked out from its star systems. Each system
// claims the space nearer to it than to any other system (its Voronoi cell),
// out to the sector's reach, so empty space far from any star stays
// unclaimed. A faction's territory is the cells of its systems; its border is
// the edges of those cells that don't meet another of its own.

import { Delaunay } from "d3-delaunay";

export type Faction = { id: string; name: string; color: string };

export type StarSystem = {
  id: string;
  name: string;
  x: number;
  y: number;
  // Unclaimed when unset, or when the faction no longer exists.
  faction?: string;
};

export type Sector = {
  width: number;
  height: number;
  // How far a system's claim reaches, in map units.
  reach: number;
  lanes: boolean;
  factions: Faction[];
  systems: StarSystem[];
};

export type Point = [number, number];

export type Cell = {
  system: StarSystem;
  faction: Faction;
  polygon: Point[];
  // Edges of the polygon on the faction's border.
  borders: [Point, Point][];
};

export type Geometry = {
  cells: Cell[];
  // Hyperlanes: pairs of neighbouring systems within reach of each other.
  lanes: [StarSystem, StarSystem][];
};

// The circle of a system's reach, as a polygon.
const CIRCLE_SIDES = 72;

const dist = (a: Point, b: Point) => Math.hypot(a[0] - b[0], a[1] - b[1]);

// Clip a polygon to the inside of a convex one (Sutherland–Hodgman).
function clip(subject: Point[], convex: Point[]): Point[] {
  // Which way the convex polygon winds, so inside is on the same side of
  // every edge whichever way that is.
  let area = 0;
  convex.forEach((a, i) => {
    const b = convex[(i + 1) % convex.length];
    area += a[0] * b[1] - b[0] * a[1];
  });
  const winding = Math.sign(area) || 1;

  let output = subject;
  for (let i = 0; i < convex.length && output.length; i++) {
    const a = convex[i];
    const b = convex[(i + 1) % convex.length];
    // Which side of the edge a→b a point is on: inside is >= 0.
    const side = (p: Point) =>
      winding * ((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]));
    const input = output;
    output = [];
    for (let j = 0; j < input.length; j++) {
      const p = input[j];
      const q = input[(j + 1) % input.length];
      const sp = side(p);
      const sq = side(q);
      if (sp >= 0) output.push(p);
      if (sp >= 0 !== sq >= 0) {
        const t = sp / (sp - sq);
        output.push([p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1])]);
      }
    }
  }
  return output;
}

function circle([cx, cy]: Point, r: number): Point[] {
  return Array.from({ length: CIRCLE_SIDES }, (_, i) => {
    const a = (i / CIRCLE_SIDES) * 2 * Math.PI;
    return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
  });
}

export function sectorGeometry(sector: Sector): Geometry {
  const { systems, width, height, reach } = sector;
  const factions = new Map(sector.factions.map((f) => [f.id, f]));
  const factionOf = (s: StarSystem) =>
    s.faction ? factions.get(s.faction) : undefined;

  if (!systems.length) return { cells: [], lanes: [] };

  const points: Point[] = systems.map((s) => [s.x, s.y]);
  const delaunay = Delaunay.from(points);
  const voronoi = delaunay.voronoi([0, 0, width, height]);
  // A system's neighbours. With fewer than three systems, or all in a line,
  // d3 fills gaps with -1, which isn't one.
  const neighbors = (i: number) =>
    [...delaunay.neighbors(i)].filter((j) => j >= 0 && j < systems.length);
  // Floating-point slack when checking which neighbour an edge is shared with.
  const epsilon = Math.max(width, height) * 1e-6;

  const cells: Cell[] = [];
  systems.forEach((system, i) => {
    const faction = factionOf(system);
    const ring = voronoi.cellPolygon(i);
    // No cell for a system on top of another.
    if (!faction || !ring) return;

    // d3 closes the ring by repeating the first point.
    const cell = ring.slice(0, -1) as Point[];
    const polygon = clip(circle(points[i], reach), cell);
    if (polygon.length < 3) return;

    const borders: [Point, Point][] = [];
    polygon.forEach((a, k) => {
      const b = polygon[(k + 1) % polygon.length];
      const mid: Point = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      const own = dist(mid, points[i]);
      // An edge shared with a neighbour is as far from it as from this
      // system. All systems reach equally far, so the neighbour's cell has
      // the same edge. Any other edge is on the rim of the reach.
      const shared = neighbors(i).find(
        (j) => Math.abs(dist(mid, points[j]) - own) < epsilon,
      );
      const across = shared === undefined ? undefined : systems[shared];
      if (!across || factionOf(across) !== faction) borders.push([a, b]);
    });

    cells.push({ system, faction, polygon, borders });
  });

  const lanes: [StarSystem, StarSystem][] = [];
  if (sector.lanes) {
    // From the neighbours, not the triangles: with fewer than three
    // systems, or all in a line, there are none, only placeholders.
    systems.forEach((system, i) => {
      for (const j of neighbors(i)) {
        // Each pair once.
        if (j > i && dist(points[i], points[j]) <= reach * 1.5) {
          lanes.push([system, systems[j]]);
        }
      }
    });
  }

  return { cells, lanes };
}
