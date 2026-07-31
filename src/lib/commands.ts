import {
  GLOBAL_ADMIN_CODE,
  GLOBAL_CHAT_ID,
  createGroup,
  findTokenByNameOrToken,
  getChat,
  getMyToken,
  getProfile,
  isAdmin,
  systemMessage,
  updateChat,
  updateMyProfile,
} from "./store";

export interface CommandDef {
  name: string;
  usage: string;
  description: string;
  adminOnly?: boolean;
}

export const COMMANDS: CommandDef[] = [
  { name: "stworzgrupe", usage: "/stworzgrupe <nazwa>", description: "Tworzy nową grupę, której jesteś założycielem (adminem)." },
  { name: "nazwa", usage: "/nazwa <nowa nazwa>", description: "Zmienia Twoją nazwę wyświetlaną." },
  { name: "odbierzadmin", usage: "/odbierzadmin <kod>", description: "Odbierz admina globalnego sekretnym kodem." },
  { name: "giveadmin", usage: "/giveadmin <nazwa|token>", description: "Nadaj komuś admina na tym czacie.", adminOnly: true },
  { name: "ban", usage: "/ban <nazwa|token> [powód]", description: "Zbanuj użytkownika na tym czacie.", adminOnly: true },
  { name: "unban", usage: "/unban <nazwa|token>", description: "Zdejmij bana z użytkownika.", adminOnly: true },
  { name: "mute", usage: "/mute <nazwa|token> <minuty>", description: "Wycisz użytkownika na czacie na X minut.", adminOnly: true },
  { name: "unmute", usage: "/unmute <nazwa|token>", description: "Zdejmij wyciszenie z użytkownika.", adminOnly: true },
  { name: "pomoc", usage: "/pomoc", description: "Pokaż listę wszystkich komend." },
];

export interface CommandResult {
  ok: boolean;
  message: string;
  gotoChatId?: string;
}

export function runCommand(raw: string, chatId: string): CommandResult {
  const parts = raw.slice(1).trim().split(/\s+/);
  const cmd = (parts.shift() || "").toLowerCase();
  const rest = parts.join(" ");
  const myToken = getMyToken();
  const chat = getChat(chatId);

  const requireAdmin = () => chat && isAdmin(chat, myToken);

  switch (cmd) {
    case "stworzgrupe": {
      if (!rest) return { ok: false, message: "Podaj nazwę grupy: /stworzgrupe <nazwa>" };
      const g = createGroup(rest);
      systemMessage(g.id, `Grupa „${g.name}" została utworzona przez ${getProfile(myToken).name}.`);
      return { ok: true, message: `Utworzono grupę „${g.name}".`, gotoChatId: g.id };
    }

    case "nazwa": {
      if (!rest) return { ok: false, message: "Podaj nową nazwę: /nazwa <nazwa>" };
      updateMyProfile({ name: rest.slice(0, 24) });
      return { ok: true, message: `Zmieniono nazwę na „${rest.slice(0, 24)}".` };
    }

    case "odbierzadmin": {
      if (rest.trim() !== GLOBAL_ADMIN_CODE) return { ok: false, message: "Nieprawidłowy kod." };
      updateChat(GLOBAL_CHAT_ID, (c) => {
        if (!c.admins.includes(myToken)) c.admins.push(myToken);
      });
      systemMessage(GLOBAL_CHAT_ID, `${getProfile(myToken).name} został adminem globalnym. 👑`);
      return { ok: true, message: "Jesteś teraz adminem globalnym! 👑" };
    }

    case "giveadmin": {
      if (!requireAdmin()) return { ok: false, message: "Tylko admin może nadawać admina." };
      const target = findTokenByNameOrToken(rest);
      if (!target) return { ok: false, message: "Nie znaleziono użytkownika: " + rest };
      updateChat(chatId, (c) => {
        if (!c.admins.includes(target)) c.admins.push(target);
      });
      systemMessage(chatId, `${getProfile(target).name} otrzymał admina od ${getProfile(myToken).name}.`);
      return { ok: true, message: `Nadano admina użytkownikowi ${getProfile(target).name}.` };
    }

    case "ban": {
      if (!requireAdmin()) return { ok: false, message: "Tylko admin może banować." };
      const [who, ...reasonParts] = rest.split(/\s+/);
      const target = findTokenByNameOrToken(who);
      if (!target) return { ok: false, message: "Nie znaleziono użytkownika: " + who };
      if (target === myToken) return { ok: false, message: "Nie możesz zbanować samego siebie." };
      const reason = reasonParts.join(" ") || "brak powodu";
      updateChat(chatId, (c) => {
        c.bans[target] = { reason, by: myToken };
      });
      systemMessage(chatId, `${getProfile(target).name} został zbanowany. Powód: ${reason}. 🔨`);
      return { ok: true, message: `Zbanowano ${getProfile(target).name}.` };
    }

    case "unban": {
      if (!requireAdmin()) return { ok: false, message: "Tylko admin może odbanowywać." };
      const target = findTokenByNameOrToken(rest);
      if (!target) return { ok: false, message: "Nie znaleziono użytkownika: " + rest };
      updateChat(chatId, (c) => {
        delete c.bans[target];
      });
      systemMessage(chatId, `${getProfile(target).name} został odbanowany.`);
      return { ok: true, message: `Odbanowano ${getProfile(target).name}.` };
    }

    case "mute": {
      if (!requireAdmin()) return { ok: false, message: "Tylko admin może wyciszać." };
      const [who, minsRaw] = rest.split(/\s+/);
      const target = findTokenByNameOrToken(who);
      if (!target) return { ok: false, message: "Nie znaleziono użytkownika: " + who };
      const mins = parseInt(minsRaw, 10);
      if (!mins || mins <= 0) return { ok: false, message: "Podaj czas w minutach: /mute <nazwa> <minuty>" };
      const until = Date.now() + mins * 60_000;
      updateChat(chatId, (c) => {
        c.mutes[target] = until;
      });
      systemMessage(chatId, `${getProfile(target).name} został wyciszony na ${mins} min. 🔇`);
      return { ok: true, message: `Wyciszono ${getProfile(target).name} na ${mins} min.` };
    }

    case "unmute": {
      if (!requireAdmin()) return { ok: false, message: "Tylko admin może zdejmować wyciszenie." };
      const target = findTokenByNameOrToken(rest);
      if (!target) return { ok: false, message: "Nie znaleziono użytkownika: " + rest };
      updateChat(chatId, (c) => {
        delete c.mutes[target];
      });
      systemMessage(chatId, `${getProfile(target).name} został odciszony. 🔊`);
      return { ok: true, message: `Odciszono ${getProfile(target).name}.` };
    }

    case "pomoc": {
      return { ok: true, message: "Dostępne komendy:\n" + COMMANDS.map((c) => `${c.usage} — ${c.description}`).join("\n") };
    }

    default:
      return { ok: false, message: `Nieznana komenda: /${cmd}. Wpisz /pomoc.` };
  }
}
