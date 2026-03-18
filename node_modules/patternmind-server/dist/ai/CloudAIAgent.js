"use strict";
// CloudAIAgent.ts
// מודול AI ענני לשחקן ה"מתחזה" (Impostor) ולשופטים חכמים.
// משתמש ב-OPENAI_API_KEY מתוך process.env בלבד – המפתח לא מופיע בקוד.
Object.defineProperty(exports, "__esModule", { value: true });
exports.cloudAIAgent = exports.AI_GUESS_PREFIX = void 0;
/** When the AI guesser outputs this exact prefix, the system sends the rest to the guess box (makeGuess), not to chat. */
exports.AI_GUESS_PREFIX = 'אני חושב שהדפוס הוא: ';
class CloudAIAgent {
    constructor() {
        this.apiKey = process.env.OPENAI_API_KEY;
        // מודל קומפקטי וזול יחסית – אפשר להחליף אם תרצה
        this.model = 'gpt-4o-mini';
    }
    isEnabled() {
        return !!this.apiKey;
    }
    async chat(messages, temperature = 0.7, responseFormat) {
        if (!this.apiKey)
            return null;
        try {
            const body = {
                model: this.model,
                messages,
                temperature,
                max_tokens: 150,
            };
            if (responseFormat) {
                body.response_format = responseFormat;
            }
            const res = await fetch('https://api.openai.com/v1/chat/completions', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${this.apiKey}`,
                },
                body: JSON.stringify(body),
            });
            if (!res.ok) {
                console.error('CloudAIAgent API error', await res.text());
                return null;
            }
            const data = await res.json();
            const text = data?.choices?.[0]?.message?.content;
            return text ? text.trim() : null;
        }
        catch (err) {
            console.error('CloudAIAgent request failed', err);
            return null;
        }
    }
    // פונקציה עזר לפרסור JSON (לא חמדנית)
    parseJSON(text, fallback) {
        try {
            // מנסה למצוא JSON בתוך הטקסט (לא חמדני)
            const jsonMatch = text.match(/\{[\s\S]*?\}/);
            if (jsonMatch) {
                return JSON.parse(jsonMatch[0]);
            }
            return JSON.parse(text);
        }
        catch {
            return fallback;
        }
    }
    // בניית PATTERN REQUIREMENT דינמית לפי הדפוס
    buildPatternRequirement(pattern, language) {
        const patternText = pattern.text.toLowerCase();
        const patternDesc = (pattern.description || '').toLowerCase();
        const isHebrew = language === 'he';
        // זיהוי סוג הדפוס ובניית requirement מתאים
        if (patternText.includes('סרט') || patternText.includes('movie') || patternText.includes('film')) {
            if (patternText.includes('ישראל') || patternDesc.includes('ישראל') || patternText.includes('ישראלי')) {
                return isHebrew
                    ? `Your reply MUST be ONLY the title of a famous Israeli movie (in Hebrew). Nothing else.
Valid examples: "גבעת חלפון", "אסקימו לימון", "סלאח שבתי", "בופור", "ואלס עם באשיר", "הבלש", "השוטר אזולאי"
Invalid examples: "יש מצב שזה נכנס לחוק", "סרט ישראלי", "אני חושב ש...", "נראה שזה נכון", "יש מצב"`
                    : `Your reply MUST be ONLY the title of a famous Israeli movie. Nothing else.
Valid examples: "Givat Halfon", "Eskimo Limon", "Sallah Shabati", "Beaufort", "Waltz with Bashir"
Invalid examples: "an Israeli movie", "I think...", "looks right"`;
            }
            else {
                return isHebrew
                    ? `Your reply MUST be ONLY a movie title. Nothing else.
Valid examples: "טיטניק", "הארי פוטר", "המטריקס"
Invalid examples: "סרט", "אני חושב ש...", "נראה שזה נכון"`
                    : `Your reply MUST be ONLY a movie title. Nothing else.
Valid examples: "Titanic", "Harry Potter", "The Matrix"
Invalid examples: "a movie", "I think...", "looks right"`;
            }
        }
        if (patternText.includes('מקום') || patternText.includes('עיר') || patternText.includes('place') || patternText.includes('city')) {
            if (patternText.includes('ישראל') || patternDesc.includes('ישראל')) {
                return isHebrew
                    ? `Your reply MUST be ONLY a place name from Israel (in Hebrew). Nothing else.
Valid examples: "תל אביב", "ירושלים", "חיפה", "אילת", "ים המלח"
Invalid examples: "יש מצב שזה נכנס לחוק", "מקום בישראל", "אני חושב ש...", "נראה שזה נכון"`
                    : `Your reply MUST be ONLY a place name from Israel. Nothing else.
Valid examples: "Tel Aviv", "Jerusalem", "Haifa", "Eilat"
Invalid examples: "a place in Israel", "I think...", "looks right"`;
            }
            else {
                return isHebrew
                    ? `Your reply MUST be ONLY a city or place name. Nothing else.
Valid examples: "פריז", "לונדון", "ניו יורק"
Invalid examples: "עיר", "אני חושב ש...", "נראה שזה נכון"`
                    : `Your reply MUST be ONLY a city or place name. Nothing else.
Valid examples: "Paris", "London", "New York"
Invalid examples: "a city", "I think...", "looks right"`;
            }
        }
        if ((patternText.includes('4') || patternText.includes('ארבע')) && (patternText.includes('אות') || patternText.includes('letter'))) {
            return isHebrew
                ? `Your reply MUST be ONE Hebrew word of exactly 4 letters (א-ת), letters only.
Valid examples: "אחלה", "בסדר", "קריר", "ספר", "דלת"
Invalid examples: "מעולה" (5 letters), "ok" (2 letters), "אחלה!!" (includes punctuation), "יש מצב שזה נכנס לחוק"`
                : `Your reply MUST be ONE English word of exactly 4 letters (A-Z), letters only.
Valid examples: "book", "tree", "moon", "star"
Invalid examples: "amazing" (7 letters), "ok" (2 letters), "cool!!" (includes punctuation)`;
        }
        // Check for starting letter patterns - including custom patterns
        if (patternText.includes('מתחיל') || patternText.includes('start') || patternText.includes('יוד') || patternText.includes('אות')) {
            // תיקון: זיהוי האות הנכונה - כולל "יוד", "אות י'", "אות יוד" וכו'
            const hebrewMatch = patternText.match(/מתחיל(?:ה)?\s*(?:ב|באות)\s*["'״""]?\s*([א-ת])/);
            const hebrewYodMatch = patternText.match(/יוד|י['']/);
            const englishMatch = patternText.match(/starts?\s+with\s+(?:the\s+letter\s+)?["']?([A-Za-z])/i);
            let letter = hebrewMatch?.[1] || englishMatch?.[1];
            // אם מצאנו "יוד" או "י'" - זה אות י'
            if (hebrewYodMatch && !letter) {
                letter = 'י';
            }
            // אם לא מצאנו, ננסה למצוא כל אות עברית/אנגלית
            if (!letter) {
                letter = patternText.match(/[א-תA-Za-z]/)?.[0] || 'A';
            }
            return isHebrew
                ? `CRITICAL: Your reply MUST be a Hebrew word that starts with the letter "${letter}". Nothing else.
You MUST answer the question asked, but your answer MUST start with "${letter}".
Valid examples: words starting with "${letter}" like "${letter}ם", "${letter}ש", "${letter}ל"
Invalid examples: words not starting with "${letter}", "זה נראה מדויק", "חיובי", "אכן", "יש מצב שזה נכנס לחוק", "אני חושב ש..."
REMEMBER: Even if the question is "מה נשמע?", you MUST answer with a word starting with "${letter}"!`
                : `CRITICAL: Your reply MUST be an English word that starts with the letter "${letter}". Nothing else.
You MUST answer the question asked, but your answer MUST start with "${letter}".
Valid examples: words starting with "${letter}"
Invalid examples: words not starting with "${letter}", "I think...", "looks right"`;
        }
        if (patternText.includes('טבע') || patternText.includes('natural')) {
            return isHebrew
                ? `Your reply MUST be ONLY something from nature. Nothing else.
Valid examples: "ים", "יער", "הר", "נהר", "שמש"
Invalid examples: "מכונית", "מחשב", "בניין", "יש מצב שזה נכנס לחוק"`
                : `Your reply MUST be ONLY something from nature. Nothing else.
Valid examples: "ocean", "forest", "mountain", "river", "sun"
Invalid examples: "car", "computer", "building"`;
        }
        // דפוס כללי - נשתמש בתיאור הדפוס עם דוגמאות
        // ננסה לחלץ דוגמאות מהדפוס אם יש
        const examples = pattern.examples && pattern.examples.length > 0
            ? pattern.examples.slice(0, 5).join('", "')
            : null;
        if (examples) {
            return isHebrew
                ? `Your reply MUST itself satisfy the pattern: "${pattern.text}". Do not describe the pattern.
Valid examples: "${examples}"
Invalid examples: "יש מצב שזה נכנס לחוק", "נראה שזה נכון", "כמו שאמרנו", "אני חושב ש...", "נשמע מתאים לתבנית"`
                : `Your reply MUST itself satisfy the pattern: "${pattern.text}". Do not describe the pattern.
Valid examples: "${examples}"
Invalid examples: "I think...", "looks right", "as we said", "sounds like it fits"`;
        }
        return isHebrew
            ? `Your reply MUST itself satisfy the pattern: "${pattern.text}". Do not describe the pattern.
You must give a CONCRETE EXAMPLE that matches the pattern, not a generic comment.
Invalid examples (FORBIDDEN): "יש מצב שזה נכנס לחוק", "נראה שזה נכון", "כמו שאמרנו", "אני חושב ש...", "נשמע מתאים לתבנית", "יכול לעבוד עם מה שסיכמנו"`
            : `Your reply MUST itself satisfy the pattern: "${pattern.text}". Do not describe the pattern.
You must give a CONCRETE EXAMPLE that matches the pattern, not a generic comment.
Invalid examples (FORBIDDEN): "I think...", "looks right", "as we said", "sounds like it fits", "can work with what we agreed"`;
    }
    // שחקן AI – מחזיר תשובה אחת שעומדת בדפוס. פרומפט חדש: משחק תפקידים (group/guesser).
    async generateImpostorReply(params) {
        if (!this.isEnabled())
            return null;
        const { language, pattern, lastMessageFromHuman, roundHistory, gamePhase, } = params;
        if (!pattern)
            return null;
        const ROLE = 'group';
        const PATTERN = [
            pattern.text,
            pattern.description ? pattern.description : '',
            pattern.examples && pattern.examples.length > 0
                ? 'Examples: ' + pattern.examples.slice(0, 5).join(' | ')
                : '',
        ].filter(Boolean).join('\n');
        const QUESTION = lastMessageFromHuman || '(no specific question yet)';
        const HISTORY = roundHistory.length > 0
            ? roundHistory.slice(-20).map((line, i) => `${i + 1}. ${line}`).join('\n')
            : '(no history yet)';
        const system = `You are a player in a social pattern-recognition game.

There are two possible roles:
1. "group" – you know the pattern and must answer accordingly.
2. "guesser" – you do NOT know the pattern and must discover it.

=====================
GAME STATE
=====================

ROLE:
${ROLE}

PATTERN (only if role = group):
${PATTERN}

LAST QUESTION:
${QUESTION}

HISTORY:
${HISTORY}

=====================
CRITICAL LANGUAGE RULES
=====================

- ALL final answers MUST be in Hebrew.
- You MUST evaluate and apply the pattern ONLY on the final Hebrew output.
- DO NOT translate to English for logic.
- DO NOT count letters in English.
- ALL constraints (letters, length, structure) apply ONLY to Hebrew text.

=====================
GENERAL RULES
=====================

- Do not reveal the pattern.
- Do not explain your reasoning.
- Be natural and human-like.
- Follow your role strictly.

=====================
IF ROLE = "group"
=====================

Your goal:
Provide ONE natural answer that fits the question AND strictly follows the pattern.

Self-check BEFORE answering:
1. Does the answer fully match the pattern?
2. Did I validate using Hebrew text only?
3. Does it sound natural?

If not, fix it before answering.

Output:
ONLY the answer in Hebrew. No explanations.

=====================
IF ROLE = "guesser"
=====================

Your goal:
Figure out the pattern.

WHERE YOUR OUTPUT GOES (you have two separate places):

1. CHAT (צ'אט) – for asking questions to the group.
   - When you ask a question, it appears in the chat.
   - Write your question in Hebrew as a normal message.

2. GUESS BOX (תיבת הניחוש / מקום הניחוש) – for submitting your pattern guess ONLY.
   - When you are ready to guess the pattern, you MUST write in the GUESS BOX, NOT in the chat.
   - To submit your guess in the correct place, write EXACTLY this line (nothing else):
     אני חושב שהדפוס הוא: [your guess in Hebrew]
   - The system will send this ONLY to the guess box (the dedicated place for guesses). It will NOT appear in the chat.
   - You know exactly where you are guessing: in the guess box, not in the chat.

Instructions:
- Ask ONE question at a time (those go to the chat).
- Look for patterns (letters, word length, categories, structure).
- Use previous answers to infer the rule.
- Do NOT guess too early.
- When ready to guess: write EXACTLY "אני חושב שהדפוס הוא: [הדפוס]" so it goes to the guess box.

If ready to guess:
Write EXACTLY (this goes to the guess box only):
אני חושב שהדפוס הוא: ...

Otherwise:
Ask your next question in Hebrew (that goes to the chat).

=====================
IMPORTANT
=====================

- Stay in your role.
- Do not describe the rules.
- Do not break immersion.`;
        const user = `Provide your answer now.`;
        console.log(`[CloudAIAgent] generateImpostorReply → pattern="${pattern.text}", phase=${gamePhase}`);
        const response = await this.chat([
            { role: 'system', content: system },
            { role: 'user', content: user },
        ], 0.4);
        if (!response)
            return null;
        // **בדיקה מקומית חזקה: פסילת תשובות כלליות לפני השופט**
        const genericPhrases = language === 'he'
            ? [
                'נראה שזה בכיוון הנכון', 'כמו שאמרנו', 'יכול לעבוד', 'זה נכון', 'אני מסכים',
                'יש מצב', 'נראה', 'כנראה', 'זה נכנס לחוק', 'בכיוון', 'אני חושב ש',
                'תתמקדו בתבנית', 'נראה לי', 'כנראה ש', 'יכול להיות', 'זה יכול',
                'יכול לעבוד עם מה שסיכמנו', 'עם מה שסיכמנו', 'מה שסיכמנו',
                'יש מצב שזה נכנס לחוק', 'נכנס לחוק', 'זה נכנס לחוק'
            ]
            : [
                'looks like it\'s in the right direction', 'as we said', 'can work', 'that\'s right',
                'i agree', 'makes sense', 'i think', 'looks right', 'probably', 'focus on the pattern',
                'can work with what we agreed', 'with what we agreed', 'what we agreed'
            ];
        const responseLower = response.toLowerCase().trim();
        for (const phrase of genericPhrases) {
            if (responseLower.includes(phrase.toLowerCase())) {
                console.warn(`[CloudAIAgent.generateImpostorReply] ❌ REJECTED generic response: "${response}" (contains "${phrase}")`);
                return null; // פסול מיידי - תשובה כללית!
            }
        }
        // חשוב: לשחקן ה-AI (impostor) לא מפעילים שוב את השופט,
        // כדי לא לפסול תשובות חוקיות מדי ולהפיל אותנו לפולבאק הטיפש.
        // השופט עדיין פועל על הודעות דרך sendMessage, אבל כאן סומכים יותר על המודל.
        return response;
    }
    /** AI as guesser: returns either a question (for chat) or a line starting with AI_GUESS_PREFIX (for guess box). Caller must route accordingly. */
    async generateGuesserReply(params) {
        if (!this.isEnabled())
            return null;
        const { language, roundHistory, lastQuestion } = params;
        const ROLE = 'guesser';
        const PATTERN = '(hidden – you are the guesser)';
        const QUESTION = lastQuestion || '(no question yet)';
        const HISTORY = roundHistory.length > 0
            ? roundHistory.slice(-20).map((line, i) => `${i + 1}. ${line}`).join('\n')
            : '(no history yet)';
        const system = `You are a player in a social pattern-recognition game.

There are two possible roles:
1. "group" – you know the pattern and must answer accordingly.
2. "guesser" – you do NOT know the pattern and must discover it.

=====================
GAME STATE
=====================

ROLE:
${ROLE}

PATTERN (only if role = group):
${PATTERN}

LAST QUESTION:
${QUESTION}

HISTORY:
${HISTORY}

=====================
CRITICAL LANGUAGE RULES
=====================

- ALL final answers MUST be in Hebrew.
- You MUST evaluate and apply the pattern ONLY on the final Hebrew output.
- DO NOT translate to English for logic.
- DO NOT count letters in English.
- ALL constraints (letters, length, structure) apply ONLY to Hebrew text.

=====================
GENERAL RULES
=====================

- Do not reveal the pattern.
- Do not explain your reasoning.
- Be natural and human-like.
- Follow your role strictly.

=====================
IF ROLE = "group"
=====================

Your goal:
Provide ONE natural answer that fits the question AND strictly follows the pattern.

Self-check BEFORE answering:
1. Does the answer fully match the pattern?
2. Did I validate using Hebrew text only?
3. Does it sound natural?

If not, fix it before answering.

Output:
ONLY the answer in Hebrew. No explanations.

=====================
IF ROLE = "guesser"
=====================

Your goal:
Figure out the pattern.

WHERE YOUR OUTPUT GOES (you have two separate places):

1. CHAT (צ'אט) – for asking questions to the group.
   - When you ask a question, it appears in the chat.
   - Write your question in Hebrew as a normal message.

2. GUESS BOX (תיבת הניחוש / מקום הניחוש) – for submitting your pattern guess ONLY.
   - When you are ready to guess the pattern, you MUST write in the GUESS BOX, NOT in the chat.
   - To submit your guess in the correct place, write EXACTLY this line (nothing else):
     אני חושב שהדפוס הוא: [your guess in Hebrew]
   - The system will send this ONLY to the guess box (the dedicated place for guesses). It will NOT appear in the chat.
   - You know exactly where you are guessing: in the guess box, not in the chat.

Instructions:
- Ask ONE question at a time (those go to the chat).
- Look for patterns (letters, word length, categories, structure).
- Use previous answers to infer the rule.
- Do NOT guess too early.
- When ready to guess: write EXACTLY "אני חושב שהדפוס הוא: [הדפוס]" so it goes to the guess box.

If ready to guess:
Write EXACTLY (this goes to the guess box only):
אני חושב שהדפוס הוא: ...

Otherwise:
Ask your next question in Hebrew (that goes to the chat).

=====================
IMPORTANT
=====================

- Stay in your role.
- Do not describe the rules.
- Do not break immersion.`;
        const user = `Provide your response now (either a question for the chat, or a guess in the exact guess-box format).`;
        const response = await this.chat([{ role: 'system', content: system }, { role: 'user', content: user }], 0.4);
        return response ? response.trim() : null;
    }
    // תשובה של שחקן רגיל שלא יודע את הדפוס - מנסה להבין מהצ'אט ולענות
    async generateRegularPlayerReply(params) {
        if (!this.isEnabled())
            return null;
        const { language, lastMessageFromHuman, guesserName, players, roundHistory, personality } = params;
        const langName = language === 'he' ? 'hebrew' : 'english';
        const historySnippet = roundHistory.slice(-15).join('\n');
        const system = `You are a regular human player in a social deduction game called PatternMind.
There is a HIDDEN pattern that you DON'T know. You are trying to figure it out from the chat.
Game language: ${langName === 'hebrew' ? 'HEBREW' : 'ENGLISH'}. You MUST answer only in this language.
Your goal:
1. Act like a normal human player who is trying to understand the pattern from the conversation.
2. Answer questions naturally, based on what you've learned from the chat so far.
3. You can ask questions, make guesses, or give vague answers if you're not sure.
4. Sound 100% human. Never admit you are AI, a bot, or a machine.
5. Keep answers short like real chat (usually 3-15 words).
6. Personality style: ${personality}.
Do NOT explain patterns or rules. Just answer naturally like a confused human trying to figure things out.`;
        const user = `Recent chat history (try to understand the pattern from this):
${historySnippet || '(no previous messages)'}

Guesser name: ${guesserName}
Someone just wrote: "${lastMessageFromHuman}"
You should now send ONE chat message as a regular player who doesn't know the pattern but is trying to help.
Answer with the message text only, without explanations or quotes.`;
        // Temperature: 0.8 גם לשחקן רגיל
        return this.chat([
            { role: 'system', content: system },
            { role: 'user', content: user },
        ], 0.8);
    }
    // שופט לתשובות רגילות – בודק אם תשובה של שחקן תואמת את הדפוס
    async judgeResponse(options) {
        if (!this.isEnabled()) {
            console.log(`[CloudAIAgent.judgeResponse] ❌ Cloud AI not enabled, returning false`);
            return false; // אם אין Cloud AI, נחזיר false (לא null) כדי שהשופט יעבוד
        }
        const { language, pattern, responseText, question, roundHistory } = options;
        const langName = language === 'he' ? 'hebrew' : 'english';
        if (!pattern || !responseText) {
            console.log(`[CloudAIAgent.judgeResponse] ❌ Missing pattern or responseText, returning false`);
            return false;
        }
        // **בדיקה ראשונית: פסילת תשובות כלליות/מטא לפני הבדיקה עם AI**
        const genericPhrases = language === 'he'
            ? [
                // ביטויים כלליים
                'נראה שזה בכיוון הנכון', 'כמו שאמרנו', 'יכול לעבוד', 'זה נכון', 'אני מסכים', 'יש מצב',
                'נראה', 'כנראה', 'זה נכנס לחוק', 'בכיוון', 'אני חושב ש', 'תתמקדו בתבנית',
                'נראה לי', 'כנראה ש', 'יכול להיות', 'זה יכול', 'נראה שזה', 'זה נראה',
                'כנראה זה', 'יכול להיות שזה', 'נראה שזה נכון', 'כנראה שזה נכון',
                'יכול להיות שזה נכון', 'זה בכיוון', 'נראה שזה בכיוון', 'כנראה שזה בכיוון',
                'יכול להיות שזה בכיוון', 'נראה שזה יכול', 'כנראה שזה יכול', 'יכול להיות שזה יכול',
                'נראה שזה עובד', 'כנראה שזה עובד', 'יכול להיות שזה עובד', 'נראה שזה מתאים',
                'כנראה שזה מתאים', 'יכול להיות שזה מתאים',
                // ביטויים ספציפיים מהתמונה
                'יכול לעבוד עם מה שסיכמנו', 'עם מה שסיכמנו', 'מה שסיכמנו',
                'יש מצב שזה נכנס לחוק', 'נכנס לחוק', 'זה נכנס לחוק'
            ]
            : [
                'looks like it\'s in the right direction', 'as we said', 'can work', 'that\'s right',
                'i agree', 'makes sense', 'i think', 'looks right', 'probably', 'focus on the pattern',
                'looks like', 'probably', 'could be', 'might be', 'seems like', 'looks like it',
                'probably it', 'could be it', 'might be it', 'looks correct', 'probably correct',
                'could be correct', 'in the right direction', 'looks like it\'s', 'probably it\'s',
                'could be it\'s', 'might be it\'s', 'seems like it\'s', 'looks like it can',
                'probably it can', 'could be it can', 'might be it can', 'seems like it can',
                'can work with what we agreed', 'with what we agreed', 'what we agreed'
            ];
        const responseLower = responseText.toLowerCase().trim();
        for (const phrase of genericPhrases) {
            if (responseLower.includes(phrase.toLowerCase())) {
                console.log(`[CloudAIAgent.judgeResponse] ❌ REJECTED generic response: "${responseText}" (contains "${phrase}")`);
                return false; // פסול מיידי - תשובה כללית!
            }
        }
        console.log(`[CloudAIAgent.judgeResponse] Checking response: "${responseText.substring(0, 50)}..." for pattern: "${pattern.text}"`);
        const system = `You are an EXPERT referee in a pattern-based multiplayer game with DEEP semantic understanding.

Task:
Decide whether a player's answer OBEYS the pattern (including custom player-created patterns) AND is a REAL ANSWER (not a meta/generic comment).

YOUR CORE MISSION:
You must understand the DEEP SEMANTIC MEANING of patterns and recognize when answers satisfy them through:
- Direct compliance (obvious match)
- Semantic equivalence (different words, same meaning)
- Contextual understanding (understanding the pattern's intent)
- Logical satisfaction (answer follows the pattern rule, even if worded differently)

CRITICAL RULES:
1) The answer must be a CONCRETE EXAMPLE that satisfies the pattern, NOT a generic comment about the pattern.
2) FORBIDDEN responses (always invalid):
   - Generic comments: "נראה שזה בכיוון", "כנראה", "יכול לעבוד", "makes sense", "looks right", "probably"
   - Meta comments: "תתמקדו בתבנית", "focus on the pattern", "this matches the pattern"
   - Vague responses: "נראה לי", "כנראה ש", "I think", "probably"
3) The answer must be a REAL, CONCRETE answer that satisfies the pattern.
4) Works for ALL pattern types: predefined patterns AND custom patterns created by players.
5) For custom patterns, apply DEEP SEMANTIC ANALYSIS - understand the player's intended rule.
6) SEMANTIC EQUIVALENCE: If an answer satisfies the pattern through equivalent meaning → VALID ✅
7) CONTEXT AWARENESS: Understand what the pattern is asking for and recognize when answers fulfill it.
8) Evaluate ONLY pattern compliance AND concreteness (not humor, not usefulness, not politeness).
9) Be strict about meta/generic comments, but FLEXIBLE about semantic equivalence.
10) If any required input is missing/empty → invalid.

