"use client";

import { MOVIES_SAMPLE_NOTICE, SAMPLE_MOVIES } from "@/features/media/data/movies";
import styles from "./MediaList.module.css";

export function MovieGrid() {
  return (
    <>
      <p className={styles.notice} role="note">
        Sample data · {MOVIES_SAMPLE_NOTICE}
      </p>
      <ul className={styles.grid}>
        {SAMPLE_MOVIES.map((movie) => (
          <li key={movie.id} className={styles.card}>
            <p className={styles.cardTitle}>{movie.title}</p>
            <p className={styles.cardMeta}>
              {movie.year} · {movie.genres.join(", ")}
            </p>
            <p className={styles.cardText}>{movie.description}</p>
          </li>
        ))}
      </ul>
    </>
  );
}
