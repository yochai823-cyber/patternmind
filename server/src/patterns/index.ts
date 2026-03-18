import { Pattern, Language } from '../types';
import { englishPatterns } from './en';
import { hebrewPatterns } from './he';

export function getPatterns(language: Language): Pattern[] {
  return language === 'he' ? hebrewPatterns : englishPatterns;
}

export function getRandomPatterns(language: Language, count: number = 10): Pattern[] {
  const pool = getPatterns(language);
  const shuffled = [...pool].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count);
}

export function getPatternById(id: string): Pattern | undefined {
  return [...englishPatterns, ...hebrewPatterns].find(p => p.id === id);
}

export function validateCustomPattern(text: string, language: Language): { valid: boolean; reason?: string } {
  if (!text || text.trim().length < 5) {
    return { valid: false, reason: language === 'he' ? 'התבנית קצרה מדי' : 'Pattern is too short' };
  }
  if (text.trim().length > 200) {
    return { valid: false, reason: language === 'he' ? 'התבנית ארוכה מדי' : 'Pattern is too long' };
  }
  // Basic PII check
  if (/\d{10,}/.test(text) || /[@]\w+[.]\w+/.test(text)) {
    return { valid: false, reason: language === 'he' ? 'התבנית מכילה פרטים אישיים' : 'Pattern contains personal information' };
  }
  return { valid: true };
}