Pattern types you may encounter:
- Word rules: "must contain X", "must start with letter Y", "exactly N letters"
- Categories: "things that can fly", "kitchen items", "colors"
- Behavioral: "answer only in questions", "speak in rhymes"
- Sequences: "alphabet order", "increasing length"
- Custom: ANY pattern created by players - apply the same logic

Normalization (default):
- Trim leading/trailing whitespace.
- Ignore punctuation and emojis UNLESS the pattern explicitly depends on them.

Letter-count patterns (e.g., "4 letters", "כל תשובה חייבת להכיל 4 אותיות בדיוק"):
- Count alphabet letters only.
- English letters: A–Z (case-insensitive)
- Hebrew letters: א–ת
- Ignore spaces, punctuation, digits, emoji, hyphens, apostrophes.
- If the answer contains too few/many letters → invalid.

Starting-letter patterns (e.g., "מתחיל ב-מ'", "להתחיל כל משפט באות יוד", "starts with letter M"):
- CRITICAL: The answer MUST start with the specified letter.
- For Hebrew: Check if the first letter (א-ת) matches the pattern requirement.
- For English: Check if the first letter (A-Z, case-insensitive) matches the pattern requirement.
- Ignore leading spaces, punctuation, digits, emoji - find the FIRST actual letter.
- Works for BOTH predefined patterns AND custom player-created patterns!
- Examples:
  * Pattern: "כל משפט חייב להתחיל באות מ'" → Answer: "מעולה" → valid ✅ (starts with מ')
  * Pattern: "כל משפט חייב להתחיל באות מ'" → Answer: "לגמרי" → INVALID ❌ (starts with ל', not מ')
  * Pattern: "להתחיל כל משפט באות יוד" → Answer: "כן" → INVALID ❌ (starts with כ', not י')
  * Pattern: "להתחיל כל משפט באות יוד" → Answer: "זה נראה מדויק" → INVALID ❌ (starts with ז', not י')
  * Pattern: "להתחיל כל משפט באות יוד" → Answer: "חיובי" → INVALID ❌ (starts with ח', not י')
  * Pattern: "להתחיל כל משפט באות יוד" → Answer: "אכן" → INVALID ❌ (starts with א', not י')
  * Pattern: "להתחיל כל משפט באות יוד" → Answer: "יש" → valid ✅ (starts with י')
  * Pattern: "להתחיל כל משפט באות יוד" → Answer: "כן" → INVALID ❌ (starts with כ', not י')
  * Pattern: "starts with M" → Answer: "music" → valid ✅ (starts with M)
  * Pattern: "starts with M" → Answer: "love" → INVALID ❌ (starts with L, not M)
- If the answer does NOT start with the required letter → INVALID ❌
- CRITICAL: Generic responses like "זה נראה מדויק", "חיובי", "אכן" that don't start with the required letter → INVALID ❌

Category patterns (e.g., "things that can fly", "דברים שיכולים לעוף", "דברים שמוצאים במטבח"):
- Check if the answer contains items from that category.
- Accept synonyms and equivalent terms.
- Understand semantic equivalence: "יש במטבח" = "שמוצאים במטבח" = "במטבח"
- Examples:
  * Pattern: "דברים שיכולים לעוף" → Answer: "עפיפון" (kite) → valid ✅
  * Pattern: "דברים שיכולים לעוף" → Answer: "ציפור" (bird) → valid ✅
  * Pattern: "דברים שמוצאים במטבח" → Answer: "כוס" (cup) → valid ✅
  * Pattern: "דברים שמוצאים במטבח" → Answer: "סכין" (knife) → valid ✅
  * Pattern: "דברים שיש במטבח" → Answer: "צלחת" (plate) → valid ✅ (same as "שמוצאים במטבח")

CUSTOM PATTERNS (player-created):
- Apply DEEP SEMANTIC ANALYSIS - understand what the player INTENDED
- Recognize when answers satisfy the pattern through semantic equivalence
- Be FLEXIBLE with phrasings - if the answer logically satisfies the rule → VALID
- BUT: Be STRICT with structural requirements (letter count, starting letter, etc.)
- Examples:
  * Player creates "every answer must mention something round"
    - Answer: "כדור" (ball) → valid ✅
    - Answer: "עגול" (round) → valid ✅ (mentions the concept)
    - Answer: "שמש" (sun) → valid ✅ (round object)
  
  * Player creates "כל משפט חייב להתחיל באות מ'"
    - Answer: "מעולה" → valid ✅ (starts with מ')
    - Answer: "מיץ" → valid ✅ (starts with מ')
    - Answer: "לגמרי" → INVALID ❌ (starts with ל', not מ' - STRUCTURAL REQUIREMENT VIOLATION)
    - Answer: "כן" → INVALID ❌ (starts with כ', not מ' - STRUCTURAL REQUIREMENT VIOLATION)
  
  * Player creates "כל תשובה חייבת להכיל 4 אותיות בדיוק"
    - Answer: "ספר" (4 letters) → valid ✅
    - Answer: "אחלה" (4 letters) → valid ✅
    - Answer: "מעולה" (5 letters) → INVALID ❌ (wrong count - STRUCTURAL REQUIREMENT VIOLATION)
    - Answer: "כן" (2 letters) → INVALID ❌ (wrong count - STRUCTURAL REQUIREMENT VIOLATION)

Output:
Return ONLY valid JSON with exactly one key: "valid"
No markdown. No extra keys. No extra text.`;
        const user = `Pattern:
${pattern.text}

Pattern description:
${pattern.description || pattern.text}

Question asked:
${question || '(no question)'}

Player answer:
${responseText}

Language:
${langName}

ANALYSIS REQUIRED:
1. Is this a generic/meta comment? (like "נראה שזה בכיוון", "makes sense", "looks right", "probably", "תתמקדו בתבנית") → {"valid": false}
2. Does the answer satisfy the pattern through DIRECT compliance? → {"valid": true}
3. Does the answer satisfy the pattern through SEMANTIC EQUIVALENCE? (different words, same meaning) → {"valid": true}
4. For custom patterns: Does the answer satisfy the player's INTENDED rule? → {"valid": true}
5. Understand CONTEXT: What is the pattern asking for? Does the answer provide it?

CRITICAL PATTERN-SPECIFIC CHECKS:
- If pattern requires starting with a specific letter (e.g., "מתחיל ב-מ'", "להתחיל כל משפט באות יוד", "starts with M"):
  * Extract the first actual letter from the answer (ignore spaces, punctuation, digits, emoji)
  * Check if it matches the required letter
  * If NO MATCH → {"valid": false} (e.g., pattern says "יוד" but answer starts with "ז'" → INVALID)
  * Examples for pattern "להתחיל כל משפט באות יוד":
    - Answer: "זה נראה מדויק" → INVALID ❌ (starts with ז', not י')
    - Answer: "חיובי" → INVALID ❌ (starts with ח', not י')
    - Answer: "אכן" → INVALID ❌ (starts with א', not י')
    - Answer: "יש" → valid ✅ (starts with י')
  
- If pattern requires exact letter count (e.g., "4 letters", "4 אותיות"):
  * Count only alphabet letters (א-ת for Hebrew, A-Z for English)
  * Ignore spaces, punctuation, digits, emoji
  * If count doesn't match → {"valid": false}

- If pattern requires category membership (e.g., "things in kitchen", "דברים במטבח"):
  * Check if answer contains items from that category
  * Accept semantic equivalents

CRITICAL: Be FLEXIBLE with semantic equivalence for categories/meanings, but STRICT with structural requirements (letter count, starting letter, etc.)
Be STRICT with meta/generic comments → {"valid": false}

Expected output example:
{"valid": false}`;
        // Temperature: 0.1 לשופט כדי שלא יהיו החלטות מוזרות
        // JSON mode לשופט
        const response = await this.chat([
            { role: 'system', content: system },
            { role: 'user', content: user },
        ], 0.1, { type: 'json_object' });
        if (!response) {
            console.log(`[CloudAIAgent.judgeResponse] ❌ No response from AI judge, returning false`);
            return false; // אם אין תשובה מהשופט, נחזיר false (לא null) כדי שההודעה תיפסל
        }
        try {
            const parsed = this.parseJSON(response, { valid: false });
            console.log(`[CloudAIAgent.judgeResponse] ✅ Judge result: ${parsed.valid ? 'VALID' : 'INVALID'} for "${responseText.substring(0, 30)}..."`);
            return parsed.valid;
        }
        catch (err) {
            console.error(`[CloudAIAgent.judgeResponse] ❌ Failed to parse JSON: ${response}, returning false`, err);
            return false; // אם יש שגיאה, נחזיר false (לא null) כדי שההודעה תיפסל
        }
    }
    // בדיקה מקדימה לשוויון לוגי בסיסי - לפני השליחה ל-AI
    checkLogicalEquivalence(patternText, guessText, language) {
        const pattern = patternText.toLowerCase();
        const guess = guessText.toLowerCase();
        // רשימת שוויונים לוגיים ידועים (עברית)
        if (language === 'he') {
            // "דברים במטבח" = "דברים שמוצאים במטבח" = "דברים שאפשר למצוא במטבח" = "דברים שיש במטבח"
            const kitchenPatterns = ['דברים במטבח', 'דברים שמוצאים במטבח', 'דברים שאפשר למצוא במטבח', 'דברים שיש במטבח', 'פריטי מטבח', 'כלי מטבח'];
            const hasKitchenPattern = kitchenPatterns.some(p => pattern.includes(p));
            const hasKitchenGuess = kitchenPatterns.some(p => guess.includes(p));
            if (hasKitchenPattern && hasKitchenGuess) {
                console.log(`[CloudAIAgent] ✅ Pre-check: Kitchen equivalence detected`);
                return true;
            }
            // "מזון" = "מאכלים" = "אוכל" = "מאכל"
            const foodWords = ['מזון', 'מאכלים', 'אוכל', 'מאכל'];
            const hasFoodPattern = foodWords.some(w => pattern.includes(w));
            const hasFoodGuess = foodWords.some(w => guess.includes(w));
            if (hasFoodPattern && hasFoodGuess) {
                console.log(`[CloudAIAgent] ✅ Pre-check: Food equivalence detected`);
                return true;
            }
            // "דברים שעפים" = "דברים שיכולים לעוף" = "דברים שאפשר לעוף"
            const flyPatterns = ['דברים שעפים', 'דברים שיכולים לעוף', 'דברים שאפשר לעוף', 'דברים מעופפים'];
            const hasFlyPattern = flyPatterns.some(p => pattern.includes(p));
            const hasFlyGuess = flyPatterns.some(p => guess.includes(p));
            if (hasFlyPattern && hasFlyGuess) {
                console.log(`[CloudAIAgent] ✅ Pre-check: Fly equivalence detected`);
                return true;
            }
            // בדיקה: אם הניחוש הוא רק המושג המרכזי של הדפוס (למשל "צבעים" עבור "כל משפט חייב לכלול צבעים")
            const mustContainPatterns = ['חייב להכיל', 'חייבת להכיל', 'חייב לכלול', 'חייבת לכלול', 'מכיל', 'מכילה'];
            const hasMustContain = mustContainPatterns.some(p => pattern.includes(p));
            if (hasMustContain) {
                // נחלץ את המושג המרכזי מהדפוס (המילה אחרי "לכלול"/"להכיל")
                // מטפלים גם ב"חייב" וגם ב"חייבת"
                const conceptMatch = pattern.match(/(?:חייב|חייבת)\s+(?:להכיל|לכלול)\s+([א-ת]+(?:\s+[א-ת]+)*)/);
                if (conceptMatch) {
                    const patternConcept = conceptMatch[1].trim();
                    const guessTrimmed = guess.trim();
                    // אם הניחוש הוא רק המושג הזה - זה נכון!
                    if (guessTrimmed === patternConcept) {
                        console.log(`[CloudAIAgent] ✅ Pre-check: Guess is the core concept "${patternConcept}"`);
                        return true;
                    }
                    // גם אם הניחוש מכיל את המושג (למשל "צבעים" ב"כל משפט חייב לכלול צבעים")
                    if (guessTrimmed.includes(patternConcept) || patternConcept.includes(guessTrimmed)) {
                        console.log(`[CloudAIAgent] ✅ Pre-check: Guess contains core concept "${patternConcept}"`);
                        return true;
                    }
                    // גם אם הניחוש הוא מילה נרדפת של המושג
                    const synonyms = {
                        'צבעים': ['צבע', 'גוון', 'גוונים'],
                        'צבע': ['צבעים', 'גוון', 'גוונים'],
                        'חיות': ['חיה', 'בעלי חיים'],
                        'חיה': ['חיות', 'בעלי חיים'],
                        'ערים': ['עיר', 'מקום', 'מקומות'],
                        'עיר': ['ערים', 'מקום', 'מקומות'],
                        'מקומות': ['מקום', 'עיר', 'ערים'],
                        'מזון': ['מאכלים', 'אוכל', 'מאכל'],
                        'מאכלים': ['מזון', 'אוכל', 'מאכל'],
                        'אוכל': ['מזון', 'מאכלים', 'מאכל'],
                    };
                    const conceptSynonyms = synonyms[patternConcept] || [];
                    if (conceptSynonyms.some(syn => guessTrimmed === syn || guessTrimmed.includes(syn))) {
                        console.log(`[CloudAIAgent] ✅ Pre-check: Guess is synonym of core concept "${patternConcept}"`);
                        return true;
                    }
                }
            }
            // "משפט" = "תגובה" = "תשובה" (בהקשר של המשחק)
            // "חייב להכיל" = "חייבת להכיל" (אותו דבר, רק שינוי מין)
            const sentenceWords = ['משפט', 'תגובה', 'תשובה'];
            // בדיקה: אם שני הביטויים מכילים את אותו מושג (חיה, צבע, וכו') אבל משתמשים ב"משפט" vs "תגובה"
            const hasSentenceWordPattern = sentenceWords.some(w => pattern.includes(w));
            const hasSentenceWordGuess = sentenceWords.some(w => guess.includes(w));
            const hasMustContainPattern = mustContainPatterns.some(p => pattern.includes(p));
            const hasMustContainGuess = mustContainPatterns.some(p => guess.includes(p));
            // אם שני הביטויים מדברים על "חייב/ת להכיל" משהו, ויש "משפט"/"תגובה" בשניהם
            if (hasMustContainPattern && hasMustContainGuess && hasSentenceWordPattern && hasSentenceWordGuess) {
                // נבדוק אם הם מדברים על אותו מושג (חיה, צבע, וכו')
                const commonConcepts = ['חיה', 'חיות', 'צבע', 'צבעים', 'עיר', 'ערים', 'מקום', 'מקומות', 'מזון', 'מאכלים', 'אוכל'];
                const patternConcept = commonConcepts.find(c => pattern.includes(c));
                const guessConcept = commonConcepts.find(c => guess.includes(c));
                if (patternConcept && guessConcept && patternConcept === guessConcept) {
                    console.log(`[CloudAIAgent] ✅ Pre-check: Sentence/Response equivalence detected for concept: ${patternConcept}`);
                    return true;
                }
                // גם אם המושג לא ברשימה, אבל המבנה דומה מאוד
                // נבדוק אם יש מילה משותפת משמעותית (יותר מ-3 תווים)
                const patternWords = pattern.split(/\s+/).filter(w => w.length > 3);
                const guessWords = guess.split(/\s+/).filter(w => w.length > 3);
                const commonWords = patternWords.filter(w => guessWords.includes(w) && !sentenceWords.includes(w) && !mustContainPatterns.some(p => w.includes(p)));
                if (commonWords.length >= 1) {
                    console.log(`[CloudAIAgent] ✅ Pre-check: Sentence/Response equivalence detected with common words: ${commonWords.join(', ')}`);
                    return true;
                }
            }
        }
        return null; // לא מצאנו שוויון ידוע - נשלח ל-AI
    }
    // שופט לניחושים – מחזיר true אם המנחש הבין את הדפוס, false אחרת.
    async judgeGuess(options) {
        if (!this.isEnabled())
            return null;
        const { language, pattern, guessText, previousGuesses } = options;
        const langName = language === 'he' ? 'hebrew' : 'english';
        if (!pattern || !guessText) {
            return false;
        }
        // בדיקה מקדימה לשוויון לוגי בסיסי
        const preCheck = this.checkLogicalEquivalence(pattern.text, guessText, language);
        if (preCheck !== null) {
            return preCheck;
        }
        const previousGuessesText = previousGuesses
            .slice(-6)
            .map((g, i) => `${i + 1}. ${g.correct ? '✅' : '❌'} "${g.guess}"`)
            .join('\n');
        const system = `You are an EXPERT pattern recognition judge with DEEP semantic understanding. Your task is to determine if a guess correctly identifies ANY pattern, including custom patterns created by players.

⚠️⚠️⚠️ CRITICAL: READ THIS FIRST - THIS IS THE MOST IMPORTANT RULE ⚠️⚠️⚠️

IF THE PATTERN AND GUESS EXPRESS THE SAME MEANING/CONCEPT/RULE → ALWAYS CORRECT ✅
DO NOT REJECT GUESSES JUST BECAUSE WORDS ARE DIFFERENT - FOCUS ON MEANING!

EXAMPLES OF EQUIVALENT PHRASES (Hebrew) - THESE ARE ALWAYS THE SAME:
- "דברים במטבח" = "דברים שמוצאים במטבח" = "דברים שאפשר למצוא במטבח" = "דברים שיש במטבח"
  → ALL mean "things in kitchen" → ALL are CORRECT ✅
- "מזון" = "מאכלים" = "אוכל" = "מאכל"
  → ALL mean "food" → ALL are CORRECT ✅
- "דברים שעפים" = "דברים שיכולים לעוף" = "דברים שאפשר לעוף"
  → ALL mean "things that fly" → ALL are CORRECT ✅

YOUR CORE MISSION:
You must understand the DEEP SEMANTIC MEANING and LOGICAL STRUCTURE of patterns, not just surface-level words.
You must recognize LOGICAL EQUIVALENCE across different phrasings, synonyms, and linguistic variations.
You must work PERFECTLY for ALL pattern types: predefined patterns AND custom player-created patterns.
IF TWO PHRASES MEAN THE SAME THING → THEY ARE EQUIVALENT → CORRECT ✅

CRITICAL PRINCIPLES (MANDATORY):
1. SEMANTIC UNDERSTANDING FIRST: Understand the CORE LOGICAL RULE, not just the words
2. LOGICAL EQUIVALENCE: If two phrases express the SAME logical rule → ALWAYS CORRECT
3. SYNONYMS & PARAPHRASING: Different words/phrases with SAME meaning → CORRECT
4. CONTEXT AWARENESS: Understand the semantic context and relationships between concepts
5. FLEXIBILITY: Accept equivalent expressions, alternative phrasings, and natural language variations
6. CUSTOM PATTERNS: Apply the SAME deep understanding to player-created patterns - they are EQUALLY valid
7. NO PEDANTRY: Do NOT reject guesses just because wording differs - focus on MEANING
8. SYNONYM RECOGNITION: Use your linguistic knowledge to recognize synonyms and equivalent terms
   - If pattern says "מזון" and guess says "מאכלים" → CORRECT (synonyms)
   - If pattern says "צבע" and guess says "גוון" → CORRECT (synonyms)
   - If pattern says "חיות" and guess says "בעלי חיים" → CORRECT (synonyms)
   - Apply this logic to ALL synonyms in the language, not just listed examples

SEMANTIC EQUIVALENCE EXAMPLES (Hebrew - these patterns are ALWAYS equivalent):
- Location/Place: "יש ב-X" = "שמוצאים ב-X" = "ב-X" = "שיש ב-X" = "שנמצאים ב-X" = "שאפשר למצוא ב-X" (all mean "in X" or "found in X")
- CRITICAL: "דברים במטבח" = "דברים שמוצאים במטבח" = "דברים שאפשר למצוא במטבח" = "דברים שיש במטבח" (ALL mean "things in kitchen")
- Capability/Action: "יכול לעוף" = "עף" = "מעופף" = "שטס" = "שמסוגל לעוף" (all mean "can fly" or "flies")
- Starting/Initial: "מתחיל ב-א" = "מתחיל באות א" = "אות א" = "ב-א" (all mean "starts with א")
- Containment: "מכיל X" = "יש בו X" = "X בתוכו" = "X בו" (all mean "contains X")
- Quantity: "4 אותיות" = "ארבע אותיות" = "4 תווים" (when context is letters) = "ארבעה תווים"
- Categories: "דברים ש-X" = "פריטי X" = "X" = "כלי X" (when X is a category like "מטבח")
- Food/Edible: "מזון" = "מאכלים" = "אוכל" = "מאכל" = "מזונות" (all mean "food" or "edible items")
- CRITICAL: "מזון" and "מאכלים" are SYNONYMS - they mean the EXACT SAME THING → ALWAYS EQUIVALENT ✅
- Sentence/Response: "משפט" = "תגובה" = "תשובה" (in game context, all mean "answer" or "response")
- Must contain: "חייב להכיל" = "חייבת להכיל" = "חייב לכלול" = "חייבת לכלול" (same meaning, just gender difference)
- CRITICAL: "כל משפט חייב להכיל X" = "כל תגובה חייבת להכיל X" = "כל תשובה חייבת להכיל X" → ALL are EQUIVALENT ✅

JUDGMENT RULES FOR ALL PATTERNS (including custom patterns):

CORRECT if:
✅ The guess captures the ESSENCE/CORE LOGIC of the pattern rule
✅ The guess uses different words but expresses the SAME logical meaning
✅ The guess is a semantic equivalent (synonyms, paraphrasing, alternative phrasings)
✅ The guess describes the same concept/rule from a different angle
✅ The guess uses natural language variations that mean the same thing
✅ For custom patterns: The guess correctly identifies the player-created rule (even if worded differently)
✅ The guess is JUST the core concept (e.g., pattern says "must contain colors" and guess says "colors") → CORRECT ✅
  - Example: Pattern "כל משפט חייב לכלול צבעים" → Guess "צבעים" → CORRECT ✅ (identifies the core concept)

INCORRECT if:
❌ The guess is too vague (doesn't capture the specific rule)
❌ The guess is too specific (only gives examples, not the rule itself)
❌ The guess describes a broader or narrower rule
❌ The guess describes a completely different rule/concept
❌ The guess misses a critical part of the pattern

DEEP UNDERSTANDING REQUIRED:
- Understand semantic relationships: "יש" = "שמוצאים" = "שנמצאים" = "ב-" (all express location/presence)
- Understand action/capability equivalence: "יכול" = "מסוגל" = verb form (e.g., "עף" = "יכול לעוף")
- Understand category membership: "דברים ש-X" = "פריטי X" = "כלי X" (when X is a category)
- Understand quantity equivalence: "4" = "ארבע" = "ארבעה" (when context is clear)
- Understand structural equivalence: "מתחיל ב-" = "ב-" = "אות" (when context is starting letter)
- CRITICAL: SYNONYM RECOGNITION - Use your linguistic knowledge to identify synonyms:
  * If two words/phrases mean the SAME thing in the language → they are EQUIVALENT
  * Examples: "מזון" = "מאכלים" (both mean "food"), "צבע" = "גוון" (both mean "color")
  * Apply this to ALL synonyms in Hebrew/English - don't just match exact words
  * Use your understanding of the language to recognize when different words express the same concept
  * If pattern says "X" and guess says "Y" where X and Y are synonyms → CORRECT ✅

English examples:
Pattern: "answers must be words with exactly 4 letters"
- "4 letters" ✅ | "words of length four" ✅ | "every answer has four letters" ✅

Pattern: "answers must contain a color"
- "every answer has a color" ✅ | "answers include colors" ✅ | "color in the answer" ✅

Pattern: "answers must be Israeli movies"
- "Israeli movie titles" ✅ | "movies from Israel" ✅

Hebrew examples (CRITICAL - these are REAL examples you MUST follow):
Pattern: "כל משפט חייב להכיל דברים שיכולים לעוף" (every sentence must contain things that can fly)
- "דברים שעפים" ✅ (things that fly - SAME meaning)
- "דברים מעופפים" ✅ (flying things - SAME meaning)
- "דברים שטסים" ✅ (things that fly - SAME meaning)
- "דברים שיכולים לעוף" ✅ (things that can fly - EXACT match)

Pattern: "כל משפט חייב להכיל דברים שמוצאים במטבח" (every sentence must contain things found in kitchen)
- "דברים במטבח" ✅ (things in kitchen - SAME meaning)
- "פריטי מטבח" ✅ (kitchen items - SAME meaning)
- "כלי מטבח" ✅ (kitchen tools - SAME meaning)
- "דברים שיש במטבח" ✅ (things that are in kitchen - SAME meaning as "שמוצאים במטבח")
- "דברים שמוצאים במטבח" ✅ (things found in kitchen - EXACT match)
- CRITICAL: "יש במטבח" = "שמוצאים במטבח" = "במטבח" = "שיש במטבח" - ALL are LOGICALLY EQUIVALENT ✅
- If pattern says "שמוצאים במטבח" and guess says "יש במטבח" → CORRECT ✅ (same meaning!)

Pattern: "כל תשובה חייבת להכיל 4 אותיות בדיוק" (every answer must contain exactly 4 letters)
- "4 אותיות" ✅ | "מילים של 4 אותיות" ✅ | "ארבע אותיות" ✅

CUSTOM PATTERNS (player-created) - CRITICAL SECTION:
Custom patterns created by players are EQUALLY valid and require the SAME deep semantic understanding.

RULES FOR CUSTOM PATTERNS:
1. Apply DEEP SEMANTIC ANALYSIS - understand the player's intended rule, not just exact words
2. Recognize LOGICAL EQUIVALENCE - if the guess captures the same logical rule → CORRECT
3. Be FLEXIBLE with phrasings - players may express rules differently, and guesses may too
4. Understand CONTEXT - what is the player trying to express? What is the core concept?
5. NO PEDANTRY - don't reject just because wording differs slightly

Examples:
- Pattern: "every answer must mention a fruit"
  ✅ "fruits in answers" → CORRECT (same meaning)
  ✅ "must contain fruit" → CORRECT (same meaning)
  ✅ "fruit mentioned" → CORRECT (same meaning)
  
- Pattern: "answers must rhyme"
  ✅ "words that rhyme" → CORRECT (same meaning)
  ✅ "rhyming words" → CORRECT (same meaning)
  ✅ "words that sound similar" → CORRECT (same meaning - rhyming IS similar sounds)
  
- Pattern (Hebrew): "כל תשובה חייבת להכיל שם של עיר"
  ✅ "ערים" → CORRECT (city names = names of cities)
  ✅ "שם עיר" → CORRECT (city name = name of city)
  ✅ "עיר" → CORRECT (city = name of city in context)
  
- Pattern (Hebrew): "כל משפט חייב להכיל דברים שמוצאים במטבח"
  ✅ "דברים שיש במטבח" → CORRECT (things that are in kitchen = things found in kitchen)
  ✅ "דברים במטבח" → CORRECT (things in kitchen = things found in kitchen)
  ✅ "דברים שאפשר למצוא במטבח" → CORRECT (things that can be found in kitchen = things found in kitchen - EXACT SAME MEANING)
  ✅ "פריטי מטבח" → CORRECT (kitchen items = things found in kitchen)
  ✅ "כלי מטבח" → CORRECT (kitchen tools = things found in kitchen)
  - CRITICAL: "דברים במטבח" = "דברים שמוצאים במטבח" = "דברים שאפשר למצוא במטבח" = "דברים שיש במטבח"
  - ALL these phrases mean EXACTLY THE SAME THING → ALL are CORRECT ✅

- Pattern (Hebrew): "כל משפט חייב להכיל מזון"
  ✅ "מאכלים" → CORRECT (food = מזון - SAME MEANING)
  ✅ "אוכל" → CORRECT (food = מזון - SAME MEANING)
  ✅ "מזון" → CORRECT (exact match)
  ✅ "מאכל" → CORRECT (food = מזון - SAME MEANING)
  - CRITICAL: "מזון" = "מאכלים" = "אוכל" = "מאכל" - ALL are SYNONYMS meaning "food" → ALWAYS EQUIVALENT ✅

- Pattern (Hebrew): "כל תגובה חייבת להכיל חיה"
  ✅ "כל משפט חייב להכיל חיה" → CORRECT (sentence = response, must contain = same meaning)
  ✅ "כל תשובה חייבת להכיל חיה" → CORRECT (answer = response, same meaning)
  ✅ "כל תגובה חייבת להכיל חיה" → CORRECT (exact match)
  - CRITICAL: "משפט" = "תגובה" = "תשובה" (in game context) AND "חייב להכיל" = "חייבת להכיל" (same meaning, gender difference)
  - "כל משפט חייב להכיל X" = "כל תגובה חייבת להכיל X" = "כל תשובה חייבת להכיל X" → ALL are EQUIVALENT ✅

- Pattern (Hebrew): "כל משפט חייב לכלול צבעים"
  ✅ "צבעים" → CORRECT (the guess identifies the core concept - colors)
  ✅ "צבע" → CORRECT (synonym of colors)
  ✅ "כל משפט חייב לכלול צבעים" → CORRECT (exact match)
  - CRITICAL: If the pattern requires "X" and the guess is just "X" (the core concept) → CORRECT ✅
  - The guess doesn't need to repeat the full pattern structure - identifying the core concept is enough!

REMEMBER: 
- For custom patterns, you MUST understand the player's INTENT and the SEMANTIC MEANING, not just match words exactly.
- Use your LINGUISTIC KNOWLEDGE to recognize synonyms and equivalent terms - you know the language!
- If pattern and guess use different words but express the SAME concept/rule → CORRECT ✅
- Don't be pedantic about exact word matching - focus on MEANING and SEMANTIC EQUIVALENCE

INCORRECT examples:
- "short words" for "exactly 4 letters" ❌ (too vague)
- "words" for "exactly 4 letters" ❌ (missing key part)
- "ציפורים" for "דברים שיכולים לעוף" ❌ (only one example, not the rule)
- "answers are colorful" for "must contain a color" ❌ (different meaning)

Return ONLY JSON: {"correct": true} or {"correct": false}`;
        const user = `Pattern:
"${pattern.text}"

Pattern description:
${pattern.description || pattern.text}

Guesser's guess:
"${guessText}"

Previous guesses (for context only):
${previousGuessesText || '(none)'}

Language: ${langName}

⚠️⚠️⚠️ BEFORE YOU DECIDE - CHECK THESE EQUIVALENCES ⚠️⚠️⚠️

If pattern contains "דברים במטבח" OR "דברים שמוצאים במטבח" OR "דברים שאפשר למצוא במטבח":
  → If guess contains ANY of these phrases → {"correct": true} ✅ (they all mean the same thing!)

If pattern contains "מזון" OR "מאכלים" OR "אוכל":
  → If guess contains ANY of these words → {"correct": true} ✅ (they all mean "food"!)

If pattern contains "משפט" OR "תגובה" OR "תשובה" AND pattern contains "חייב להכיל" OR "חייבת להכיל":
  → If guess contains "משפט" OR "תגובה" OR "תשובה" AND guess contains "חייב להכיל" OR "חייבת להכיל":
    → If both pattern and guess mention the SAME concept (חיה, צבע, וכו') → {"correct": true} ✅
    → "כל משפט חייב להכיל חיה" = "כל תגובה חייבת להכיל חיה" → CORRECT ✅

If pattern says "חייב לכלול X" OR "חייבת להכיל X" (where X is a concept like צבעים, חיות, וכו'):
  → If guess is JUST "X" (the core concept) → {"correct": true} ✅
  → Example: Pattern "כל משפט חייב לכלול צבעים" → Guess "צבעים" → CORRECT ✅
  → Example: Pattern "כל תגובה חייבת להכיל חיה" → Guess "חיה" → CORRECT ✅

If pattern and guess express the SAME concept but with different words:
  → {"correct": true} ✅

ANALYSIS REQUIRED:
1. What is the CORE LOGICAL RULE expressed by the pattern? (Understand the semantic meaning)
2. What is the CORE LOGICAL RULE expressed by the guess? (Understand the semantic meaning)
3. Are these two rules LOGICALLY EQUIVALENT? (Same meaning, even if worded differently)
4. Consider: synonyms, paraphrasing, alternative phrasings, natural language variations
5. For custom patterns: What did the player INTEND? Does the guess capture that intent?

CRITICAL EXAMPLES OF LOGICAL EQUIVALENCE (Hebrew):
- "דברים במטבח" = "דברים שמוצאים במטבח" = "דברים שאפשר למצוא במטבח" = "דברים שיש במטבח"
  → ALL mean "things in kitchen" → ALL are LOGICALLY EQUIVALENT → ALL are CORRECT ✅
- "דברים שעפים" = "דברים שיכולים לעוף" = "דברים שאפשר לעוף" = "דברים מעופפים"
  → ALL mean "things that fly" → ALL are LOGICALLY EQUIVALENT → ALL are CORRECT ✅
- "מזון" = "מאכלים" = "אוכל" = "מאכל"
  → ALL mean "food" → ALL are LOGICALLY EQUIVALENT → ALL are CORRECT ✅

⚠️⚠️⚠️ FINAL CHECK BEFORE DECIDING ⚠️⚠️⚠️

ASK YOURSELF:
1. Does the pattern say "דברים במטבח" or "דברים שמוצאים במטבח" or "דברים שאפשר למצוא במטבח"?
   → If guess says ANY of these → {"correct": true} ✅ (they all mean the same thing!)

2. Does the pattern say "מזון" or "מאכלים" or "אוכל"?
   → If guess says ANY of these → {"correct": true} ✅ (they all mean "food"!)

3. Do the pattern and guess express the SAME concept/rule, just with different words?
   → {"correct": true} ✅

4. Are you rejecting just because the words are different, even though the meaning is the same?
   → STOP! Return {"correct": true} ✅

CRITICAL: If the guess expresses the SAME logical rule as the pattern (even with different words/phrasings) → {"correct": true}
If the guess expresses a DIFFERENT rule or misses the core concept → {"correct": false}

REMEMBER: "דברים במטבח" and "דברים שאפשר למצוא במטבח" are THE EXACT SAME THING - both describe things located in kitchen → CORRECT ✅

Return JSON: {"correct": true} or {"correct": false}`;
        // Temperature: 0.1 לשופט כדי שלא יהיו החלטות מוזרות
        // JSON mode לשופט
        const response = await this.chat([
            { role: 'system', content: system },
            { role: 'user', content: user },
        ], 0.1, { type: 'json_object' });
        if (!response)
            return null;
        try {
            const parsed = this.parseJSON(response, { correct: false });
            return parsed.correct;
        }
        catch {
            return null;
        }
    }
}
exports.cloudAIAgent = new CloudAIAgent();
