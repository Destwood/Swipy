import { SEED_DECKS, type Deck } from "@/features/decks/data/decks";
import type { MessageKey, Translate } from "@/features/i18n";

export function localizeDeck<T extends Deck>(t: Translate, deck: T): T {
  const seed = SEED_DECKS.find((item) => item.id === deck.id);
  if (!seed) return deck;
  if (deck.name !== seed.name || deck.description !== seed.description) {
    return deck;
  }
  return {
    ...deck,
    name: t(`decks.seedDecks.${seed.id}.name` as MessageKey),
    description: t(`decks.seedDecks.${seed.id}.description` as MessageKey),
  };
}

export function localizeDeckName(t: Translate, name: string): string {
  const seed = SEED_DECKS.find((item) => item.name === name);
  if (!seed) return name;
  return t(`decks.seedDecks.${seed.id}.name` as MessageKey);
}
