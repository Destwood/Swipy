export type MessageTree = { [key: string]: string | MessageTree };

export function defineMessages<T extends MessageTree>(en: T, uk: MessageTree) {
  return { en, uk } as { en: T; uk: MessageTree };
}
