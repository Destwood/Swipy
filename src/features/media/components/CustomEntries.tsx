"use client";

import { useMemo, useState, type FormEvent } from "react";
import {
  CUSTOM_ENTRIES_KEY,
  CUSTOM_KINDS,
  addCustomEntry,
  parseCustomEntries,
  removeCustomEntry,
  type CustomKind,
} from "@/features/media/lib/custom-entries";
import { useStoredValue } from "@/features/media/lib/use-stored-value";
import styles from "./MediaList.module.css";

const KIND_LABEL: Record<CustomKind, string> = {
  game: "Game",
  movie: "Movie",
  other: "Other",
};

export function CustomEntries() {
  const [raw, write] = useStoredValue(CUSTOM_ENTRIES_KEY);
  const entries = useMemo(() => parseCustomEntries(raw), [raw]);
  const [title, setTitle] = useState("");
  const [kind, setKind] = useState<CustomKind>("game");
  const [note, setNote] = useState("");

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    const next = addCustomEntry(
      entries,
      { title, kind, note },
      crypto.randomUUID(),
      Date.now(),
    );
    if (next === entries) return;
    write(JSON.stringify(next));
    setTitle("");
    setNote("");
  }

  return (
    <>
      <p className={styles.notice} role="note">
        Stored only in this browser. Nothing is sent to a server.
      </p>
      <form className={styles.form} onSubmit={onSubmit}>
        <label className={styles.field}>
          <span className={styles.label}>Title</span>
          <input
            className={styles.input}
            value={title}
            maxLength={80}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="Game or movie name"
          />
        </label>
        <label className={styles.field}>
          <span className={styles.label}>Type</span>
          <select
            className={styles.input}
            value={kind}
            onChange={(event) => setKind(event.target.value as CustomKind)}
          >
            {CUSTOM_KINDS.map((value) => (
              <option key={value} value={value}>
                {KIND_LABEL[value]}
              </option>
            ))}
          </select>
        </label>
        <label className={`${styles.field} ${styles.fieldWide}`}>
          <span className={styles.label}>Note (optional)</span>
          <input
            className={styles.input}
            value={note}
            maxLength={240}
            onChange={(event) => setNote(event.target.value)}
          />
        </label>
        <button type="submit" className={styles.primary} disabled={!title.trim()}>
          Add
        </button>
      </form>

      {entries.length === 0 ? (
        <p className={styles.empty}>Nothing here yet. Add your first entry.</p>
      ) : (
        <ul className={styles.grid}>
          {entries.map((entry) => (
            <li key={entry.id} className={styles.card}>
              <p className={styles.cardTitle}>{entry.title}</p>
              <p className={styles.cardMeta}>{KIND_LABEL[entry.kind]}</p>
              {entry.note ? <p className={styles.cardText}>{entry.note}</p> : null}
              <button
                type="button"
                className={styles.remove}
                aria-label={`Remove ${entry.title}`}
                onClick={() => write(JSON.stringify(removeCustomEntry(entries, entry.id)))}
              >
                Remove
              </button>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
