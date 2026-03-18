import React, { useMemo } from 'react';
import { createAvatar } from '@dicebear/core';
import { personas } from '@dicebear/collection';
import { AvatarConfig } from './Avatar';

export type AdvancedAvatarStyle = 'personas';

interface AdvancedAvatarProps {
  config: AvatarConfig;
  style?: AdvancedAvatarStyle;
  size?: number;
  className?: string;
}

// Map skinTone emoji modifier to hex skin color for personas background
const SKIN_TONE_TO_HEX: Record<AvatarConfig['skinTone'], string> = {
  '': 'ffdbac',
  '🏻': 'ffe0c0',
  '🏼': 'f1c27d',
  '🏽': 'e0ac69',
  '🏾': 'c68642',
  '🏿': '8d5524',
};

// Helper to build a stable seed so small color changes לא מחליפות בן־אדם
function buildSeed(config: AvatarConfig): string {
  return `${config.type}-${config.character}-${config.gender}-${config.skinTone || ''}`;
}

export function AdvancedAvatar({ config, style = 'personas', size = 48, className = '' }: AdvancedAvatarProps) {
  const avatarUrl = useMemo(() => {
    // Stable seed: מבוסס רק על סוג, דמות, מגדר וגוון עור – שינוי צבעים לא מחליף "אדם"
    const seed = buildSeed(config);

    // Skin color: אם המשתמש בחר צבע גוף מפורש – נשתמש בו, אחרת נגזור מגוון העור
    const skinColor =
      (config.bodyColor && config.bodyColor.replace('#', '')) ||
      SKIN_TONE_TO_HEX[config.skinTone] ||
      SKIN_TONE_TO_HEX[''];
    
    const avatar = createAvatar(personas, {
      seed,
      size,
      radius: 50,
      // Background = צבע העור כדי לשמור על תחושת גוון אחיד
      backgroundColor: [skinColor],
    });
    
    return avatar.toDataUri();
  }, [config, style, size]);

  return (
    <img
      src={avatarUrl}
      alt="Avatar"
      className={`rounded-full ${className}`}
      style={{
        width: size,
        height: size,
        objectFit: 'cover',
        border: `2px solid rgba(255, 255, 255, 0.3)`,
        boxShadow: `0 4px 16px rgba(0, 0, 0, 0.4), 0 0 0 1px rgba(255, 255, 255, 0.1) inset`,
      }}
    />
  );
}
