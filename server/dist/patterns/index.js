"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getPatterns = getPatterns;
exports.getRandomPatterns = getRandomPatterns;
exports.getPatternById = getPatternById;
exports.validateCustomPattern = validateCustomPattern;
const en_1 = require("./en");
const he_1 = require("./he");
function getPatterns(language) {
    return language === 'he' ? he_1.hebrewPatterns : en_1.englishPatterns;
}
function getRandomPatterns(language, count = 10) {
    const pool = getPatterns(language);
    const shuffled = [...pool].sort(() => Math.random() - 0.5);
    return shuffled.slice(0, count);
}
function getPatternById(id) {
    return [...en_1.englishPatterns, ...he_1.hebrewPatterns].find(p => p.id === id);
}
function validateCustomPattern(text, language) {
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
