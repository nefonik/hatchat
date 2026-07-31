import { useEffect, useRef, useState } from "react";
import { COMMANDS } from "../lib/commands";
import type { CommandDef } from "../lib/commands";

interface Props {
  disabled?: boolean;
  disabledReason?: string;
  onSend: (text: string) => void;
}

export function MessageInput({ disabled, disabledReason, onSend }: Props) {
  const [value, setValue] = useState("");
  const [selected, setSelected] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const showCommands = value.startsWith("/") && !value.includes(" ");
  const query = value.slice(1).toLowerCase();
  const matches: CommandDef[] = showCommands
    ? COMMANDS.filter((c) => c.name.startsWith(query))
    : [];

  useEffect(() => {
    setSelected(0);
  }, [value]);

  const pick = (cmd: CommandDef) => {
    setValue("/" + cmd.name + " ");
    inputRef.current?.focus();
  };

  const submit = () => {
    const text = value.trim();
    if (!text) return;
    onSend(text);
    setValue("");
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (matches.length > 0) {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setSelected((s) => (s + 1) % matches.length);
        return;
      }
      if (e.key === "ArrowUp") {
        e.preventDefault();
        setSelected((s) => (s - 1 + matches.length) % matches.length);
        return;
      }
      if (e.key === "Tab") {
        e.preventDefault();
        pick(matches[selected]);
        return;
      }
      if (e.key === "Enter") {
        e.preventDefault();
        pick(matches[selected]);
        return;
      }
    }
    if (e.key === "Enter") {
      e.preventDefault();
      submit();
    }
  };

  return (
    <div className="relative px-4 pb-4">
      {matches.length > 0 && (
        <div className="absolute bottom-full left-4 right-4 mb-2 overflow-hidden rounded-lg border border-black/40 bg-[#2b2d31] shadow-xl">
          <div className="border-b border-black/30 px-3 py-2 text-xs font-bold uppercase tracking-wide text-slate-400">
            Komendy — {matches.length}
          </div>
          <div className="max-h-72 overflow-y-auto">
            {matches.map((c, i) => (
              <button
                key={c.name}
                onMouseEnter={() => setSelected(i)}
                onClick={() => pick(c)}
                className={`flex w-full items-center gap-3 px-3 py-2 text-left ${
                  i === selected ? "bg-[#3f4147]" : ""
                }`}
              >
                <span className="font-mono text-sm font-semibold text-slate-100">{c.usage}</span>
                <span className="truncate text-xs text-slate-400">{c.description}</span>
                {c.adminOnly && (
                  <span className="ml-auto shrink-0 rounded bg-[#ED4245]/20 px-1.5 py-0.5 text-[10px] font-bold text-[#ED4245]">
                    ADMIN
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="flex items-center gap-2 rounded-lg bg-[#383a40] px-4 py-2.5">
        <span className="text-lg text-slate-400">＋</span>
        <input
          ref={inputRef}
          value={value}
          disabled={disabled}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={onKeyDown}
          placeholder={disabled ? disabledReason : "Napisz wiadomość albo wpisz /"}
          className="flex-1 bg-transparent text-sm text-slate-100 placeholder-slate-500 outline-none disabled:cursor-not-allowed"
        />
        <button
          onClick={submit}
          disabled={disabled || !value.trim()}
          className="text-xl text-[#5865F2] disabled:text-slate-600"
          title="Wyślij"
        >
          ➤
        </button>
      </div>
    </div>
  );
}
