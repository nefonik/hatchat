import type { Chat, Message, Profile } from "./types";

/** Sekretny kod, którym TYLKO Ty na swoim komputerze zdobywasz admina globalnego.
 *  Wpisz na czacie:  /odbierzadmin GHOST-2077  */
export const GLOBAL_ADMIN_CODE = "GHOST-2077";

export const GLOBAL_CHAT_ID = "global";

const KEYS = {
  token: "kom_token",
  profiles: "kom_profiles",
  chats: "kom_chats",
  messages: "kom_messages",
};

const AVATAR_EMOJIS = ["😀", "😎", "🦊", "🐼", "🐸", "🦄", "👾", "🤖", "🐙", "🦁", "🐵", "🐯"];
const COLORS = ["#5865F2", "#ED4245", "#3BA55D", "#FAA61A", "#EB459E", "#00A8FC", "#9B59B6", "#E67E22"];

/* ---------- low level ---------- */
function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}
function write<T>(key: string, value: T) {
  localStorage.setItem(key, JSON.stringify(value));
  emit();
}

/* ---------- pub/sub ---------- */
const listeners = new Set<() => void>();
let channel: BroadcastChannel | null = null;
try {
  channel = new BroadcastChannel("komunikator");
  channel.onmessage = () => listeners.forEach((l) => l());
} catch {
  channel = null;
}
window.addEventListener("storage", () => listeners.forEach((l) => l()));

function emit() {
  listeners.forEach((l) => l());
  channel?.postMessage("update");
}
export function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

/* ---------- token (jedno urządzenie = jeden token) ---------- */
function makeToken() {
  return "usr_" + Math.random().toString(36).slice(2, 8) + Math.random().toString(36).slice(2, 6);
}
export function getMyToken(): string {
  let t = localStorage.getItem(KEYS.token);
  if (!t) {
    t = makeToken();
    localStorage.setItem(KEYS.token, t);
  }
  return t;
}

/* ---------- profiles ---------- */
export function getProfiles(): Record<string, Profile> {
  return read<Record<string, Profile>>(KEYS.profiles, {});
}
export function getProfile(token: string): Profile {
  const profiles = getProfiles();
  return (
    profiles[token] || {
      token,
      name: "Nieznajomy",
      avatar: "👤",
      color: "#747f8d",
    }
  );
}
export function ensureMyProfile(): Profile {
  const token = getMyToken();
  const profiles = getProfiles();
  if (!profiles[token]) {
    const idx = Object.keys(profiles).length;
    profiles[token] = {
      token,
      name: "Użytkownik-" + token.slice(4, 8),
      avatar: AVATAR_EMOJIS[idx % AVATAR_EMOJIS.length],
      color: COLORS[idx % COLORS.length],
    };
    write(KEYS.profiles, profiles);
  }
  return profiles[token];
}
export function updateMyProfile(patch: Partial<Profile>) {
  const token = getMyToken();
  const profiles = getProfiles();
  profiles[token] = { ...getProfile(token), ...patch, token };
  write(KEYS.profiles, profiles);
}

export function findTokenByNameOrToken(query: string): string | null {
  const q = query.trim().toLowerCase();
  const profiles = getProfiles();
  if (profiles[query]) return query;
  for (const p of Object.values(profiles)) {
    if (p.name.toLowerCase() === q || p.token.toLowerCase() === q) return p.token;
  }
  return null;
}

/* ---------- chats ---------- */
export function getChats(): Chat[] {
  const chats = read<Chat[]>(KEYS.chats, []);
  if (!chats.find((c) => c.id === GLOBAL_CHAT_ID)) {
    chats.unshift({
      id: GLOBAL_CHAT_ID,
      name: "🌍 Czat globalny",
      founder: "",
      admins: [],
      bans: {},
      mutes: {},
      createdAt: Date.now(),
    });
    write(KEYS.chats, chats);
  }
  return chats;
}
export function getChat(id: string): Chat | undefined {
  return getChats().find((c) => c.id === id);
}
function saveChats(chats: Chat[]) {
  write(KEYS.chats, chats);
}
export function createGroup(name: string): Chat {
  const token = getMyToken();
  const chats = getChats();
  const chat: Chat = {
    id: "grp_" + Math.random().toString(36).slice(2, 9),
    name: name.trim() || "Nowa grupa",
    founder: token,
    admins: [token],
    bans: {},
    mutes: {},
    createdAt: Date.now(),
  };
  chats.push(chat);
  saveChats(chats);
  return chat;
}
export function updateChat(id: string, updater: (c: Chat) => void) {
  const chats = getChats();
  const chat = chats.find((c) => c.id === id);
  if (!chat) return;
  updater(chat);
  saveChats(chats);
}

export function isAdmin(chat: Chat, token: string): boolean {
  if (chat.id === GLOBAL_CHAT_ID) return chat.admins.includes(token);
  return chat.founder === token || chat.admins.includes(token);
}
export function isFounder(chat: Chat, token: string): boolean {
  if (chat.id === GLOBAL_CHAT_ID) return chat.admins.includes(token);
  return chat.founder === token;
}
export function isBanned(chat: Chat, token: string): boolean {
  return !!chat.bans[token];
}
export function muteRemaining(chat: Chat, token: string): number {
  const until = chat.mutes[token];
  if (!until) return 0;
  return Math.max(0, until - Date.now());
}

/* ---------- messages ---------- */
export function getMessages(chatId: string): Message[] {
  const all = read<Record<string, Message[]>>(KEYS.messages, {});
  return all[chatId] || [];
}
export function sendMessage(chatId: string, text: string, system = false) {
  const all = read<Record<string, Message[]>>(KEYS.messages, {});
  const list = all[chatId] || [];
  list.push({
    id: "msg_" + Date.now() + "_" + Math.random().toString(36).slice(2, 6),
    chatId,
    token: getMyToken(),
    text,
    ts: Date.now(),
    system,
  });
  all[chatId] = list;
  write(KEYS.messages, all);
}
export function systemMessage(chatId: string, text: string) {
  const all = read<Record<string, Message[]>>(KEYS.messages, {});
  const list = all[chatId] || [];
  list.push({
    id: "sys_" + Date.now() + "_" + Math.random().toString(36).slice(2, 6),
    chatId,
    token: "SYSTEM",
    text,
    ts: Date.now(),
    system: true,
  });
  all[chatId] = list;
  write(KEYS.messages, all);
}
