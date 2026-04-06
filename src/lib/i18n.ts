export type SupportedLocale = "en" | "pt-BR";

export const DEFAULT_LOCALE: SupportedLocale = "en";
export const LOCALE_STORAGE_KEY = "planning-poker:locale";
export const SUPPORTED_LOCALES: SupportedLocale[] = ["en", "pt-BR"];

export type TranslationKey =
  | "app.title"
  | "app.description"
  | "home.hero"
  | "home.subtitle"
  | "home.createRoom"
  | "home.joinExistingRoom"
  | "home.joinRoom"
  | "room.home"
  | "room.eyebrow"
  | "room.title"
  | "room.subtitle"
  | "room.yourName"
  | "room.chooseName"
  | "room.displayNamePlaceholder"
  | "room.joinRoom"
  | "room.copied"
  | "room.copyLink"
  | "room.connected"
  | "room.connecting"
  | "room.chooseNameToJoin"
  | "room.joinSectionEyebrow"
  | "room.joinSectionTitle"
  | "room.joinSectionDescription"
  | "room.currentStory"
  | "room.roundFocus"
  | "room.updateStory"
  | "room.storyPlaceholder"
  | "room.participants"
  | "room.inRoom"
  | "room.voteCount"
  | "room.youSuffix"
  | "room.voted"
  | "room.waiting"
  | "room.voteCards"
  | "room.chooseEstimate"
  | "room.votingScale"
  | "room.revealCards"
  | "room.resetRound"
  | "room.sessionEvents"
  | "room.realtimeActivity"
  | "room.eventsEmpty"
  | "settings.open"
  | "settings.preferences"
  | "settings.title"
  | "settings.close"
  | "settings.darkMode"
  | "settings.darkModeDescription"
  | "settings.toggleTheme"
  | "settings.language"
  | "settings.languageDescription"
  | "settings.languageEnglish"
  | "settings.languagePortugueseBrazil"
  | "settings.reportBug"
  | "settings.reportBugDescription"
  | "settings.reportBugTitle"
  | "settings.reportBugBody"
  | "settings.reportBugTitlePlaceholder"
  | "settings.reportBugBodyPlaceholder"
  | "settings.reportBugSubmit"
  | "settings.reportBugCancel"
  | "settings.reportBugSubmitting"
  | "settings.reportBugSuccess"
  | "settings.reportBugError"
  | "settings.contact"
  | "settings.contactDescription"
  | "voteScale.fibonacci"
  | "voteScale.modified_fibonacci"
  | "voteScale.t_shirt_sizes"
  | "voteScale.linear"
  | "event.member_joined"
  | "event.member_left"
  | "event.vote_submitted"
  | "event.vote_changed"
  | "event.vote_scale_changed"
  | "event.reveal_requested"
  | "event.round_revealed"
  | "event.round_reset"
  | "event.story_changed"
  | "event.someone";

