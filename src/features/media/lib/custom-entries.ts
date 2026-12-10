export type CustomKind = "game" | "movie" | "other";

export type CustomEntry = {
  id: string;
  title: string;
  kind: CustomKind;
  note: string;
  createdAt: number;
};

export const CUSTOM_ENTRIES_KEY = "swipy.customEntries";
export const CUSTOM_KINDS: CustomKind[] = ["game", "movie", "other"];
export const MAX_CUSTOM_ENTRIES = 200;
const MAX_TITLE = 80;
const MAX_NOTE = 240;

function isKind(value: unknown): value is CustomKind {
  return typeof value === "string" && (CUSTOM_KINDS as string[]).includes(value);
}

export function parseCustomEntries(raw: string | null): CustomEntry[] {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.flatMap((item): CustomEntry[] => {
      if (!item || typeof item !== "object") return [];
      const row = item as Record<string, unknown>;
      if (typeof row.id !== "string" || typeof row.title !== "string") return [];
      return [
        {
          id: row.id,
          title: row.title,
          kind: isKind(row.kind) ? row.kind : "other",
          note: typeof row.note === "string" ? row.note : "",
          createdAt: typeof row.createdAt === "number" ? row.createdAt : 0,
        },
      ];
    });
  } catch {
    return [];
  }
}

export function addCustomEntry(
  entries: CustomEntry[],
  input: { title: string; kind: CustomKind; note?: string },
  id: string,
  now: number,
): CustomEntry[] {
  const title = input.title.trim().slice(0, MAX_TITLE);
  if (!title) return entries;
  if (entries.length >= MAX_CUSTOM_ENTRIES) return entries;
  const duplicate = entries.some(
    (entry) =>
      entry.kind === input.kind &&
      entry.title.toLowerCase() === title.toLowerCase(),
  );
  if (duplicate) return entries;
  return [
    {
      id,
      title,
      kind: input.kind,
      note: (input.note ?? "").trim().slice(0, MAX_NOTE),
      createdAt: now,
    },
    ...entries,
  ];
}

export function removeCustomEntry(
  entries: CustomEntry[],
  id: string,
): CustomEntry[] {
  return entries.filter((entry) => entry.id !== id);
}
