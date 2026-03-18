import React from 'react';
import { AdvancedAvatar } from './AdvancedAvatar';

// ─── TYPES ───────────────────────────────────────────────────────────────────

export type AvatarType = 'human' | 'animal' | 'mythological';
export type Gender = 'male' | 'female' | 'other';
export type SkinTone = '' | '🏻' | '🏼' | '🏽' | '🏾' | '🏿';

export interface AvatarConfig {
  type: AvatarType;
  character: string;
  gender: Gender;
  primaryColor: string;
  skinTone: SkinTone;
  // Advanced customization for realistic AI avatars
  hairStyle?: string;
  hairColor?: string;
  eyeColor?: string;
  bodyColor?: string;
}

// ─── CHARACTER DEFINITIONS ────────────────────────────────────────────────────

interface CharDef {
  id: string;
  labelEn: string;
  labelHe: string;
  emoji?: string;
  genderedEmoji?: { male: string; female: string; other: string };
  bgInner: string;
  bgOuter: string;
}

// Regular people — gender-aware, skin-tone aware
export const HUMAN_REGULAR: CharDef[] = [
  {
    id: 'person', labelEn: 'Regular', labelHe: 'אדם רגיל',
    genderedEmoji: { male: '👨', female: '👩', other: '🧑' },
    bgInner: '#1e3060', bgOuter: '#0a1430',
  },
  {
    id: 'professional', labelEn: 'Professional', labelHe: 'מקצועי',
    genderedEmoji: { male: '👨‍💼', female: '👩‍💼', other: '🧑‍💼' },
    bgInner: '#1e1e58', bgOuter: '#0a0a26',
  },
  {
    id: 'artist', labelEn: 'Artist', labelHe: 'אמן',
    genderedEmoji: { male: '👨‍🎨', female: '👩‍🎨', other: '🧑‍🎨' },
    bgInner: '#4a1e40', bgOuter: '#1c0a18',
  },
  {
    id: 'hacker', labelEn: 'Hacker', labelHe: 'האקר',
    genderedEmoji: { male: '👨‍💻', female: '👩‍💻', other: '🧑‍💻' },
    bgInner: '#0a2a18', bgOuter: '#041008',
  },
  {
    id: 'student', labelEn: 'Student', labelHe: 'סטודנט',
    genderedEmoji: { male: '👨‍🎓', female: '👩‍🎓', other: '🧑‍🎓' },
    bgInner: '#362808', bgOuter: '#140e02',
  },
  {
    id: 'detective', labelEn: 'Detective', labelHe: 'בלש',
    genderedEmoji: { male: '🕵️‍♂️', female: '🕵️‍♀️', other: '🕵️' },
    bgInner: '#18182a', bgOuter: '#080810',
  },
];

// Fantasy humans — single emoji, not gender-aware
export const HUMAN_FANTASY: CharDef[] = [
  { id: 'warrior', labelEn: 'Warrior',  labelHe: 'לוחם',    emoji: '⚔️',  bgInner: '#3c1414', bgOuter: '#180606' },
  { id: 'mage',    labelEn: 'Mage',     labelHe: 'קוסם',    emoji: '🧙',  bgInner: '#180e58', bgOuter: '#07051e' },
  { id: 'ninja',   labelEn: 'Ninja',    labelHe: "נינג'ה",  emoji: '🥷',  bgInner: '#081020', bgOuter: '#04080c' },
  { id: 'scholar', labelEn: 'Scholar',  labelHe: 'מלומד',   emoji: '📚',  bgInner: '#2a180a', bgOuter: '#100804' },
  { id: 'rogue',   labelEn: 'Rogue',    labelHe: 'גנב',     emoji: '🗡️',  bgInner: '#142414', bgOuter: '#081008' },
  { id: 'knight',  labelEn: 'Knight',   labelHe: 'אביר',    emoji: '🛡️',  bgInner: '#202234', bgOuter: '#0c0e18' },
];

