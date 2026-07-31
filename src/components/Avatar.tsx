import type { Profile } from "../lib/types";

export function Avatar({ profile, size = 40 }: { profile: Profile; size?: number }) {
  const isImage = profile.avatar.startsWith("data:") || profile.avatar.startsWith("http");
  return (
    <div
      className="flex shrink-0 items-center justify-center overflow-hidden rounded-full text-white select-none"
      style={{
        width: size,
        height: size,
        background: isImage ? undefined : profile.color,
        fontSize: size * 0.5,
      }}
    >
      {isImage ? (
        <img src={profile.avatar} alt={profile.name} className="h-full w-full object-cover" />
      ) : (
        <span>{profile.avatar}</span>
      )}
    </div>
  );
}
