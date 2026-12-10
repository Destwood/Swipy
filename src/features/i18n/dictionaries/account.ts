import { defineMessages } from "../define";

export const account = defineMessages(
  {
    account: {
      nav: {
        label: "Account sections",
        profile: "Profile",
        preferences: "Preferences",
        ignored: "Ignored games",
        integrations: "Integrations",
      },
      loading: "Loading account",
      profile: {
        title: "Profile",
        myDecks: "My decks",
      },
      preferences: {
        title: "Preferences",
        display: "Display",
        ignoreList: "Ignore list",
        steamLinks: "Steam links",
      },
      ignored: {
        title: "Ignored games",
        hint: "Add genres or platforms you want hidden. A genre hides any game that includes it — ignore Platform and you will not see platformers. A platform hides titles exclusive to it: ignore PlayStation and a PC + PS game still appears; a PS-only game does not.",
        genres: "Genres",
        platforms: "Platforms",
        loading: "Loading ignored games",
        emptyTitle: "Nothing ignored yet",
        emptyText:
          "In Infinite mode, use the trash button to hide a game. You can restore it from this list.",
        openInfinite: "Open Infinite mode",
        searchPlaceholder: "Search ignored games…",
        searchLabel: "Search ignored games",
        count_one: "{count} game",
        count_other: "{count} games",
        countOf: "{visible} of {total}",
        noMatches: "No ignored games match “{query}”.",
      },
      integrations: {
        title: "Integrations",
        steam: "Steam",
        discord: "Discord",
        discordSoon: "Discord: coming soon",
        gamesFeed: "Games feed",
        feedNote:
          "Applies to the Games library and infinite swiping. Games without a Steam page are only hidden by “Only …” modes.",
        modeAll: "Show everything",
        modeHideOwned: "Hide games I own",
        modeOnlyOwned: "Only games I own",
        modeOnlyWishlist: "Only my wishlist",
        resultConnected: "Steam connected",
        resultTaken:
          "This Steam account is already linked to another Swipy account",
        resultSyncFailed:
          "Steam connected, but the first sync failed. Try Sync again",
        resultError: "Could not connect Steam. Try again",
        libraryPrivate:
          "Your game library is private. In Steam open Profile → Edit Profile → Privacy Settings and set Game details to Public, then sync again.",
        libraryError:
          "Could not read your library from Steam. Try syncing again later.",
        waitingFirstSync: "Waiting for the first sync.",
        libraryCount_one: "{count} game in your library.",
        libraryCount_other: "{count} games in your library.",
        wishlistEmpty:
          "No wishlist found. It is empty or hidden — Steam shows it only when Game details are public.",
        wishlistError:
          "Could not read your wishlist from Steam. Try syncing again later.",
        wishlistCount_one: "{count} game on your wishlist.",
        wishlistCount_other: "{count} games on your wishlist.",
        neverSynced: "Never synced",
        synced: "Synced {date}",
        steamAccount: "Steam account",
        syncNow: "Sync now",
        working: "Working…",
        steamProfile: "Steam profile",
        disconnect: "Disconnect",
        connectNote:
          "Connect your Steam account to hide games you already own, browse only your library or wishlist, and keep them in sync. Swipy never sees your Steam password.",
        connect: "Connect Steam",
        syncOk: "Steam library updated",
        syncFail: "Sync failed. Try again later",
        disconnectOk: "Steam disconnected",
        disconnectFail: "Could not disconnect Steam",
      },
    },
  },
  {
    account: {
      nav: {
        label: "Розділи акаунта",
        profile: "Профіль",
        preferences: "Налаштування",
        ignored: "Ігноровані ігри",
        integrations: "Інтеграції",
      },
      loading: "Завантаження акаунта",
      profile: {
        title: "Профіль",
        myDecks: "Мої колоди",
      },
      preferences: {
        title: "Налаштування",
        display: "Відображення",
        ignoreList: "Список ігнорування",
        steamLinks: "Посилання на Steam",
      },
      ignored: {
        title: "Ігноровані ігри",
        hint: "Додайте жанри або платформи, які потрібно приховати. Жанр приховує будь-яку гру, що його містить: якщо проігнорувати «Platform», ви не побачите платформери. Платформа приховує лише ексклюзиви: якщо проігнорувати PlayStation, гра для PC + PS усе одно з’явиться, а гра лише для PS — ні.",
        genres: "Жанри",
        platforms: "Платформи",
        loading: "Завантаження ігнорованих ігор",
        emptyTitle: "Поки нічого не проігноровано",
        emptyText:
          "У нескінченному режимі натисніть кнопку кошика, щоб приховати гру. Відновити її можна з цього списку.",
        openInfinite: "Відкрити нескінченний режим",
        searchPlaceholder: "Шукати серед ігнорованих ігор…",
        searchLabel: "Пошук серед ігнорованих ігор",
        count_one: "{count} гра",
        count_few: "{count} гри",
        count_many: "{count} ігор",
        count_other: "{count} гри",
        countOf: "{visible} із {total}",
        noMatches: "Серед ігнорованих ігор немає збігів із «{query}».",
      },
      integrations: {
        title: "Інтеграції",
        steam: "Steam",
        discord: "Discord",
        discordSoon: "Discord: незабаром",
        gamesFeed: "Стрічка ігор",
        feedNote:
          "Діє в бібліотеці ігор і в нескінченному свайпі. Ігри без сторінки в Steam приховуються лише режимами «Лише …».",
        modeAll: "Показувати все",
        modeHideOwned: "Приховати ігри, які в мене є",
        modeOnlyOwned: "Лише ігри, які в мене є",
        modeOnlyWishlist: "Лише мій список бажаного",
        resultConnected: "Steam підключено",
        resultTaken:
          "Цей акаунт Steam уже прив’язано до іншого акаунта Swipy",
        resultSyncFailed:
          "Steam підключено, але перша синхронізація не вдалася. Спробуйте синхронізувати ще раз",
        resultError: "Не вдалося підключити Steam. Спробуйте ще раз",
        libraryPrivate:
          "Вашу бібліотеку ігор приховано. У Steam відкрийте Профіль → Редагувати профіль → Налаштування приватності, поставте «Відомості про ігри» на «Публічно» і синхронізуйте знову.",
        libraryError:
          "Не вдалося прочитати вашу бібліотеку зі Steam. Спробуйте синхронізувати пізніше.",
        waitingFirstSync: "Очікуємо першої синхронізації.",
        libraryCount_one: "{count} гра у вашій бібліотеці.",
        libraryCount_few: "{count} гри у вашій бібліотеці.",
        libraryCount_many: "{count} ігор у вашій бібліотеці.",
        libraryCount_other: "{count} гри у вашій бібліотеці.",
        wishlistEmpty:
          "Список бажаного не знайдено. Він порожній або прихований — Steam показує його лише тоді, коли відомості про ігри публічні.",
        wishlistError:
          "Не вдалося прочитати ваш список бажаного зі Steam. Спробуйте синхронізувати пізніше.",
        wishlistCount_one: "{count} гра у вашому списку бажаного.",
        wishlistCount_few: "{count} гри у вашому списку бажаного.",
        wishlistCount_many: "{count} ігор у вашому списку бажаного.",
        wishlistCount_other: "{count} гри у вашому списку бажаного.",
        neverSynced: "Ще не синхронізовано",
        synced: "Синхронізовано {date}",
        steamAccount: "Акаунт Steam",
        syncNow: "Синхронізувати",
        working: "Працюємо…",
        steamProfile: "Профіль Steam",
        disconnect: "Відключити",
        connectNote:
          "Підключіть акаунт Steam, щоб приховувати ігри, які вже є у вас, переглядати лише свою бібліотеку чи список бажаного та тримати їх синхронізованими. Swipy ніколи не бачить ваш пароль Steam.",
        connect: "Підключити Steam",
        syncOk: "Бібліотеку Steam оновлено",
        syncFail: "Синхронізація не вдалася. Спробуйте пізніше",
        disconnectOk: "Steam відключено",
        disconnectFail: "Не вдалося відключити Steam",
      },
    },
  },
);