export const translations: Record<SupportedLocale, Record<TranslationKey, string>> = {
  en: {
    "app.title": "Planning Poker",
    "app.description": "A realtime planning poker app powered by Next.js and Supabase Realtime.",
    "home.hero": "PLANNING POKER",
    "home.subtitle":
      "Create a room, share the link, and run estimation rounds with synchronized joins, votes, reveals, resets, and story changes.",
    "home.createRoom": "Create room",
    "home.joinExistingRoom": "Join existing room",
    "home.joinRoom": "Join room",
    "room.home": "Home",
    "room.eyebrow": "Realtime planning poker",
    "room.title": "Room {roomCode}",
    "room.subtitle": "Share the link, let everyone vote privately, then reveal the round together.",
    "room.yourName": "Your name",
    "room.chooseName": "Choose your name before joining",
    "room.displayNamePlaceholder": "Your display name",
    "room.joinRoom": "Join room",
    "room.copied": "Copied",
    "room.copyLink": "Copy link",
    "room.connected": "Connected",
    "room.connecting": "Connecting...",
    "room.chooseNameToJoin": "Choose a name to join",
    "room.joinSectionEyebrow": "Join room",
    "room.joinSectionTitle": "Pick a name, then enter the session",
    "room.joinSectionDescription": "Enter your name to join the room.",
    "room.currentStory": "Current story",
    "room.roundFocus": "Round focus",
    "room.updateStory": "Update story",
    "room.storyPlaceholder": "Describe the story or task being estimated...",
    "room.participants": "Participants",
    "room.inRoom": "{count} in room",
    "room.voteCount": "{count} vote(s)",
    "room.youSuffix": " (you)",
    "room.voted": "Voted",
    "room.waiting": "Waiting",
    "room.voteCards": "Vote cards",
    "room.chooseEstimate": "Choose an estimate",
    "room.votingScale": "Voting scale",
    "room.revealCards": "Reveal cards",
    "room.resetRound": "Reset round",
    "room.sessionEvents": "Session events",
    "room.realtimeActivity": "Realtime activity",
    "room.eventsEmpty": "Events will appear here once the room becomes active.",
    "settings.open": "Open settings",
    "settings.preferences": "Preferences",
    "settings.title": "Settings",
    "settings.close": "Close settings",
    "settings.darkMode": "Dark mode",
    "settings.darkModeDescription": "Switch between light and dark themes.",
    "settings.toggleTheme": "Toggle theme",
    "settings.language": "Language",
    "settings.languageDescription": "Choose which language the interface should use.",
    "settings.languageEnglish": "English",
    "settings.languagePortugueseBrazil": "Portuguese (Brazil)",
    "settings.reportBug": "Report a bug",
    "settings.reportBugDescription": "Found something broken? Send a quick report.",
    "settings.reportBugTitle": "Title",
    "settings.reportBugBody": "Details",
    "settings.reportBugTitlePlaceholder": "Short summary of the bug",
    "settings.reportBugBodyPlaceholder": "What happened, what you expected, and how to reproduce it...",
    "settings.reportBugSubmit": "Send report",
    "settings.reportBugCancel": "Cancel",
    "settings.reportBugSubmitting": "Sending...",
    "settings.reportBugSuccess": "Thanks! Your bug report was sent.",
    "settings.reportBugError": "Could not send the bug report. Please try again.",
    "settings.contact": "Contact",
    "settings.contactDescription": "If you prefer, you can also reach out at",
    "voteScale.fibonacci": "Fibonacci",
    "voteScale.modified_fibonacci": "Modified Fibonacci",
    "voteScale.t_shirt_sizes": "T-Shirt Sizes",
    "voteScale.linear": "Linear",
    "event.member_joined": "joined",
    "event.member_left": "left",
    "event.vote_submitted": "vote submitted",
    "event.vote_changed": "vote changed",
    "event.vote_scale_changed": "changed the vote scale",
    "event.reveal_requested": "reveal requested",
    "event.round_revealed": "round revealed",
    "event.round_reset": "round reset",
    "event.story_changed": "story changed",
    "event.someone": "Someone",
  },
  "pt-BR": {
    "app.title": "Planning Poker",
    "app.description": "Um app de planning poker em tempo real com Next.js e Supabase Realtime.",
    "home.hero": "PLANNING POKER",
    "home.subtitle":
      "Crie uma sala, compartilhe o link e rode rodadas de estimativa com entradas, votos, revelações, reinícios e mudanças de história sincronizados.",
    "home.createRoom": "Criar sala",
    "home.joinExistingRoom": "Entrar em uma sala",
    "home.joinRoom": "Entrar na sala",
    "room.home": "Início",
    "room.eyebrow": "Planning poker em tempo real",
    "room.title": "Sala {roomCode}",
    "room.subtitle": "Compartilhe o link, deixe todo mundo votar em privado e depois revele a rodada junto.",
    "room.yourName": "Seu nome",
    "room.chooseName": "Escolha seu nome antes de entrar",
    "room.displayNamePlaceholder": "Seu nome de exibição",
    "room.joinRoom": "Entrar na sala",
    "room.copied": "Copiado",
    "room.copyLink": "Copiar link",
    "room.connected": "Conectado",
    "room.connecting": "Conectando...",
    "room.chooseNameToJoin": "Escolha um nome para entrar",
    "room.joinSectionEyebrow": "Entrar na sala",
    "room.joinSectionTitle": "Escolha um nome e entre na sessão",
    "room.joinSectionDescription": "Digite seu nome para entrar na sala.",
    "room.currentStory": "História atual",
    "room.roundFocus": "Foco da rodada",
    "room.updateStory": "Atualizar história",
    "room.storyPlaceholder": "Descreva a história ou tarefa que está sendo estimada...",
    "room.participants": "Participantes",
    "room.inRoom": "{count} na sala",
    "room.voteCount": "{count} voto(s)",
    "room.youSuffix": " (você)",
    "room.voted": "Votou",
    "room.waiting": "Aguardando",
    "room.voteCards": "Cartas de voto",
    "room.chooseEstimate": "Escolha uma estimativa",
    "room.votingScale": "Escala de votação",
    "room.revealCards": "Revelar cartas",
    "room.resetRound": "Reiniciar rodada",
    "room.sessionEvents": "Eventos da sessão",
    "room.realtimeActivity": "Atividade em tempo real",
    "room.eventsEmpty": "Os eventos aparecerão aqui quando a sala ficar ativa.",
    "settings.open": "Abrir configurações",
    "settings.preferences": "Preferências",
    "settings.title": "Configurações",
    "settings.close": "Fechar configurações",
    "settings.darkMode": "Modo escuro",
    "settings.darkModeDescription": "Alterne entre os temas claro e escuro.",
    "settings.toggleTheme": "Alternar tema",
    "settings.language": "Idioma",
    "settings.languageDescription": "Escolha qual idioma a interface deve usar.",
    "settings.languageEnglish": "Inglês",
    "settings.languagePortugueseBrazil": "Português (Brasil)",
    "settings.reportBug": "Reportar bug",
    "settings.reportBugDescription": "Encontrou algo quebrado? Envie um relato rápido.",
    "settings.reportBugTitle": "Título",
    "settings.reportBugBody": "Detalhes",
    "settings.reportBugTitlePlaceholder": "Resumo curto do problema",
    "settings.reportBugBodyPlaceholder": "O que aconteceu, o que você esperava e como reproduzir...",
    "settings.reportBugSubmit": "Enviar relato",
    "settings.reportBugCancel": "Cancelar",
    "settings.reportBugSubmitting": "Enviando...",
    "settings.reportBugSuccess": "Obrigado! Seu relato foi enviado.",
    "settings.reportBugError": "Não foi possível enviar o relato. Tente novamente.",
    "settings.contact": "Contato",
    "settings.contactDescription": "Se preferir, você também pode entrar em contato por",
    "voteScale.fibonacci": "Fibonacci",
    "voteScale.modified_fibonacci": "Fibonacci modificado",
    "voteScale.t_shirt_sizes": "Tamanhos de camiseta",
    "voteScale.linear": "Linear",
    "event.member_joined": "entrou",
    "event.member_left": "saiu",
    "event.vote_submitted": "enviou um voto",
    "event.vote_changed": "alterou o voto",
    "event.vote_scale_changed": "alterou a escala de votação",
    "event.reveal_requested": "solicitou a revelação",
    "event.round_revealed": "rodada revelada",
    "event.round_reset": "rodada reiniciada",
    "event.story_changed": "alterou a história",
    "event.someone": "Alguém",
  },
};

