// The cast: Codex entries typed Character, or a type nested under it, so a
// speaker can be picked from the world rather than retyped. Every Dialogue
// block asks the same question, and core-data answers it once.

import { useSelect } from "@wordpress/data";
import { useMemo } from "@wordpress/element";

export type Character = { id: number; name: string; link: string };

type Term = { id: number };
type Entry = { id: number; title: { raw: string }; link: string };

type CoreStore = {
  getEntityRecords: <T>(
    kind: string,
    name: string,
    query: Record<string, unknown>,
  ) => T[] | null;
};

// One empty list, so "no Character type" doesn't read as a change each time.
const NONE: Entry[] = [];

export function useCharacters(): Character[] | null {
  const entries = useSelect((select) => {
    const { getEntityRecords } = select("core") as CoreStore;
    const types = getEntityRecords<Term>("taxonomy", "codex_type", {
      slug: "character",
      context: "edit",
    });
    if (!types) {
      return null;
    }
    if (types.length === 0) {
      return NONE;
    }
    return getEntityRecords<Entry>("postType", "codex", {
      codex_type: { terms: [types[0].id], include_children: true },
      status: ["publish", "draft", "pending", "future", "private"],
      orderby: "title",
      order: "asc",
      per_page: -1,
      context: "edit",
      _fields: "id,title,link",
    });
  }, []);
  return useMemo(
    () =>
      entries?.map((entry) => ({
        id: entry.id,
        name: entry.title.raw,
        link: entry.link,
      })) ?? null,
    [entries],
  );
}

// Names compare as a reader would: tags, entities, case and spacing aside.
const plain = (name: string) => {
  const el = document.createElement("textarea");
  el.innerHTML = name.replace(/<[^>]*>/g, "");
  return el.value.trim().replace(/\s+/g, " ").toLowerCase();
};

export const findCharacter = (
  cast: Character[] | null,
  name: string,
): Character | undefined =>
  plain(name) ? cast?.find((c) => plain(c.name) === plain(name)) : undefined;
