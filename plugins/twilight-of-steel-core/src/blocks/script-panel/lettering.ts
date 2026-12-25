// What the lettering blocks (Dialogue, Caption, SFX) share: where they sit,
// and their lettering number.
//
// In a comic script every piece of lettering on a page is numbered in reading
// order, 1, 2, 3 across the page's panels, so the letterer can match each
// balloon on the art to its line. Like page and panel numbers, the number
// comes from where the block sits and isn't stored.

import { store as blockEditorStore } from "@wordpress/block-editor";
import { useSelect } from "@wordpress/data";

export type Setting = "panel" | "scene" | null;

// The parts of the block editor store used here.
type BlockEditorStore = {
  getBlockRootClientId: (clientId: string) => string | null;
  getBlockName: (clientId: string) => string | null;
  getBlockOrder: (rootClientId?: string | null) => string[];
};

// Whether the block is in a comic panel or a screenplay scene, and, in a
// panel, its number on the page (0 elsewhere).
export function useLettering(clientId: string): {
  setting: Setting;
  number: number;
} {
  return useSelect(
    (select) => {
      const editor = select(blockEditorStore) as unknown as BlockEditorStore;
      const parent = editor.getBlockRootClientId(clientId);
      const name = parent ? editor.getBlockName(parent) : null;
      if (name === "twilight/scene") {
        return { setting: "scene" as const, number: 0 };
      }
      if (!parent || name !== "twilight/script-panel") {
        return { setting: null, number: 0 };
      }

      // Every block in the panels before this one counts, apart from
      // writer's notes, which aren't lettering.
      const isLettering = (id: string) =>
        editor.getBlockName(id) !== "twilight/script-note";
      let number = 0;
      for (const panel of editor
        .getBlockOrder(editor.getBlockRootClientId(parent))
        .filter((id) => editor.getBlockName(id) === "twilight/script-panel")) {
        const lettering = editor.getBlockOrder(panel).filter(isLettering);
        if (panel === parent) {
          number += lettering.indexOf(clientId) + 1;
          break;
        }
        number += lettering.length;
      }
      return { setting: "panel" as const, number };
    },
    [clientId],
  );
}

// Words in a piece of rich text, for the balloon length warning.
export function wordCount(html: string): number {
  const text = html
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .trim();
  return text ? text.split(/\s+/).length : 0;
}

// Past this many words a balloon crowds the art.
export const MOST_WORDS = 25;
