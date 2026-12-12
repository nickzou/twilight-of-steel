// A sector's territories, worked out from its star systems. Each system
// claims the space nearer to it than to any other (its cell), out to its
// reach, so space far from every system stays unclaimed. A faction's
// territory is the cells of its systems; its border is the edges of those
// cells that don't meet another of its own.
//
// A system's influence moves the line between it and its neighbours away
// from it: the cells are a power diagram, where a system with influence r
// counts as r² nearer (squared) than it is. With no influence anywhere that's
// the ordinary nearest-system (Voronoi) split. Claim points are systems that
// aren't shown on the site: a faction's extra hold on space, to shape its
// borders.

import { Delaunay } from "d3-delaunay";

export type Faction = { id: string; name: string; color: string };

export type StarSystem = {
  id: string;
  name: string;
  x: number;
  y: number;
  // Unclaimed when unset, or when the faction no longer exists.
  faction?: string;
  // How far its claim reaches, in map units, if not the sector's.
  reach?: number;
  // How far it pushes its borders with its neighbours (see above).
  influence?: number;
  // A claim point: claims space, but isn't shown on the site.
  hidden?: boolean;
};

export type Sector = {
  width: number;
  height: number;
  // How far a system's claim reaches, in map units, unless it has its own.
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

export const INFLUENCE_MAX = 200;
export const REACH_MIN = 20;
export const REACH_MAX = 400;

// The circle of a system's reach, as a polygon.
const CIRCLE_SIDES = 72;

// What a polygon's edge lies along: another system's cell (its index), the
// rim of the system's own reach, or the edge of the map.
const RIM = -1;
const MAP_EDGE = -2;

// A polygon, and for each corner what the edge from it to the next lies
// along.
type Polygon = { points: Point[]; along: number[] };

const dist = (a: Point, b: Point) => Math.hypot(a[0] - b[0], a[1] - b[1]);

export const reachOf = (system: StarSystem, sector: Sector) =>
  system.reach ?? sector.reach;

// Clip a polygon to one side of a line, a·p <= c, keeping track of what each
// edge lies along. Edges along the line lie along `line`.
function clip(polygon: Polygon, a: Point, c: number, line: number): Polygon {
  const { points, along } = polygon;
  const out: Polygon = { points: [], along: [] };
  const side = (p: Point) => a[0] * p[0] + a[1] * p[1] - c;
  points.forEach((p, k) => {
    const q = points[(k + 1) % points.length];
    const sp = side(p);
    const sq = side(q);
    const crossing = (): Point => {
      const t = sp / (sp - sq);
      return [p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1])];
    };
    if (sp <= 0) {
      out.points.push(p);
      out.along.push(along[k]);
      if (sq > 0) {
        // Leaving: from here the polygon follows the line.
        out.points.push(crossing());
        out.along.push(line);
      }
    } else if (sq <= 0) {
      // Coming back in, partway along this edge.
      out.points.push(crossing());
      out.along.push(along[k]);
    }
  });
  return out;
}

// The parts of a segment outside a circle.
function outside(
  [a, b]: [Point, Point],
  centre: Point,
  r: number,
): [Point, Point][] {
  const d: Point = [b[0] - a[0], b[1] - a[1]];
  const f: Point = [a[0] - centre[0], a[1] - centre[1]];
  const A = d[0] ** 2 + d[1] ** 2;
  const B = 2 * (f[0] * d[0] + f[1] * d[1]);
  const C = f[0] ** 2 + f[1] ** 2 - r * r;
  const discriminant = B * B - 4 * A * C;
  if (!A || discriminant <= 0) return [[a, b]];
  const root = Math.sqrt(discriminant);
  const t1 = Math.max(0, (-B - root) / (2 * A));
  const t2 = Math.min(1, (-B + root) / (2 * A));
  if (t1 >= t2) return [[a, b]];
  const at = (t: number): Point => [a[0] + t * d[0], a[1] + t * d[1]];
  const parts: [Point, Point][] = [];
  if (t1 > 0) parts.push([a, at(t1)]);
  if (t2 < 1) parts.push([at(t2), b]);
  return parts;
}

