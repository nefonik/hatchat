export interface Profile {
  token: string;
  name: string;
  avatar: string; // emoji or base64 data-url
  color: string;
}

export interface Mute {
  until: number; // timestamp ms
}

export interface Chat {
  id: string;
  name: string;
  founder: string; // token, "" for global
  admins: string[]; // tokens
  bans: Record<string, { reason: string; by: string }>;
  mutes: Record<string, number>; // token -> until timestamp
  createdAt: number;
}

export interface Message {
  id: string;
  chatId: string;
  token: string;
  text: string;
  ts: number;
  system?: boolean;
}
