import { useEffect, useRef, useState } from "react";
import { runCommand } from "../lib/commands";
import {
  GLOBAL_CHAT_ID,
  getMessages,
  getMyToken,
  getProfile,
  isAdmin,
  isBanned,
  isFounder,
  muteRemaining,
  sendMessage,
} from "../lib/store";
import type { Chat } from "../lib/types";
import { Avatar } from "./Avatar";
import { MessageInput } from "./MessageInput";

function fmtTime(ts: number) {
  return new Date(ts).toLocaleTimeString("pl-PL", { hour: "2-digit", minute: "2-digit" });
}
function fmtDur(ms: number) {
  const m = Math.ceil(ms / 60000);
  if (m < 60) return `${m} min`;
  const h = Math.floor(m / 60);
  return `${h}h ${m % 60}min`;
}

export function ChatView({ chat, onGoto }: { chat: Chat; onGoto: (id: string) => void }) {
  const myToken = getMyToken();
  const messages = getMessages(chat.id);
  const [toast, setToast] = useState<{ ok: boolean; msg: string } | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [, setNow] = useState(0);

  useEffect(() => {
    const t = setInterval(() => setNow((n) => n + 1), 1000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight });
  }, [messages.length, chat.id]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(t);
  }, [toast]);

  const banned = isBanned(chat, myToken);
  const muteLeft = muteRemaining(chat, myToken);
  const admin = isAdmin(chat, myToken);

  let disabled = false;
  let reason = "";
  if (banned) {
    disabled = true;
    reason = "Zostałeś zbanowany na tym czacie 🔨";
  } else if (muteLeft > 0) {
    disabled = true;
    reason = `Jesteś wyciszony jeszcze przez ${fmtDur(muteLeft)} 🔇`;
  }

  const handleSend = (text: string) => {
    if (text.startsWith("/")) {
      const res = runCommand(text, chat.id);
      setToast({ ok: res.ok, msg: res.message });
      if (res.gotoChatId) onGoto(res.gotoChatId);
      return;
    }
    sendMessage(chat.id, text);
  };

  return (
    <div className="flex h-full flex-1 flex-col bg-[#313338]">
      {/* header */}
      <div className="flex items-center gap-3 border-b border-black/30 px-4 py-3 shadow-sm">
        <span className="text-lg font-bold text-slate-100">{chat.name}</span>
        {chat.id === GLOBAL_CHAT_ID ? (
          <span className="rounded bg-[#5865F2]/20 px-2 py-0.5 text-xs font-semibold text-[#8b93ff]">
            kanał globalny
          </span>
        ) : (
          <span className="text-xs text-slate-400">
            założyciel: {getProfile(chat.founder).name}
          </span>
        )}
        {admin && (
          <span className="ml-auto rounded bg-[#3BA55D]/20 px-2 py-0.5 text-xs font-semibold text-[#5ad07f]">
            👑 masz admina
          </span>
        )}
      </div>

      {/* messages */}
      <div ref={scrollRef} className="flex-1 space-y-1 overflow-y-auto px-4 py-4">
        {messages.length === 0 && (
          <div className="mt-10 text-center text-sm text-slate-500">
            Brak wiadomości. Napisz coś jako pierwszy! Wpisz <span className="font-mono">/</span> aby zobaczyć komendy.
          </div>
        )}
        {messages.map((m) => {
          if (m.system) {
            return (
              <div key={m.id} className="py-1 text-center text-xs italic text-slate-500">
                — {m.text} —
              </div>
            );
          }
          const p = getProfile(m.token);
          const isAdminMsg = isFounder(chat, m.token) || isAdmin(chat, m.token);
          return (
            <div key={m.id} className="group flex gap-3 rounded px-2 py-1 hover:bg-black/10">
              <Avatar profile={p} size={40} />
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline gap-2">
                  <span className="font-semibold" style={{ color: p.color }}>
                    {p.name}
                  </span>
                  {isAdminMsg && <span className="text-xs">👑</span>}
                  {m.token === myToken && (
                    <span className="rounded bg-white/10 px-1 text-[10px] text-slate-400">Ty</span>
                  )}
                  <span className="text-xs text-slate-500">{fmtTime(m.ts)}</span>
                </div>
                <div className="whitespace-pre-wrap break-words text-slate-200">{m.text}</div>
              </div>
            </div>
          );
        })}
      </div>

      {/* toast */}
      {toast && (
        <div className="px-4">
          <div
            className={`mb-2 whitespace-pre-wrap rounded-md px-3 py-2 text-sm ${
              toast.ok ? "bg-[#3BA55D]/20 text-[#7bdd9c]" : "bg-[#ED4245]/20 text-[#ff8a8c]"
            }`}
          >
            {toast.msg}
          </div>
        </div>
      )}

      <MessageInput disabled={disabled} disabledReason={reason} onSend={handleSend} />
    </div>
  );
}