export const ANIMAL_CHARACTERS: CharDef[] = [
  { id: 'lion',    labelEn: 'Lion',    labelHe: 'אריה',  emoji: '🦁',  bgInner: '#3c3008', bgOuter: '#181204' },
  { id: 'wolf',    labelEn: 'Wolf',    labelHe: 'זאב',   emoji: '🐺',  bgInner: '#202038', bgOuter: '#0e0e18' },
  { id: 'fox',     labelEn: 'Fox',     labelHe: 'שועל',  emoji: '🦊',  bgInner: '#3c2008', bgOuter: '#180c04' },
  { id: 'eagle',   labelEn: 'Eagle',   labelHe: 'נשר',   emoji: '🦅',  bgInner: '#183040', bgOuter: '#081418' },
  { id: 'tiger',   labelEn: 'Tiger',   labelHe: 'נמר',   emoji: '🐯',  bgInner: '#342008', bgOuter: '#140c04' },
  { id: 'owl',     labelEn: 'Owl',     labelHe: 'ינשוף', emoji: '🦉',  bgInner: '#241830', bgOuter: '#0c0814' },
  { id: 'bear',    labelEn: 'Bear',    labelHe: 'דוב',   emoji: '🐻',  bgInner: '#2c2018', bgOuter: '#100c08' },
  { id: 'shark',   labelEn: 'Shark',   labelHe: 'כריש',  emoji: '🦈',  bgInner: '#082830', bgOuter: '#041014' },
];

export const MYTHOLOGICAL_CHARACTERS: CharDef[] = [
  { id: 'dragon',  labelEn: 'Dragon',   labelHe: 'דרקון',  emoji: '🐉',  bgInner: '#380808', bgOuter: '#160404' },
  { id: 'phoenix', labelEn: 'Phoenix',  labelHe: 'פניקס',  emoji: '🔥',  bgInner: '#3c2008', bgOuter: '#180c04' },
  { id: 'unicorn', labelEn: 'Unicorn',  labelHe: 'חד-קרן', emoji: '🦄',  bgInner: '#340834', bgOuter: '#140614' },
  { id: 'elf',     labelEn: 'Elf',      labelHe: 'אלף',    emoji: '🧝',  bgInner: '#083820', bgOuter: '#04180c' },
  { id: 'vampire', labelEn: 'Vampire',  labelHe: 'ערפד',   emoji: '🧛',  bgInner: '#280808', bgOuter: '#100404' },
  { id: 'demon',   labelEn: 'Demon',    labelHe: 'שד',     emoji: '😈',  bgInner: '#380808', bgOuter: '#160404' },
  { id: 'oni',     labelEn: 'Oni',      labelHe: 'אוני',   emoji: '👹',  bgInner: '#300814', bgOuter: '#12040a' },
  { id: 'mermaid', labelEn: 'Mermaid',  labelHe: 'בת-ים',  emoji: '🧜',  bgInner: '#082030', bgOuter: '#040c14' },
];

// ─── HELPERS ──────────────────────────────────────────────────────────────────

export function getCharDef(type: AvatarType, character: string): CharDef | undefined {
  if (type === 'human') {
    return HUMAN_REGULAR.find(c => c.id === character)
        || HUMAN_FANTASY.find(c => c.id === character);
  }
  if (type === 'animal') return ANIMAL_CHARACTERS.find(c => c.id === character);
  if (type === 'mythological') return MYTHOLOGICAL_CHARACTERS.find(c => c.id === character);
}

function resolveEmoji(charDef: CharDef, gender: Gender, skinTone: SkinTone): string {
  if (charDef.genderedEmoji) {
    const base = charDef.genderedEmoji[gender];
    if (skinTone && charDef.id === 'person') return base + skinTone;
    return base;
  }
  return charDef.emoji ?? '❓';
}

// ─── COLORS ───────────────────────────────────────────────────────────────────

