// On the site: draws each star map from the sector data render.php put on it.

import { drawMap } from "./draw";
import type { Sector } from "./geometry";

function drawAll() {
  for (const figure of document.querySelectorAll<HTMLElement>(
    ".wp-block-twilight-star-map[data-sector]",
  )) {
    const svg = figure.querySelector("svg");
    if (svg) drawMap(svg, JSON.parse(figure.dataset.sector ?? "") as Sector);
  }
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", drawAll);
} else {
  drawAll();
}