export function detectUserLocale(languages?: readonly string[] | null): SupportedLocale {
  if (!languages || languages.length === 0) {
    return DEFAULT_LOCALE;
  }

  for (const language of languages) {
    const normalized = language.toLowerCase();

    if (normalized === "pt-br" || normalized.startsWith("pt-")) {
      return "pt-BR";
    }
  }

  return DEFAULT_LOCALE;
}

export function isSupportedLocale(value: string): value is SupportedLocale {
  return SUPPORTED_LOCALES.includes(value as SupportedLocale);
}

export function readStoredLocale(): SupportedLocale | null {
  try {
    const storedLocale = window.localStorage.getItem(LOCALE_STORAGE_KEY);

    return storedLocale && isSupportedLocale(storedLocale) ? storedLocale : null;
  } catch {
    return null;
  }
}

export function storeLocale(locale: SupportedLocale) {
  try {
    window.localStorage.setItem(LOCALE_STORAGE_KEY, locale);
  } catch {
    return;
  }
}

export function resolveLocale(languages?: readonly string[] | null) {
  if (typeof window !== "undefined") {
    const storedLocale = readStoredLocale();

    if (storedLocale) {
      return storedLocale;
    }
  }

  return detectUserLocale(languages);
}

export function translate(
  locale: SupportedLocale,
  key: TranslationKey,
  params?: Record<string, string | number>,
) {
  const template = translations[locale][key] ?? translations[DEFAULT_LOCALE][key];

  if (!params) {
    return template;
  }

  return Object.entries(params).reduce(
    (result, [name, value]) => result.replaceAll(`{${name}}`, String(value)),
    template,
  );
}