export const ACCENT_COLORS = [
  '#4a90d9', '#7755ff', '#ff4466', '#ff8822', '#00cc88',
  '#ff44aa', '#44ccff', '#ffcc00', '#88ff44', '#cc44ff',
  '#ff6644', '#00bbcc',
];

export const SKIN_TONES: SkinTone[] = ['', '🏻', '🏼', '🏽', '🏾', '🏿'];
const SKIN_BG: Record<SkinTone, string> = {
  '': '#f5d08a', '🏻': '#ffe0c0', '🏼': '#e8c090', '🏽': '#c88860', '🏾': '#9a5c38', '🏿': '#5c3018',
};

// ─── AVATAR DISPLAY ───────────────────────────────────────────────────────────

interface AvatarDisplayProps {
  config: AvatarConfig;
  size?: number;
  showOnline?: boolean;
  isOnline?: boolean;
  avatarUrl?: string; // Real profile picture URL from social provider
  mode?: 'lobby' | 'game'; // Display mode: lobby shows real image, game shows anonymous
}

export function AvatarDisplay({ config, size = 48, showOnline, isOnline, avatarUrl, mode = 'lobby' }: AvatarDisplayProps) {
  const charDef = getCharDef(config.type, config.character);
  const accent = config.primaryColor || '#4a90d9';
  const dotSz = Math.max(7, size * 0.22);

  // Determine human sub-type (regular vs fantasy) for better control over avatar style
  const humanSubtype: 'regular' | 'fantasy' =
    HUMAN_FANTASY.some(c => c.id === config.character) ? 'fantasy' : 'regular';

  // In game mode, always show anonymous avatar (even if avatarUrl exists)
  // In lobby mode, show real image if available, otherwise use advanced avatar
  const shouldShowRealImage = mode === 'lobby' && avatarUrl;
  // Use AdvancedAvatar only for regular human characters in lobby with no real image.
  // Animals, mythological and fantasy humans stay with the emoji-based avatars so that
  // "knight", "dragon" וכו' ייראו באמת כאביר/דרקון ולא כאדם רנדומלי.
  const shouldUseAdvancedAvatar =
    mode === 'lobby' &&
    !avatarUrl &&
    config.type === 'human' &&
    humanSubtype === 'regular';

  if (shouldShowRealImage) {
    return (
      <div className="relative inline-block flex-shrink-0" style={{ width: size, height: size }}>
        {/* Real profile picture */}
        <img
          src={avatarUrl}
          alt="Profile"
          style={{
            width: size,
            height: size,
            borderRadius: '50%',
            objectFit: 'cover',
            border: `2px solid ${accent}40`,
            boxShadow: size >= 32
              ? `0 0 ${size * 0.22}px ${accent}30, 0 ${size * 0.04}px ${size * 0.14}px rgba(0,0,0,0.7)`
              : undefined,
          }}
          onError={(e) => {
            // Fallback to advanced avatar if image fails to load
            (e.target as HTMLImageElement).style.display = 'none';
          }}
        />
        {/* Online dot */}
        {showOnline && (
          <span
            className={`absolute bottom-0 right-0 block rounded-full border-2 border-dark-900 ${isOnline ? 'bg-accent-emerald' : 'bg-gray-600'}`}
            style={{ width: dotSz, height: dotSz }}
          />
        )}
      </div>
    );
  }

  // Use advanced avatar in lobby mode if no real image - realistic AI-generated avatars
  if (shouldUseAdvancedAvatar) {
    return (
      <div className="relative inline-block flex-shrink-0" style={{ width: size, height: size }}>
        <AdvancedAvatar config={config} size={size} />
        {/* Online dot */}
        {showOnline && (
          <span
            className={`absolute bottom-0 right-0 block rounded-full border-2 border-white ${isOnline ? 'bg-accent-emerald' : 'bg-gray-600'}`}
            style={{ width: dotSz, height: dotSz }}
          />
        )}
      </div>
    );
  }

  if (!charDef) {
    return (
      <div className="relative inline-block flex-shrink-0" style={{ width: size, height: size }}>
        <div style={{
          width: size, height: size, borderRadius: '50%',
          background: 'radial-gradient(circle at 38% 30%, #1e2035, #0d0f1a)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: size * 0.42,
        }}>❓</div>
      </div>
    );
  }

  const emoji = resolveEmoji(charDef, config.gender, config.skinTone);

  return (
    <div className="relative inline-block flex-shrink-0" style={{ width: size, height: size }}>
      {/* Ambient glow halo */}
      {size >= 36 && (
        <div style={{
          position: 'absolute',
          inset: -(size * 0.18),
          borderRadius: '50%',
          background: `radial-gradient(circle at center, ${accent}1c 0%, transparent 62%)`,
          pointerEvents: 'none',
        }} />
      )}

      {/* Main circle */}
      <div style={{
        position: 'relative',
        width: size, height: size,
        borderRadius: '50%',
        background: `radial-gradient(circle at 36% 28%, ${charDef.bgInner}, ${charDef.bgOuter})`,
        boxShadow: size >= 32
          ? `0 0 ${size * 0.22}px ${accent}30, 0 ${size * 0.04}px ${size * 0.14}px rgba(0,0,0,0.7), inset 0 1px 0 rgba(255,255,255,0.08), inset 0 -1px 0 rgba(0,0,0,0.25)`
          : undefined,
        overflow: 'visible',
      }}>
        {/* Decorative ring */}
        {size >= 32 && (
          <svg
            style={{ position: 'absolute', inset: 0, overflow: 'visible', pointerEvents: 'none' }}
            width={size} height={size} viewBox="0 0 100 100"
          >
            <circle cx="50" cy="50" r="47.5" fill="none"
              stroke={accent} strokeWidth="1.4" opacity="0.22"
              strokeDasharray="5 3.5" strokeLinecap="round"
            />
            {[0, 90, 180, 270].map(a => {
              const rad = (a - 90) * Math.PI / 180;
              return (
                <circle key={a}
                  cx={50 + 47.5 * Math.cos(rad)}
                  cy={50 + 47.5 * Math.sin(rad)}
                  r="2.8" fill={accent} opacity="0.5"
                />
              );
            })}
            <path d="M 24 18 Q 50 8 76 18"
              stroke="rgba(255,255,255,0.1)" strokeWidth="1.5"
              fill="none" strokeLinecap="round"
            />
          </svg>
        )}

        {/* Emoji */}
        <div style={{
          position: 'absolute', inset: 0,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: `${size * 0.54}px`,
          lineHeight: 1,
          userSelect: 'none',
          filter: size >= 36
            ? `drop-shadow(0 ${size * 0.025}px ${size * 0.055}px rgba(0,0,0,0.75))`
            : undefined,
        }}>
          {emoji}
        </div>
      </div>

      {/* Online dot */}
      {showOnline && (
        <span
          className={`absolute bottom-0 right-0 block rounded-full border-2 border-dark-900 ${isOnline ? 'bg-accent-emerald' : 'bg-gray-600'}`}
          style={{ width: dotSz, height: dotSz }}
        />
      )}
    </div>
  );
}

