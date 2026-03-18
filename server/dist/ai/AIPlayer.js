"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AIPlayer = void 0;
exports.createAIName = createAIName;
const CloudAIAgent_1 = require("./CloudAIAgent");
const EN_CASUAL_RESPONSES = {
    agree: ['yeah sure', 'totally', 'yep', 'sounds right', 'i think so too', 'def', 'yeah lol'],
    disagree: ['nah', 'i don\'t think so', 'not really', 'hmm probably not', 'doubt it'],
    uncertain: ['idk maybe', 'could be?', 'not sure tbh', 'hard to say', 'maybe lol'],
    deflect: ['good question lol', 'haha who knows', 'ask someone else', 'shrug'],
    accuse_deflect: ['why are you asking me?', 'that\'s suspicious...', 'focus on the pattern guys'],
};
const EN_ACADEMIC_RESPONSES = {
    agree: ['Indeed', 'That seems accurate', 'I would concur', 'Affirmative', 'The evidence supports this'],
    disagree: ['That is incorrect', 'I must disagree', 'That\'s not accurate', 'On the contrary'],
    uncertain: ['It is unclear', 'I\'m not certain', 'That requires more analysis', 'Possibly'],
    deflect: ['That\'s an interesting question', 'Irrelevant to our task', 'Let\'s continue'],
    accuse_deflect: ['That\'s not true', 'Why would you say that?', 'This is an unproductive line of inquiry'],
};
const HE_CASUAL_RESPONSES = {
    agree: ['כן בטח', 'נכון', 'גם אני חושב', 'לגמרי', 'אחד'],
    disagree: ['לא ממש', 'לא', 'לא חושב שכן', 'כנראה שלא'],
    uncertain: ['לא יודע', 'אולי?', 'קשה לומר', 'ייתכן'],
    deflect: ['שאלה טובה', 'מי יודע', 'שאל מישהו אחר'],
    accuse_deflect: ['למה אתה שואל אותי?', 'זה חשוד...', 'מה פתאום?'],
};
const HE_ACADEMIC_RESPONSES = {
    agree: ['אכן', 'זה נראה מדויק', 'אני מסכים', 'חיובי', 'הראיות תומכות בכך'],
    disagree: ['זה שגוי', 'אני חייב להתנגד', 'זה לא מדויק', 'להפך'],
    uncertain: ['לא ברור', 'אינני בטוח', 'דורש ניתוח נוסף', 'ייתכן'],
    deflect: ['שאלה מעניינת', 'לא רלוונטי למשימה', 'בואו נמשיך'],
    accuse_deflect: ['זה לא נכון', 'מה פתאום?', 'זה קו חקירה לא פרודוקטיבי'],
};
class AIPlayer {
    constructor(id, name, language) {
        this.id = id;
        this.name = name;
        const personalities = ['casual', 'academic', 'funny', 'mysterious', 'aggressive'];
        this.state = {
            personality: personalities[Math.floor(Math.random() * personalities.length)],
            language,
            mistakeChance: 0.12 + Math.random() * 0.1, // 12-22% mistake chance
            responseDelay: [800 + Math.random() * 400, 2500 + Math.random() * 1500],
            bluffHistory: [],
            targetScore: 200,
            currentScore: 0,
            suspicionLevel: 0,
        };
    }
    getResponseDelay() {
        const [min, max] = this.state.responseDelay;
        // Add occasional extra delay for realism
        const extra = Math.random() < 0.15 ? 2000 + Math.random() * 3000 : 0;
        return min + Math.random() * (max - min) + extra;
    }
    generateVote(patterns) {
        // AI picks based on pattern complexity - prefers medium complexity
        const sorted = [...patterns].sort((a, b) => {
            const scoreA = this.ratePatternDifficulty(a);
            const scoreB = this.ratePatternDifficulty(b);
            return scoreA - scoreB;
        });
        // Pick from middle range with slight randomness
        const mid = Math.floor(sorted.length / 2);
        const idx = Math.max(0, Math.min(sorted.length - 1, mid + Math.floor((Math.random() - 0.5) * 3)));
        return sorted[idx].id;
    }
    ratePatternDifficulty(pattern) {
        let score = 0;
        if (pattern.category === 'behavioral')
            score += 2;
        if (pattern.category === 'deduction')
            score += 4;
        if (pattern.category === 'constraint')
            score += 3;
        if (pattern.category === 'category')
            score += 1;
        if (pattern.category === 'numeric')
            score += 2;
        if (pattern.text.length > 50)
            score += 1;
        return score;
    }
    async respondToMessage(message, pattern, // null = אין דפוס – ה-AI לא עונה
    guesserName, players, roundHistory, gamePhase = 'playing', playersCount = players.length, roundNumber = 1, isGuesser = false) {
        // אם אין דפוס – אין מה לענות
        if (!pattern)
            return null;
        const lang = this.state.language;
        const responses = lang === 'he'
            ? (this.state.personality === 'academic' ? HE_ACADEMIC_RESPONSES : HE_CASUAL_RESPONSES)
            : (this.state.personality === 'academic' ? EN_ACADEMIC_RESPONSES : EN_CASUAL_RESPONSES);
        // ננסה קודם את ה-AI הענני (אם זמין)
        if (CloudAIAgent_1.cloudAIAgent.isEnabled()) {
            const aiReply = await CloudAIAgent_1.cloudAIAgent.generateImpostorReply({
                language: this.state.language,
                pattern,
                lastMessageFromHuman: message,
                guesserName,
                players,
                roundHistory,
                personality: this.state.personality,
                gamePhase,
                playersCount,
                roundNumber,
                isGuesser,
            });
            if (aiReply)
                return aiReply;
        }
        // גיבוי: לוגיקה מקומית פשוטה שמחזירה דוגמה שעומדת בדפוס
        return this.generatePatternResponse(message, pattern, false, responses);
    }
    generatePatternResponse(message, pattern, makeMistake, responses) {
        const lang = this.state.language;
        // Pattern-aware responses
        if (pattern.category === 'behavioral') {
            return this.applyBehavioralPattern(pattern, responses, makeMistake);
        }
        if (pattern.category === 'numeric') {
            return this.applyNumericPattern(pattern, makeMistake);
        }
        if (pattern.category === 'category') {
            return this.applyCategoryPattern(pattern, lang, makeMistake);
        }
        if (pattern.category === 'word_rule') {
            return this.applyWordRulePattern(pattern, lang, responses, makeMistake);
        }
        // עבור קטגוריות אחרות (association / creative / sequence / linguistic וכו')
        // אם יש דוגמאות מוגדרות בדפוס – עדיף להשתמש בהן כדי לשמור על הכלל
        if (!makeMistake && pattern.examples && pattern.examples.length > 0) {
            const idx = Math.floor(Math.random() * pattern.examples.length);
            return pattern.examples[idx];
        }
        // Default response
        const all = [...responses.agree, ...responses.uncertain];
        if (makeMistake) {
            // Occasionally give a response that slightly violates the pattern
            const wrong = responses.disagree;
            return wrong[Math.floor(Math.random() * wrong.length)];
        }
        return all[Math.floor(Math.random() * all.length)];
    }
    applyBehavioralPattern(pattern, responses, makeMistake) {
        const lang = this.state.language;
        if (pattern.id.includes('001') || pattern.text.toLowerCase().includes('amazin') || pattern.text.includes('מדהים')) {
            const opts = lang === 'he'
                ? ['זה מדהים!!!', 'וואוו!!!', 'אי אפשר להאמין!!!', 'כן כן כן!!!']
                : ['OH WOW!!! YES!!!', 'AMAZING!!!', 'Absolutely incredible!!', 'YES YES YES!!!'];
            if (makeMistake)
                return lang === 'he' ? 'כן' : 'yes'; // forgot to be enthusiastic
            return opts[Math.floor(Math.random() * opts.length)];
        }
        if (pattern.id.includes('003') || pattern.text.toLowerCase().includes('question')) {
            const opts = lang === 'he'
                ? ['אבל למה?', 'האם אתה בטוח?', 'מה אתה מנסה לשאול?', 'ואם כן, מה?']
                : ['But why though?', 'Are you sure about that?', 'What exactly do you mean?', 'And if so, then?'];
            return opts[Math.floor(Math.random() * opts.length)];
        }
        const agree = responses.agree;
        return agree[Math.floor(Math.random() * agree.length)];
    }
    applyNumericPattern(pattern, makeMistake) {
        if (pattern.id.includes('036') || pattern.text.includes('7')) {
            const nums = [7, 14, 21, 28, 35, 49, 56, 63, 70, 77];
            if (makeMistake)
                return String(Math.floor(Math.random() * 50) + 1);
            return String(nums[Math.floor(Math.random() * nums.length)]);
        }
        if (pattern.id.includes('037') || pattern.text.toLowerCase().includes('even') || pattern.text.includes('זוגי')) {
            const evens = [2, 4, 6, 8, 10, 12, 22, 34, 50, 88, 100];
            if (makeMistake) {
                const odds = [3, 7, 11, 15];
                return String(odds[Math.floor(Math.random() * odds.length)]);
            }
            return String(evens[Math.floor(Math.random() * evens.length)]);
        }
        const nums = [1, 2, 3, 5, 8, 13, 21, 34];
        return String(nums[Math.floor(Math.random() * nums.length)]);
    }
    applyCategoryPattern(pattern, lang, makeMistake) {
        const kitchenEn = ['spatula', 'knife', 'pot', 'blender', 'fridge', 'oven', 'cutting board'];
        const kitchenHe = ['מחבת', 'סכין', 'סיר', 'בלנדר', 'מקרר', 'תנור', 'קרש חיתוך'];
        const flyEn = ['bird', 'plane', 'kite', 'balloon', 'bee', 'butterfly', 'rocket'];
        const flyHe = ['ציפור', 'מטוס', 'עפיפון', 'בלון', 'דבורה', 'פרפר', 'רקטה'];
        const textLower = pattern.text.toLowerCase();
        if (textLower.includes('kitchen') || textLower.includes('מטבח')) {
            const arr = lang === 'he' ? kitchenHe : kitchenEn;
            if (makeMistake)
                return lang === 'he' ? 'מחשב' : 'laptop';
            return arr[Math.floor(Math.random() * arr.length)];
        }
        if (textLower.includes('fly') || textLower.includes('לעוף')) {
            const arr = lang === 'he' ? flyHe : flyEn;
            return arr[Math.floor(Math.random() * arr.length)];
        }
        // אם אין התאמה מפורשת – ננסה להשתמש בדוגמאות של הדפוס אם קיימות
        if (!makeMistake && pattern.examples && pattern.examples.length > 0) {
            const idx = Math.floor(Math.random() * pattern.examples.length);
            return pattern.examples[idx];
        }
        // גיבוי אחרון: תשובה כללית אבל לא "מילה אחת טיפשה"
        const genericHe = ['אני חושב על משהו מהקטגוריה הזו', 'יש הרבה דוגמאות לזה', 'קשה לבחור דוגמה אחת', 'יש לא מעט כאלה'];
        const genericEn = ['there are many examples of that', 'hard to pick just one', 'there are quite a few like this'];
        const pool = lang === 'he' ? genericHe : genericEn;
        return pool[Math.floor(Math.random() * pool.length)];
    }
    applyWordRulePattern(pattern, lang, responses, makeMistake) {
        const colors = lang === 'he'
            ? ['אדום', 'כחול', 'ירוק', 'צהוב', 'כתום']
            : ['red', 'blue', 'green', 'yellow', 'orange'];
        const animals = lang === 'he'
            ? ['כלב', 'חתול', 'ציפור', 'דג', 'סוס']
            : ['dog', 'cat', 'bird', 'fish', 'horse'];
        const foods = lang === 'he'
            ? ['פיצה', 'שוקולד', 'תפוח', 'לחם', 'גלידה']
            : ['pizza', 'chocolate', 'apple', 'bread', 'ice cream'];
        const textLower = pattern.text.toLowerCase();
        const agree = responses.agree;
        const baseResponse = agree[Math.floor(Math.random() * agree.length)];
        if (textLower.includes('color') || textLower.includes('colour') || textLower.includes('צבע')) {
            if (makeMistake)
                return baseResponse; // forgot to include color
            const color = colors[Math.floor(Math.random() * colors.length)];
            return lang === 'he' ? `${baseResponse}, כמו ${color}` : `${baseResponse}, like ${color}`;
        }
        if (textLower.includes('animal') || textLower.includes('חיה')) {
            const animal = animals[Math.floor(Math.random() * animals.length)];
            return lang === 'he' ? `${baseResponse}, ה${animal} מסכים` : `${baseResponse}, the ${animal} agrees`;
        }
        if (textLower.includes('food') || textLower.includes('מזון') || textLower.includes('אוכל')) {
            const food = foods[Math.floor(Math.random() * foods.length)];
            return lang === 'he' ? `${baseResponse}, כמו ${food} טעים` : `${baseResponse}, like ${food}`;
        }
        return baseResponse;
    }
    generatePrivateMessage(targetName, guesserName, lang) {
        const msgs = lang === 'he' ? [
            `היי ${targetName}, אל תגיד ל${guesserName} שקרוב`,
            `רמז: ${guesserName} הולך לכיוון הלא נכון`,
            `שיחה ביניננו - הוא ממש בדרך שגויה`,
            `מה אתה חושב שהוא חושב? 😄`,
        ] : [
            `hey ${targetName}, don't tell ${guesserName} we're close`,
            `hint: ${guesserName} is way off track`,
            `between us - they're going the wrong way`,
            `what do you think they're thinking? lol`,
        ];
        return msgs[Math.floor(Math.random() * msgs.length)];
    }
    shouldSendPrivateMessage(roundNum) {
        // Send private messages occasionally, more as the game progresses
        const baseChance = 0.05 + (roundNum * 0.02);
        return Math.random() < Math.min(baseChance, 0.25);
    }
    updateScore(score) {
        this.state.currentScore = score;
    }
    getId() { return this.id; }
    getName() { return this.name; }
    getLanguage() { return this.state.language; }
}
exports.AIPlayer = AIPlayer;
function createAIName(language, index) {
    const enNames = ['Alex', 'Jordan', 'Riley', 'Casey', 'Morgan', 'Taylor', 'Drew', 'Sam', 'Charlie', 'Jamie'];
    const heNames = ['דן', 'אורן', 'מיכל', 'רון', 'נועה', 'איתי', 'תמר', 'עמית', 'שיר', 'גל'];
    const names = language === 'he' ? heNames : enNames;
    return names[index % names.length];
}