export function sectorGeometry(sector: Sector): Geometry {
  const { systems, width, height } = sector;
  const factions = new Map(sector.factions.map((f) => [f.id, f]));
  const factionOf = (s: StarSystem) =>
    s.faction ? factions.get(s.faction) : undefined;

  const points: Point[] = systems.map((s) => [s.x, s.y]);
  const weights = systems.map(
    (s) => Math.min(INFLUENCE_MAX, Math.max(0, s.influence ?? 0)) ** 2,
  );
  const reaches = systems.map((s) =>
    Math.min(REACH_MAX, Math.max(REACH_MIN, reachOf(s, sector))),
  );

  const cells: Cell[] = [];
  systems.forEach((system, i) => {
    const faction = factionOf(system);
    if (!faction) return;

    // The map, cut down to where this system has the strongest claim. For
    // each other system, that's one side of a line: where
    // |p - i|² - wi <= |p - j|² - wj.
    const [xi, yi] = points[i];
    let polygon: Polygon = {
      points: [
        [0, 0],
        [width, 0],
        [width, height],
        [0, height],
      ],
      along: [MAP_EDGE, MAP_EDGE, MAP_EDGE, MAP_EDGE],
    };
    for (let j = 0; j < systems.length && polygon.points.length; j++) {
      if (j === i) continue;
      const [xj, yj] = points[j];
      if (xi === xj && yi === yj) {
        // On the same spot: the stronger claim, or else the first, wins.
        if (weights[j] > weights[i] || (weights[j] === weights[i] && j < i)) {
          polygon = { points: [], along: [] };
        }
        continue;
      }
      const c =
        (xj ** 2 + yj ** 2 - weights[j] - (xi ** 2 + yi ** 2 - weights[i])) / 2;
      polygon = clip(polygon, [xj - xi, yj - yi], c, j);
    }

    // Then to the system's reach.
    const r = reaches[i];
    for (let k = 0; k < CIRCLE_SIDES && polygon.points.length; k++) {
      const angle = ((k + 0.5) / CIRCLE_SIDES) * 2 * Math.PI;
      const normal: Point = [Math.cos(angle), Math.sin(angle)];
      // Each side touches the circle.
      const c = normal[0] * xi + normal[1] * yi + r;
      polygon = clip(polygon, normal, c, RIM);
    }
    if (polygon.points.length < 3) return;

    // The border: every edge but those shared with a system of the same
    // faction, as far as that system reaches (beyond, it faces empty space).
    const borders: [Point, Point][] = [];
    polygon.points.forEach((a, k) => {
      const b = polygon.points[(k + 1) % polygon.points.length];
      const j = polygon.along[k];
      if (j >= 0 && factionOf(systems[j]) === faction) {
        borders.push(...outside([a, b], points[j], reaches[j]));
      } else {
        borders.push([a, b]);
      }
    });

    cells.push({ system, faction, polygon: polygon.points, borders });
  });

  // Hyperlanes, between shown systems only.
  const lanes: [StarSystem, StarSystem][] = [];
  const shown = systems.filter((s) => !s.hidden);
  if (sector.lanes && shown.length > 1) {
    const delaunay = Delaunay.from(shown.map((s) => [s.x, s.y]));
    shown.forEach((system, i) => {
      // With fewer than three systems, or all in a line, d3 fills gaps in
      // the neighbours with -1, which isn't one.
      for (const j of delaunay.neighbors(i)) {
        if (j <= i || j >= shown.length) continue;
        const other = shown[j];
        const within =
          (reachOf(system, sector) + reachOf(other, sector)) * 0.75;
        if (dist([system.x, system.y], [other.x, other.y]) <= within) {
          lanes.push([system, other]);
        }
      }
    });
  }

  return { cells, lanes };
}
