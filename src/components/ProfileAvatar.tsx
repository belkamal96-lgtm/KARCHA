import React, { useEffect, useState } from 'react';
import { UserRound } from 'lucide-react';

export interface TikTokProfile {
  username: string;
  nickname: string;
  avatarUrl: string | null;
}

interface ProfileAvatarProps {
  profile: TikTokProfile | null;
  fallbackName: string;
  size?: number;
  loading?: boolean;
  className?: string;
}

export function ProfileAvatar({
  profile,
  fallbackName,
  size = 28,
  loading = false,
  className = '',
}: ProfileAvatarProps) {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [profile?.avatarUrl]);

  const clean = (profile?.nickname || profile?.username || fallbackName || '').trim().replace(/^@+/, '');
  const initial = clean ? clean[0].toUpperCase() : '';

  if (loading) {
    return (
      <div
        className={`rounded-full bg-[#ECECEF] flex items-center justify-center shrink-0 ${className}`}
        style={{ width: size, height: size }}
        aria-label="Looking up profile"
      >
        <span
          className="rounded-full border-[2px] border-[#C5C7CE] border-t-[#161823] animate-arc-spin"
          style={{ width: Math.round(size * 0.52), height: Math.round(size * 0.52) }}
        />
      </div>
    );
  }

  if (profile?.avatarUrl && !imgFailed) {
    return (
      <img
        src={profile.avatarUrl}
        alt={profile.nickname || profile.username}
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
        className={`rounded-full object-cover shrink-0 ring-1 ring-black/10 bg-[#EAEAEF] ${className}`}
        style={{ width: size, height: size }}
      />
    );
  }

  if (initial) {
    return (
      <div
        className={`rounded-full bg-[#2F333B] text-white font-bold flex items-center justify-center shrink-0 ring-1 ring-black/10 select-none ${className}`}
        style={{ width: size, height: size, fontSize: Math.max(10, Math.round(size * 0.44)) }}
        aria-hidden="true"
      >
        {initial}
      </div>
    );
  }

  return (
    <div
      className={`rounded-full bg-[#E5E6EA] text-[#8E9099] flex items-center justify-center shrink-0 ${className}`}
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      <UserRound size={Math.round(size * 0.56)} strokeWidth={2} />
    </div>
  );
}
