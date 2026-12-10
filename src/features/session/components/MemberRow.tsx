"use client";

import { useT, type MessageKey } from "@/features/i18n";
import type { SessionMember } from "@/features/session/data/session";
import styles from "./MemberRow.module.css";

const STATUS_LABEL: Record<SessionMember["status"], MessageKey> = {
  ready: "lobby.status.ready",
  waiting: "lobby.status.waiting",
  swiping: "lobby.status.swiping",
  done: "lobby.status.done",
};

export function MemberRow({ member }: { member: SessionMember }) {
  const t = useT();
  return (
    <li className={styles.row}>
      <div
        className={styles.avatar}
        style={{ background: member.color }}
      >
        <span className={styles.initials}>{member.initials}</span>
      </div>
      <div className={styles.content}>
        <div className={styles.nameRow}>
          <span className={styles.name}>{member.name}</span>
          {member.role === "host" && (
            <span className={styles.hostBadge}>{t("lobby.hostBadge")}</span>
          )}
        </div>
        <span className={styles.status}>{t(STATUS_LABEL[member.status])}</span>
      </div>
      <span
        className={`${styles.statusDot} ${
          member.status === "waiting" ? styles.statusDotWaiting : styles.statusDotActive
        }`}
        aria-hidden
      />
    </li>
  );
}
