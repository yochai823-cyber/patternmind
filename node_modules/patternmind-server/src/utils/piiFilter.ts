const PHONE_PATTERNS = [
  /(\+?\d[\d\s\-().]{7,}\d)/g,
  /\b05\d[\d\s\-]{7,}\d\b/g,
  /\b0\d[\d\s\-]{8,}\d\b/g,
];

const EMAIL_PATTERN = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;

const SOCIAL_PATTERNS = [
  /(?:instagram|insta|ig)[:\s@]?\s*[@]?[\w.]+/gi,
  /(?:telegram|tg)[:\s@]?\s*[@]?[\w.]+/gi,
  /(?:whatsapp|wa)[:\s@]?\s*\+?[\d\s\-]{7,}/gi,
  /(?:snapchat)[:\s@]?\s*[@]?[\w.]+/gi,
  /(?:twitter|x\.com)[:\s@]?\s*[@]?[\w.]+/gi,
  /(?:facebook|fb)[:\s@]?\s*[@]?[\w./]+/gi,
  /(?:tiktok)[:\s@]?\s*[@]?[\w.]+/gi,
];

const URL_PATTERN = /(?:https?:\/\/|www\.)\S+/gi;

export function filterPII(text: string): { filtered: string; violations: string[] } {
  let filtered = text;
  const violations: string[] = [];

  for (const pattern of PHONE_PATTERNS) {
    if (pattern.test(filtered)) {
      violations.push('phone_number');
      filtered = filtered.replace(pattern, '[***]');
    }
  }

  if (EMAIL_PATTERN.test(filtered)) {
    violations.push('email');
    filtered = filtered.replace(EMAIL_PATTERN, '[***]');
  }

  for (const pattern of SOCIAL_PATTERNS) {
    if (pattern.test(filtered)) {
      violations.push('social_media');
      filtered = filtered.replace(pattern, '[***]');
    }
  }

  if (URL_PATTERN.test(filtered)) {
    violations.push('url');
    filtered = filtered.replace(URL_PATTERN, '[link removed]');
  }

  return { filtered, violations };
}

export function containsPII(text: string): boolean {
  const { violations } = filterPII(text);
  return violations.length > 0;
}
