import { useState } from "react";
import { GLOBAL_CHAT_ID, createGroup, getMyToken, getProfile, isAdmin, systemMessage } from "../lib/store";
import type { Chat } from "../lib/types";
import { Avatar } from "./Avatar";

interface Props {
  chats: Chat[];
  activeId: string;
  onSelect: (id: string) => void;
  onOpenProfile: () => void;
}

export function Sidebar({ chats, activeId, onSelect, onOpenProfile }: Props) {
  const myToken = getMyToken();
  const me = getProfile(myToken);
  const [creating, setCreating] = useState(false);
  const [name, setName] = useState("");

  const create = () => {
    if (!name.trim()) return;
    const g = createGroup(name.trim());
    systemMessage(g.id, `Grupa „${g.name}" została utworzona przez ${me.name}.`);
    setName("");
    setCreating(false);
    onSelect(g.id);
  };

  return (
    <div className="flex h-full w-64 shrink-0 flex-col bg-[#2b2d31]">
      <div className="flex items-center justify-between border-b border-black/30 px-4 py-3.5">
        <span className="font-bold text-slate-100">💬 Komunikator</span>
      </div>

      <div className="flex items-center justify-between px-4 pb-1 pt-3">
        <span className="text-xs font-bold uppercase tracking-wide text-slate-400">Kanały</span>
        <button
          onClick={() => setCreating((c) => !c)}
          className="text-lg leading-none text-slate-400 hover:text-slate-100"
          title="Stwórz grupę"
        >
          ＋
        </button>
      </div>

      {creating && (
        <div className="px-2 pb-2">
          <input
            autoFocus
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && create()}
            placeholder="Nazwa grupy…"
            className="w-full rounded bg-[#1e1f22] px-2 py-1.5 text-sm text-slate-100 outline-none focus:ring-2 focus:ring-[#5865F2]"
          />
          <button
            onClick={create}
            className="mt-1 w-full rounded bg-[#5865F2] py-1.5 text-xs font-semibold text-white hover:bg-[#4752c4]"
          >
            Stwórz grupę
          </button>
        </div>
      )}

      <div className="flex-1 space-y-0.5 overflow-y-auto px-2">
        {chats.map((c) => {
          const active = c.id === activeId;
          const iAmAdmin = isAdmin(c, myToken);
          return (
            <button
              key={c.id}
              onClick={() => onSelect(c.id)}
              className={`flex w-full items-center gap-2 rounded px-2 py-1.5 text-left text-sm ${
                active ? "bg-[#404249] text-white" : "text-slate-400 hover:bg-[#35373c] hover:text-slate-200"
              }`}
            >
              <span className="truncate">
                {c.id === GLOBAL_CHAT_ID ? "" : "# "}
                {c.name}
              </span>
              {iAmAdmin && <span className="ml-auto text-xs">👑</span>}
            </button>
          );
        })}
      </div>

      {/* profile bar */}
      <button
        onClick={onOpenProfile}
        className="flex items-center gap-2 border-t border-black/30 bg-[#232428] px-3 py-2 text-left hover:bg-[#313338]"
      >
        <Avatar profile={me} size={36} />
        <div className="min-w-0 flex-1">
          <div className="truncate text-sm font-semibold text-slate-100">{me.name}</div>
          <div className="truncate font-mono text-[10px] text-slate-500">{me.token}</div>
        </div>
        <span className="text-slate-400">⚙️</span>
      </button>
    </div>
  );
}
