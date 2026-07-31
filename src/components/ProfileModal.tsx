import { useRef, useState } from "react";
import { getMyToken, getProfile, updateMyProfile } from "../lib/store";
import { Avatar } from "./Avatar";

const EMOJIS = ["😀", "😎", "🦊", "🐼", "🐸", "🦄", "👾", "🤖", "🐙", "🦁", "🐵", "🐯", "🐧", "🦉", "🐝", "🌟"];
const COLORS = ["#5865F2", "#ED4245", "#3BA55D", "#FAA61A", "#EB459E", "#00A8FC", "#9B59B6", "#E67E22"];

export function ProfileModal({ onClose }: { onClose: () => void }) {
  const token = getMyToken();
  const current = getProfile(token);
  const [name, setName] = useState(current.name);
  const [avatar, setAvatar] = useState(current.avatar);
  const [color, setColor] = useState(current.color);
  const fileRef = useRef<HTMLInputElement>(null);

  const isImage = avatar.startsWith("data:") || avatar.startsWith("http");

  const handleFile = (f: File) => {
    const reader = new FileReader();
    reader.onload = () => setAvatar(reader.result as string);
    reader.readAsDataURL(f);
  };

  const save = () => {
    updateMyProfile({ name: name.trim().slice(0, 24) || current.name, avatar, color });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4" onClick={onClose}>
      <div
        className="w-full max-w-md rounded-2xl bg-[#313338] p-6 text-slate-100 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="mb-1 text-xl font-bold">Twój profil</h2>
        <p className="mb-5 text-xs text-slate-400">
          Token urządzenia: <span className="rounded bg-black/30 px-1.5 py-0.5 font-mono">{token}</span>
        </p>

        <div className="mb-5 flex items-center gap-4">
          <Avatar profile={{ ...current, avatar, color }} size={72} />
          <div className="flex flex-col gap-2">
            <button
              onClick={() => fileRef.current?.click()}
              className="rounded-md bg-[#5865F2] px-3 py-1.5 text-sm font-medium hover:bg-[#4752c4]"
            >
              Wgraj zdjęcie
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
            />
          </div>
        </div>

        <label className="mb-1 block text-xs font-semibold uppercase text-slate-400">Nazwa</label>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={24}
          className="mb-4 w-full rounded-md bg-[#1e1f22] px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-[#5865F2]"
        />

        <label className="mb-1 block text-xs font-semibold uppercase text-slate-400">Emoji awatara</label>
        <div className="mb-4 flex flex-wrap gap-1.5">
          {EMOJIS.map((e) => (
            <button
              key={e}
              onClick={() => setAvatar(e)}
              className={`flex h-9 w-9 items-center justify-center rounded-md text-lg hover:bg-white/10 ${
                avatar === e ? "bg-[#5865F2]" : "bg-[#1e1f22]"
              }`}
            >
              {e}
            </button>
          ))}
        </div>

        {!isImage && (
          <>
            <label className="mb-1 block text-xs font-semibold uppercase text-slate-400">Kolor tła</label>
            <div className="mb-5 flex flex-wrap gap-2">
              {COLORS.map((c) => (
                <button
                  key={c}
                  onClick={() => setColor(c)}
                  className={`h-8 w-8 rounded-full ${color === c ? "ring-2 ring-white ring-offset-2 ring-offset-[#313338]" : ""}`}
                  style={{ background: c }}
                />
              ))}
            </div>
          </>
        )}

        <div className="flex justify-end gap-2">
          <button onClick={onClose} className="rounded-md px-4 py-2 text-sm hover:underline">
            Anuluj
          </button>
          <button onClick={save} className="rounded-md bg-[#3BA55D] px-4 py-2 text-sm font-semibold hover:bg-[#2d8049]">
            Zapisz
          </button>
        </div>
      </div>
    </div>
  );
}