// ─── SECRET AGENT DISPLAY (in-game anonymous mode) ────────────────────────────

interface SecretAgentDisplayProps {
  playerName: string;
  size?: number;
  showOnline?: boolean;
  isOnline?: boolean;
}

export function SecretAgentDisplay({ playerName, size = 48, showOnline, isOnline }: SecretAgentDisplayProps) {
  const initial = (playerName[0] || '?').toUpperCase();
  const dotSz = Math.max(7, size * 0.22);
  const badgeSz = Math.round(size * 0.38);
  const badgeFontSz = Math.round(size * 0.17);

  return (
    <div className="relative inline-block flex-shrink-0" style={{ width: size, height: size }}>
      <div style={{
        width: size, height: size,
        borderRadius: '50%',
        background: 'radial-gradient(circle at 36% 28%, #1c2030, #090c14)',
        boxShadow: `0 0 ${size * 0.2}px rgba(60,100,200,0.22), 0 ${size * 0.04}px ${size * 0.12}px rgba(0,0,0,0.8), inset 0 1px 0 rgba(255,255,255,0.06)`,
        position: 'relative',
        overflow: 'visible',
      }}>
        <svg width={size} height={size} viewBox="0 0 100 100"
          style={{ position: 'absolute', inset: 0 }}
        >
          {/* Body / coat */}
          <path d="M 16 82 Q 16 56 26 50 L 50 44 L 74 50 Q 84 56 84 82 Z"
            fill="#16202e" opacity="0.97" />
          {/* Collar lapels */}
          <path d="M 26 50 L 37 64 L 50 58 L 63 64 L 74 50"
            fill="none" stroke="#2a3c52" strokeWidth="2.5" />
          {/* Tie */}
          <path d="M 44 60 L 48 74 L 50 72 L 52 74 L 56 60 L 50 64 Z"
            fill="#101c28" opacity="0.8" />
          {/* Shoulder pads */}
          <ellipse cx="22" cy="53" rx="9" ry="5" fill="#1c2a3c"
            transform="rotate(-18,22,53)" />
          <ellipse cx="78" cy="53" rx="9" ry="5" fill="#1c2a3c"
            transform="rotate(18,78,53)" />
          {/* Head */}
          <ellipse cx="50" cy="30" rx="14" ry="13" fill="#1c2a3c" />
          {/* Hat brim */}
          <ellipse cx="50" cy="21" rx="21" ry="5" fill="#121c28" />
          {/* Hat crown */}
          <rect x="32" y="8" width="36" height="14" rx="5" fill="#121c28" />
          {/* Hat band */}
          <rect x="32" y="18" width="36" height="3.5" rx="1.5" fill="#0a141e" />
          {/* Face shadow */}
          <ellipse cx="50" cy="32" rx="10" ry="9" fill="#101822" />
          {/* Glowing eyes */}
          <ellipse cx="44" cy="31" rx="3.2" ry="2.6" fill="#1a3870" opacity="0.9" />
          <ellipse cx="56" cy="31" rx="3.2" ry="2.6" fill="#1a3870" opacity="0.9" />
          <circle cx="44" cy="31" r="1.8" fill="#4a8aff" opacity="0.85" />
          <circle cx="56" cy="31" r="1.8" fill="#4a8aff" opacity="0.85" />
          <circle cx="43.2" cy="30.2" r="0.7" fill="white" opacity="0.7" />
          <circle cx="55.2" cy="30.2" r="0.7" fill="white" opacity="0.7" />
          {/* Deco ring */}
          <circle cx="50" cy="50" r="47"
            fill="none" stroke="#2a3e5a" strokeWidth="1"
            strokeDasharray="4 4" opacity="0.35" />
          {[0, 90, 180, 270].map(a => {
            const rad = (a - 90) * Math.PI / 180;
            return <circle key={a}
              cx={50 + 47 * Math.cos(rad)} cy={50 + 47 * Math.sin(rad)}
              r="1.8" fill="#4a8aff" opacity="0.3" />;
          })}
        </svg>
      </div>

      {/* Initial letter badge */}
      <div style={{
        position: 'absolute',
        bottom: -(badgeSz * 0.15),
        right: -(badgeSz * 0.15),
        width: badgeSz, height: badgeSz,
        borderRadius: '50%',
        background: 'linear-gradient(135deg, #1e3a8a, #0f1f4f)',
        border: `${Math.max(1.5, size * 0.03)}px solid rgba(80,120,255,0.45)`,
        boxShadow: '0 2px 8px rgba(0,0,0,0.6)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: badgeFontSz,
        fontWeight: 800,
        color: '#90b0ff',
        fontFamily: 'monospace',
        zIndex: 2,
        userSelect: 'none',
      }}>
        {initial}
      </div>

      {showOnline && (
        <span
          className={`absolute top-0 left-0 block rounded-full border-2 border-dark-900 ${isOnline ? 'bg-accent-emerald' : 'bg-gray-600'}`}
          style={{ width: dotSz, height: dotSz }}
        />
      )}
    </div>
  );
}

