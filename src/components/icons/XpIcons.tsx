import type { CSSProperties } from 'react';
import type { AppId } from '../../types/desktop';

interface IconProps {
  size?: number;
  style?: CSSProperties;
  className?: string;
}

export function NotepadIcon({ size = 32, style, className }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" style={style} className={className} aria-hidden="true">
      <rect x="6" y="4" width="20" height="25" rx="2" fill="#FFFFFF" stroke="#5A7EA8" strokeWidth="1.5" />
      <rect x="6" y="4" width="20" height="5" rx="1.5" fill="#4BA3E3" stroke="#2D6A9F" strokeWidth="1.2" />
      <line x1="9" y1="3" x2="9" y2="6" stroke="#2D6A9F" strokeWidth="2" strokeLinecap="round" />
      <line x1="14" y1="3" x2="14" y2="6" stroke="#2D6A9F" strokeWidth="2" strokeLinecap="round" />
      <line x1="19" y1="3" x2="19" y2="6" stroke="#2D6A9F" strokeWidth="2" strokeLinecap="round" />
      <line x1="23" y1="3" x2="23" y2="6" stroke="#2D6A9F" strokeWidth="2" strokeLinecap="round" />
      <line x1="9" y1="13" x2="23" y2="13" stroke="#89A4C7" strokeWidth="1.5" />
      <line x1="9" y1="17" x2="21" y2="17" stroke="#89A4C7" strokeWidth="1.5" />
      <line x1="9" y1="21" x2="23" y2="21" stroke="#89A4C7" strokeWidth="1.5" />
      <line x1="9" y1="25" x2="17" y2="25" stroke="#89A4C7" strokeWidth="1.5" />
    </svg>
  );
}

export function PdfIcon({ size = 32, style, className }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" style={style} className={className} aria-hidden="true">
      <path d="M7 3H20L26 9V28C26 28.6 25.6 29 25 29H7C6.4 29 6 28.6 6 28V4C6 3.4 6.4 3 7 3Z" fill="#FFFFFF" stroke="#6E7885" strokeWidth="1.5" />
      <path d="M20 3V9H26" fill="#DCE3EC" stroke="#6E7885" strokeWidth="1.2" strokeLinejoin="round" />
      <rect x="4" y="14" width="18" height="9" rx="1.5" fill="#D92B2B" stroke="#8E1414" strokeWidth="1" />
      <text x="13" y="20.8" textAnchor="middle" fill="#FFFFFF" fontSize="6.8" fontWeight="bold" fontFamily="Tahoma, sans-serif">
        PDF
      </text>
      <line x1="9" y1="9" x2="17" y2="9" stroke="#B0BAC5" strokeWidth="1.5" />
      <line x1="9" y1="26" x2="22" y2="26" stroke="#B0BAC5" strokeWidth="1.5" />
    </svg>
  );
}

export function InternetExplorerIcon({ size = 32, style, className }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" style={style} className={className} aria-hidden="true">
      <defs>
        <linearGradient id="ieBlue" x1="0" y1="0" x2="32" y2="32" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#65C7FF" />
          <stop offset="55%" stopColor="#1B75DC" />
          <stop offset="100%" stopColor="#0E449B" />
        </linearGradient>
        <linearGradient id="ieGold" x1="4" y1="22" x2="29" y2="8" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFD84D" />
          <stop offset="100%" stopColor="#F59E0B" />
        </linearGradient>
      </defs>
      <circle cx="16" cy="16" r="11" fill="url(#ieBlue)" stroke="#0D3C89" strokeWidth="1.2" />
      <path
        d="M8.5 16.5C8.5 12 12 9 16.5 9C20.5 9 23.5 11.5 23.5 15.5H12.5C12.8 18.2 14.5 19.6 17.2 19.6C19.2 19.6 20.6 18.8 21.8 17.8L23.8 20.4C21.8 22.3 19.4 23.2 16.5 23.2C11.5 23.2 8.5 20.3 8.5 16.5Z"
        fill="#FFFFFF"
      />
      <ellipse
        cx="16"
        cy="16.5"
        rx="13.5"
        ry="5.2"
        transform="rotate(-24 16 16.5)"
        stroke="url(#ieGold)"
        strokeWidth="2.4"
      />
    </svg>
  );
}

export function ExecutableIcon({ size = 32, style, className }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" style={style} className={className} aria-hidden="true">
      <rect x="4" y="5" width="24" height="22" rx="2" fill="#ECE9D8" stroke="#0054E3" strokeWidth="1.6" />
      <rect x="4" y="5" width="24" height="6" rx="1.5" fill="#0054E3" />
      <circle cx="24.5" cy="8" r="1.4" fill="#E35A39" />
      <rect x="9" y="15" width="14" height="8" rx="1" fill="#FFFFFF" stroke="#7F9DB9" strokeWidth="1.2" />
      <path d="M13 17.5L19 19L13 20.5V17.5Z" fill="#3C9A38" />
    </svg>
  );
}

export function WindowsFlagIcon({ size = 20, style, className }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={style} className={className} aria-hidden="true">
      <path d="M3 5.5C6 4.5 8.5 4.5 11.2 5.4L9.8 11.2C7.4 10.4 5 10.4 2 11.3L3 5.5Z" fill="#F25022" />
      <path d="M12.5 5.8C15.2 6.6 17.8 6.6 20.8 5.6L19.6 11.5C16.9 12.3 14.3 12.2 11.2 11.4L12.5 5.8Z" fill="#7FBA00" />
      <path d="M1.7 12.6C4.7 11.8 7.2 11.8 9.6 12.6L8.3 18.4C5.9 17.6 3.5 17.6 0.6 18.5L1.7 12.6Z" fill="#00A4EF" />
      <path d="M11 12.8C14 13.7 16.5 13.7 19.3 12.8L18.1 18.6C15.4 19.5 12.8 19.4 9.7 18.6L11 12.8Z" fill="#FFB900" />
    </svg>
  );
}

export function UserAvatarIcon({ size = 48, style, className }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" style={style} className={className} aria-hidden="true">
      <defs>
        <linearGradient id="avatarBg" x1="0" y1="0" x2="48" y2="48" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#9ED2FF" />
          <stop offset="100%" stopColor="#3B79D9" />
        </linearGradient>
      </defs>
      <rect width="48" height="48" rx="4" fill="url(#avatarBg)" />
      <circle cx="24" cy="18" r="8.5" fill="#FDE0C6" stroke="#365899" strokeWidth="1.4" />
      <path d="M15.5 17.5C15.5 12.5 19.5 9.5 24 9.5C28.5 9.5 32.5 12.5 32.5 17.5C30 14.5 27.5 14 24 14C20.5 14 18 14.5 15.5 17.5Z" fill="#4A3222" />
      <path d="M10 42C10.8 33.5 16.5 29 24 29C31.5 29 37.2 33.5 38 42H10Z" fill="#2155B5" stroke="#153B82" strokeWidth="1.4" />
    </svg>
  );
}

export function AppIcon({ appId, size = 32 }: { appId: AppId; size?: number }) {
  switch (appId) {
    case 'motivation':
    case 'credits':
      return <NotepadIcon size={size} />;
    case 'cv':
      return <PdfIcon size={size} />;
    case 'ie':
      return <InternetExplorerIcon size={size} />;
    case 'keep-pushing':
      return <ExecutableIcon size={size} />;
  }
}
