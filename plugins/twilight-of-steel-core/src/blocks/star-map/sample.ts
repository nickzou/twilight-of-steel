// A made-up sector to start from: three factions, a few unclaimed systems,
// a capital with a wider reach and more influence, and a claim point, so
// there's something to see and move around.

import type { Sector } from "./geometry";

export const SAMPLE_SECTOR: Omit<
  Sector,
  "width" | "height" | "reach" | "lanes"
> = {
  factions: [
    { id: "hegemony", name: "Ostrava Hegemony", color: "#e0533d" },
    { id: "compact", name: "Veil Compact", color: "#3d8fe0" },
    { id: "league", name: "Free Drift League", color: "#d9b23a" },
  ],
  systems: [
    // The Hegemony's capital: reaches farther, and pushes its borders.
    {
      id: "s1",
      name: "Ostrava",
      x: 190,
      y: 210,
      faction: "hegemony",
      reach: 170,
      influence: 60,
    },
    { id: "s2", name: "Kessel Gate", x: 300, y: 150, faction: "hegemony" },
    { id: "s3", name: "Marrow", x: 120, y: 340, faction: "hegemony" },
    { id: "s4", name: "Iron Psalm", x: 270, y: 300, faction: "hegemony" },
    { id: "s5", name: "Tamsin's Rest", x: 380, y: 250, faction: "hegemony" },
    { id: "s6", name: "Veil Prime", x: 720, y: 180, faction: "compact" },
    { id: "s7", name: "Halcyon", x: 830, y: 270, faction: "compact" },
    { id: "s8", name: "Corvane", x: 610, y: 120, faction: "compact" },
    { id: "s9", name: "Lumen Reach", x: 660, y: 300, faction: "compact" },
    { id: "s10", name: "Seraphe", x: 880, y: 130, faction: "compact" },
    { id: "s11", name: "Drift Harbour", x: 470, y: 520, faction: "league" },
    { id: "s12", name: "Saltglass", x: 580, y: 590, faction: "league" },
    { id: "s13", name: "Nine Wells", x: 360, y: 600, faction: "league" },
    { id: "s14", name: "Brannock", x: 540, y: 430, faction: "league" },
    { id: "s15", name: "Cinder", x: 510, y: 240 },
    { id: "s16", name: "The Hollow", x: 160, y: 590 },
    { id: "s17", name: "Ashfall", x: 850, y: 560 },
    { id: "s18", name: "Wren", x: 760, y: 440 },
    // The League's hold on the empty space south-east of Saltglass.
    {
      id: "c1",
      name: "Claim point",
      x: 680,
      y: 640,
      faction: "league",
      hidden: true,
    },
  ],
};
