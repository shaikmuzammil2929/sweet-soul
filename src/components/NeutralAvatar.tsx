import React from 'react';

const SVG_DATA = encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" fill="none">
    <rect width="120" height="120" fill="#F3F4F6"/>
    <circle cx="60" cy="44" r="22" fill="#D1D5DB"/>
    <path d="M22 108c0-20.987 17.013-38 38-38s38 17.013 38 38" fill="#D1D5DB"/>
  </svg>`
);

export const NEUTRAL_AVATAR_URL = `data:image/svg+xml;utf8,${SVG_DATA}`;

export function isRealPhotoUrl(url?: string | null): boolean {
  if (!url) return false;
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (trimmed === NEUTRAL_AVATAR_URL) return false;
  return true;
}

export const NeutralAvatar: React.FC<{ className?: string; alt?: string }> = ({
  className = 'w-full h-full object-cover',
  alt = 'No profile photo',
}) => (
  <img src={NEUTRAL_AVATAR_URL} alt={alt} className={className} />
);