// ─── AVATAR GALLERY (NEW, SIMPLE) ─────────────────────────────────────────────

// נשתמש ברשימת קבצים קבועה מתוך תיקיית /assets/avatars
// כרגע יש לך:
// - קבצי PNG בשם avatar-001-Professional Business.png ... avatar-200-Professional Business.png
// - וגם כמה קבצי WEBP avatar-01.webp ... avatar-39.webp
// נייצר רשימה שמשלבת את שניהם. אם קובץ חסר, התמונה פשוט לא תוצג (onError).

const PNG_AVATARS = Array.from({ length: 200 }, (_, i) => {
  const idx = String(i + 1).padStart(3, '0');
  return `/assets/avatars/avatar-${idx}-Professional Business.png`;
});

const WEBP_AVATARS = Array.from({ length: 39 }, (_, i) => {
  const idx = String(i + 1).padStart(2, '0');
  return `/assets/avatars/avatar-${idx}.webp`;
});

export const AVAILABLE_AVATARS: string[] = [...PNG_AVATARS, ...WEBP_AVATARS];

interface AvatarGalleryProps {
  selectedUrl?: string;
  onChange: (url: string) => void;
  lang?: 'en' | 'he';
}

export function AvatarGallery({ selectedUrl, onChange, lang = 'he' }: AvatarGalleryProps) {
  const isHe = lang === 'he';
  const labelCls = `text-xs text-gray-400 uppercase tracking-wider mb-2 block${isHe ? ' text-right' : ''}`;

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center gap-3">
        <div>
          <label className={labelCls}>{isHe ? 'בחר אווטאר' : 'Choose avatar'}</label>
          <p className="text-xs text-gray-500">
            {isHe
              ? 'בחר דמות מתוך הגלריה או השתמש בבחירה אקראית'
              : 'Pick an avatar from the gallery or use random'}
          </p>
        </div>
      </div>

      <div className="h-72 md:h-[60vh] overflow-y-auto rounded-2xl border border-gray-700/60 bg-dark-800/80 p-3">
        <div className="grid grid-cols-4 sm:grid-cols-5 md:grid-cols-7 lg:grid-cols-8 gap-3">
          {AVAILABLE_AVATARS.map((url) => (
            <button
              key={url}
              type="button"
              onClick={() => onChange(url)}
              className={`relative rounded-2xl overflow-hidden border transition-all ${
                selectedUrl === url
                  ? 'border-primary-400 ring-2 ring-primary-500/60'
                  : 'border-transparent hover:border-gray-500'
              }`}
            >
              <img
                src={url}
                alt="Avatar option"
                className="w-full h-full object-cover bg-black"
                loading="lazy"
                onError={(e) => {
                  // אם תמונה חסרה, לא מציגים אותה
                  (e.target as HTMLImageElement).style.display = 'none';
                }}
              />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── AVATAR BUILDER (ישן – כרגע משמש רק למי שקורא לו ישירות) ────────────────

interface AvatarBuilderProps {
  config: AvatarConfig;
  onChange: (config: AvatarConfig) => void;
  lang?: 'en' | 'he';
}

export function AvatarBuilder({ config, onChange, lang = 'en' }: AvatarBuilderProps) {
  const he = lang === 'he';
  const update = (p: Partial<AvatarConfig>) => onChange({ ...config, ...p });

  // Avatar builder חדש: תמיד דמות אנושית אחת, ללא חיות ומיתולוגי
  const humanSubtype: 'regular' | 'fantasy' = 'regular';

  // נגדיר שלושה בסיסים פנימיים בלבד: גבר, אישה, ניטרלי (קרח)
  const BASE_CHARACTERS: { id: string; labelEn: string; labelHe: string; gender: Gender }[] = [
    { id: 'base_male', labelEn: 'Male', labelHe: 'גבר', gender: 'male' },
    { id: 'base_female', labelEn: 'Female', labelHe: 'אישה', gender: 'female' },
    { id: 'base_neutral', labelEn: 'Neutral', labelHe: 'אחר', gender: 'other' },
  ];

  // אם character קיים ישן (אביר, דרקון וכו') – נמפה אותו לבסיס בהתאם למגדר
  const currentBase =
    BASE_CHARACTERS.find(b => b.id === config.character) ||
    (config.gender === 'female'
      ? BASE_CHARACTERS[1]
      : config.gender === 'other'
      ? BASE_CHARACTERS[2]
      : BASE_CHARACTERS[0]);

  const charDef = getCharDef(config.type, config.character);
  const labelCls = `text-xs text-gray-400 uppercase tracking-wider mb-2 block${he ? ' text-right' : ''}`;

  const GENDER_LABELS = {
    male:   he ? '♂ זכר'  : '♂ Male',
    female: he ? '♀ נקבה' : '♀ Female',
    other:  he ? '⚧ אחר'  : '⚧ Other',
  };

  return (
    <div className="space-y-5">
      {/* Preview */}
      <div className="flex flex-col items-center gap-4">
        <div className="relative">
          <div className="absolute -inset-6 rounded-full bg-gradient-to-br from-primary-500/10 via-accent-purple/10 to-transparent blur-2xl" />
          <AvatarDisplay config={config} size={128} />
        </div>
        <div className="text-sm text-gray-400 font-medium">
          {he ? currentBase.labelHe : currentBase.labelEn}
        </div>
      </div>

      {/* Gender */}
      {(
        <div>
          <label className={labelCls}>{he ? 'מגדר' : 'Gender'}</label>
          <div className="grid grid-cols-3 gap-2">
            {(['male', 'female', 'other'] as Gender[]).map(g => (
              <button key={g}
                onClick={() => {
                  // עדכון מגדר + בסיס דמות תואם
                  const baseForGender =
                    g === 'female' ? 'base_female' : g === 'other' ? 'base_neutral' : 'base_male';
                  update({ gender: g, type: 'human', character: baseForGender });
                }}
                className={`py-2 rounded-xl border-2 text-xs font-semibold transition-all ${
                  config.gender === g
                    ? 'border-accent-emerald/70 bg-accent-emerald/10 text-emerald-300'
                    : 'border-dark-500 text-gray-400 hover:border-dark-400'
                }`}
              >
                {GENDER_LABELS[g]}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Skin tone */}
      {(
        <div>
          <label className={labelCls}>{he ? 'גוון עור' : 'Skin Tone'}</label>
          <div className="flex flex-wrap gap-2">
            {SKIN_TONES.map(tone => (
              <button key={tone || 'def'}
                onClick={() => update({ skinTone: tone })}
                className={`w-8 h-8 rounded-full border-2 transition-all hover:scale-110 flex items-center justify-center text-sm ${
                  config.skinTone === tone ? 'border-white scale-110' : 'border-transparent hover:border-gray-500'
                }`}
                style={{ backgroundColor: SKIN_BG[tone] }}
              >
                {tone}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Accent / glow color */}
      <div>
        <label className={labelCls}>{he ? 'צבע הילה' : 'Glow Color'}</label>
        <div className="flex flex-wrap gap-2">
          {ACCENT_COLORS.map(c => (
            <button key={c}
              onClick={() => update({ primaryColor: c })}
              className={`w-7 h-7 rounded-full border-2 transition-all hover:scale-110 ${
                config.primaryColor === c ? 'border-white scale-110' : 'border-transparent'
              }`}
              style={{
                backgroundColor: c,
                boxShadow: config.primaryColor === c ? `0 0 8px ${c}` : undefined,
              }}
            />
          ))}
        </div>
      </div>

      {/* Advanced AI Avatar Options - Only for human regular characters */}
      {config.type === 'human' && humanSubtype === 'regular' && (
        <>
          {/* Hair Style */}
          <div>
            <label className={labelCls}>{he ? '💇 סגנון שיער' : '💇 Hair Style'}</label>
            <div className="grid grid-cols-4 gap-2">
              {['short', 'medium', 'long', 'curly', 'wavy', 'straight', 'bun', 'ponytail', 'braids', 'bob', 'pixie', 'afro'].map(style => (
                <button
                  key={style}
                  onClick={() => update({ hairStyle: style })}
                  className={`py-2 px-1 rounded-lg border-2 text-xs font-semibold transition-all capitalize ${
                    config.hairStyle === style
                      ? 'border-primary-500 bg-primary-900/30 text-primary-300'
                      : 'border-dark-500 text-gray-400 hover:border-dark-400 hover:bg-dark-700'
                  }`}
                >
                  {style}
                </button>
              ))}
            </div>
          </div>

          {/* Hair Color */}
          <div>
            <label className={labelCls}>{he ? '🎨 צבע שיער' : '🎨 Hair Color'}</label>
            <div className="flex flex-wrap gap-2">
              {['#000000', '#3d2817', '#6f4423', '#8b4513', '#a0522d', '#cd853f', '#daa520', '#ffd700', '#ff6347', '#ff1493', '#8b008b', '#4b0082', '#0000ff', '#00ced1', '#00ff00'].map(color => (
                <button
                  key={color}
                  onClick={() => update({ hairColor: color.replace('#', '') })}
                  className={`w-8 h-8 rounded-full border-2 transition-all hover:scale-110 ${
                    config.hairColor === color.replace('#', '') ? 'border-white scale-110 ring-2 ring-primary-400' : 'border-transparent'
                  }`}
                  style={{ backgroundColor: color }}
                />
              ))}
            </div>
          </div>

          {/* Eye Color */}
          <div>
            <label className={labelCls}>{he ? '👁️ צבע עיניים' : '👁️ Eye Color'}</label>
            <div className="flex flex-wrap gap-2">
              {['#000000', '#4a4a4a', '#654321', '#8b4513', '#228b22', '#006400', '#4682b4', '#1e90ff', '#00bfff', '#87ceeb', '#9370db', '#8a2be2', '#ff1493', '#ff6347', '#ffa500'].map(color => (
                <button
                  key={color}
                  onClick={() => update({ eyeColor: color.replace('#', '') })}
                  className={`w-8 h-8 rounded-full border-2 transition-all hover:scale-110 ${
                    config.eyeColor === color.replace('#', '') ? 'border-white scale-110 ring-2 ring-primary-400' : 'border-transparent'
                  }`}
                  style={{ backgroundColor: color }}
                />
              ))}
            </div>
          </div>

          {/* Body/Skin Color (for AI avatar) */}
          <div>
            <label className={labelCls}>{he ? '🤲 צבע גוף' : '🤲 Body Color'}</label>
            <div className="flex flex-wrap gap-2">
              {['#ffdbac', '#f1c27d', '#e0ac69', '#c68642', '#8d5524', '#654321', '#4a3728', '#3d2817', '#2c1810', '#1a0f08'].map(color => (
                <button
                  key={color}
                  onClick={() => update({ bodyColor: color })}
                  className={`w-8 h-8 rounded-full border-2 transition-all hover:scale-110 ${
                    config.bodyColor === color ? 'border-white scale-110 ring-2 ring-primary-400' : 'border-transparent'
                  }`}
                  style={{ backgroundColor: color }}
                />
              ))}
            </div>
          </div>

          {/* AI Generated Notice */}
          <div className="bg-primary-500/10 border border-primary-500/30 rounded-xl p-3 text-center">
            <p className="text-xs text-primary-300">
              {he ? '✨ דמות ריאליסטית שנוצרה על ידי AI' : '✨ Realistic AI-generated avatar'}
            </p>
          </div>
        </>
      )}
    </div>
  );
}
