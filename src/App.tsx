import { useEffect, useState } from "react";
import { ChatView } from "./components/ChatView";
import { ProfileModal } from "./components/ProfileModal";
import { Sidebar } from "./components/Sidebar";
import { useStoreTick } from "./hooks/useStore";
import { GLOBAL_CHAT_ID, ensureMyProfile, getChats } from "./lib/store";

export default function App() {
  useStoreTick();
  const [activeId, setActiveId] = useState(GLOBAL_CHAT_ID);
  const [showProfile, setShowProfile] = useState(false);

  useEffect(() => {
    ensureMyProfile();
  }, []);

  const chats = getChats();
  const activeChat = chats.find((c) => c.id === activeId) || chats[0];

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#1e1f22] font-sans text-slate-100">
      <Sidebar
        chats={chats}
        activeId={activeChat.id}
        onSelect={setActiveId}
        onOpenProfile={() => setShowProfile(true)}
      />
      <ChatView chat={activeChat} onGoto={setActiveId} />
      {showProfile && <ProfileModal onClose={() => setShowProfile(false)} />}
    </div>
  );
}
