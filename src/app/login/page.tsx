import { Suspense } from "react";
import Link from "next/link";
import { getT } from "@/features/i18n/server";
import { AppTopBar } from "@/features/shell/components/AppTopBar";
import { GoogleSignInButton } from "@/features/auth/components/GoogleSignInButton";
import styles from "./page.module.css";

type Props = {
  searchParams: Promise<{ error?: string; next?: string }>;
};

export default async function LoginPage({ searchParams }: Props) {
  const { error } = await searchParams;
  const t = await getT();

  return (
    <div className={styles.root}>
      <AppTopBar />
      <div className={styles.content}>
        <p className={styles.eyebrow}>{t("login.eyebrow")}</p>
        <h1 className={styles.title}>{t("login.title")}</h1>
        <p className={styles.subtitle}>
          {t("login.subtitle")}
        </p>

        {error ? (
          <p className={styles.error}>
            {error === "auth" ? t("login.failed") : error}
          </p>
        ) : null}

        <Suspense
          fallback={
            <button type="button" className={styles.signInFallback} disabled>
              {t("auth.continueWithGoogle")}
            </button>
          }
        >
          <GoogleSignInButton />
        </Suspense>

        <p className={styles.note}>
          {t("login.note")}{" "}
          <Link href="/session" className={styles.noteLink}>
            {t("login.playWithFriends")}
          </Link>
        </p>
      </div>
    </div>
  );
}
