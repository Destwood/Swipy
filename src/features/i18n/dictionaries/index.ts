import { account } from "./account";
import { taxonomy } from "./taxonomy";
import { decks } from "./decks";
import { games } from "./games";
import { swipe } from "./swipe";
import { history } from "./history";
import { lobby } from "./lobby";
import { results } from "./results";
import { shell } from "./shell";

const modules = [shell, account, taxonomy, decks, games, swipe, history, lobby, results];

type EnShape = typeof shell.en & typeof account.en & typeof taxonomy.en & typeof decks.en & typeof games.en & typeof swipe.en & typeof history.en & typeof lobby.en & typeof results.en;

type PluralSuffix = "zero" | "one" | "two" | "few" | "many" | "other";

type Paths<T, P extends string = ""> = {
  [K in keyof T & string]: T[K] extends string
    ? `${P}${K}`
    : Paths<T[K], `${P}${K}.`>;
}[keyof T & string];

type BaseKey<K extends string> = K extends `${infer B}_${PluralSuffix}` ? B : K;

export type MessageKey = BaseKey<Paths<EnShape>>;

function merge(locale: "en" | "uk") {
  return Object.assign({}, ...modules.map((m) => m[locale])) as Record<
    string,
    unknown
  >;
}

export const dictionaries = {
  en: merge("en"),
  uk: merge("uk"),
};
