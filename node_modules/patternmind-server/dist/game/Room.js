"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Room = void 0;
const uuid_1 = require("uuid");
const CloudAIAgent_1 = require("../ai/CloudAIAgent");
const patterns_1 = require("../patterns");
const AIPlayer_1 = require("../ai/AIPlayer");
const piiFilter_1 = require("../utils/piiFilter");
const DEFAULT_AVATAR = {
    type: 'human',
    character: 'person',
    gender: 'other',
    primaryColor: '#4a90d9',
    skinTone: '',
};
const AI_CHARACTERS = ['lion', 'wolf', 'fox', 'eagle', 'tiger', 'owl', 'bear', 'shark'];
const AI_COLORS = ['#4a90d9', '#e74c3c', '#2ecc71', '#9b59b6', '#f0b429', '#ff4466', '#44ccff', '#00cc88'];
class Room {
    constructor(id, type, hostId, language) {
        this.aiPlayers = new Map();
        this.aiTimers = [];
        this.isDemo = false;
        this.hourlyRoundTimer = null; // טיימר לסיבוב שעתי
        this.state = {
            id,
            type,
            hostId,
            players: [],
            phase: 'waiting',
            currentRound: null,
            roundNumber: 0,
            maxPlayers: 10,
            minPlayers: 2,
            aiCount: 0,
            winner: null,
            language,
            createdAt: Date.now(),
        };
    }
    onMessage(cb) {
        this.messageCallback = cb;
    }
    onStateChange(cb) {
        this.stateCallback = cb;
    }
    onGameEnd(cb) {
        this.gameEndCallback = cb;
    }
    emit() {
        this.stateCallback?.(this.state.id, this.getPublicState());
    }
    addPlayer(player) {
        if (this.state.players.length >= this.state.maxPlayers)
            return false;
        if (this.state.players.find(p => p.id === player.id)) {
            // Rejoin
            const existing = this.state.players.find(p => p.id === player.id);
            existing.isOnline = true;
            existing.socketId = player.socketId;
            this.emit();
            return true;
        }
        this.state.players.push(player);
        this.emit();
        return true;
    }
    removePlayer(playerId) {
        const player = this.state.players.find(p => p.id === playerId);
        if (player) {
            player.isOnline = false;
            this.emit();
        }
    }
    canStart() {
        const humanCount = this.state.players.filter(p => !p.isAI && p.isOnline).length;
        return humanCount >= this.state.minPlayers && this.state.phase === 'waiting';
    }
    startGame() {
        if (!this.canStart()) {
            return { success: false, error: 'Not enough players' };
        }
        // Add 0-2 AI players
        const aiCount = Math.floor(Math.random() * 3); // 0, 1, or 2
        this.state.aiCount = aiCount;
        for (let i = 0; i < aiCount; i++) {
            const aiId = `ai_${(0, uuid_1.v4)()}`;
            const aiName = (0, AIPlayer_1.createAIName)(this.state.language, i);
            const aiPlayer = new AIPlayer_1.AIPlayer(aiId, aiName, this.state.language);
            this.aiPlayers.set(aiId, aiPlayer);
            const charIdx = (this.state.players.filter(p => p.isAI).length) % AI_CHARACTERS.length;
            this.state.players.push({
                id: aiId,
                name: aiName,
                avatar: {
                    type: 'animal',
                    character: AI_CHARACTERS[charIdx],
                    gender: 'other',
                    primaryColor: AI_COLORS[charIdx % AI_COLORS.length],
                    skinTone: '',
                },
                score: 0,
                totalWins: Math.floor(Math.random() * 50),
                totalMatches: Math.floor(Math.random() * 100) + 50,
                isAI: true,
                isOnline: true,
                isCreator: false,
                socketId: '',
            });
        }
        this.state.phase = 'voting';
        // סיבוב אקראי בכניסה למשחק
        this.startNewRound();
        // התחלת טיימר שעתי לסיבובים נוספים
        this.startHourlyRounds();
        return { success: true };
    }
    startDemo() {
        this.isDemo = true;
        // שחקן AI הוסר – בדמו רק השחקן האנושי. להפעלת סיבוב נדרשים לפחות 2 שחקנים (פתח בדפדפן נוסף או הזמן שחקן).
        const demoAiCount = 0;
        for (let i = 0; i < demoAiCount; i++) {
            const aiId = `ai_${(0, uuid_1.v4)()}`;
            const aiName = (0, AIPlayer_1.createAIName)(this.state.language, i);
            const aiPlayer = new AIPlayer_1.AIPlayer(aiId, aiName, this.state.language);
            this.aiPlayers.set(aiId, aiPlayer);
            const charIdx = i % AI_CHARACTERS.length;
            this.state.players.push({
                id: aiId,
                name: aiName,
                avatar: {
                    type: 'animal',
                    character: AI_CHARACTERS[charIdx],
                    gender: 'other',
                    primaryColor: AI_COLORS[charIdx % AI_COLORS.length],
                    skinTone: '',
                },
                score: 0,
                totalWins: Math.floor(Math.random() * 10),
                totalMatches: Math.floor(Math.random() * 30) + 10,
                isAI: true,
                isOnline: true,
                isCreator: false,
                socketId: '',
            });
            this.state.aiCount++;
        }
        this.state.phase = 'voting';
        // סיבוב אקראי בכניסה למשחק
        this.startNewRound();
        // התחלת טיימר שעתי לסיבובים נוספים
        this.startHourlyRounds();
        return { success: true };
    }
    // טיימר שעתי - מתחיל סיבוב חדש כל שעה
    startHourlyRounds() {
        // נקה טיימר קודם אם קיים
        if (this.hourlyRoundTimer) {
            clearInterval(this.hourlyRoundTimer);
        }
        // כל שעה (3600000ms) מתחיל סיבוב חדש
        this.hourlyRoundTimer = setInterval(() => {
            const activePlayers = this.state.players.filter(p => p.isOnline || p.isAI);
            if (activePlayers.length >= 2 && this.state.phase !== 'game_end') {
                // רק אם יש מספיק שחקנים והמשחק לא נגמר
                this.startNewRound();
            }
        }, 3600000); // 1 שעה = 3600000ms
        this.aiTimers.push(this.hourlyRoundTimer);
    }
    // פונקציה חדשה: התחלת משחקון ידני (משחקון ניחוש דפוס)
    startMiniGame() {
        const activePlayers = this.state.players.filter(p => p.isOnline || p.isAI);
        if (activePlayers.length < 2) {
            return { success: false, error: 'Not enough players for mini game' };
        }
        if (this.state.phase === 'voting' || this.state.phase === 'guessing') {
            return { success: false, error: 'Round already in progress' };
        }
        this.startNewRound();
        return { success: true };
    }
    startNewRound() {
        this.state.roundNumber++;
        const activePlayers = this.state.players.filter(p => p.isOnline || p.isAI);
        if (activePlayers.length < 2) {
            if (this.isDemo) {
                this.emit();
                return;
            }
            this.endGame('no_players');
            return;
        }
        // Select random guesser (not AI if possible, but can be AI)
        const guessers = activePlayers.filter(p => !p.isAI);
        const guesserPool = guessers.length > 0 ? guessers : activePlayers;
        const guesser = guesserPool[Math.floor(Math.random() * guesserPool.length)];
        // Get patterns for this round
        // בדמו נשתמש רק בתבניות שה-AI יודע להגיב אליהן בצורה חכמה
        let patterns;
        if (this.isDemo) {
            const pool = (0, patterns_1.getPatterns)(this.state.language).filter(p => ['behavioral', 'numeric', 'category', 'word_rule'].includes(p.category));
            const shuffled = [...pool].sort(() => Math.random() - 0.5);
            patterns = shuffled.slice(0, 10);
        }
        else {
            patterns = (0, patterns_1.getRandomPatterns)(this.state.language, 10);
        }
        this.state.currentRound = {
            roundNumber: this.state.roundNumber,
            guesserId: guesser.id,
            patterns,
            selectedPattern: null,
            votes: [],
            messages: [],
            guessAttempts: 0,
            phase: 'voting',
            customPatternSubmissions: [],
            timerEnd: Date.now() + 30000, // 30 second voting period
        };
        this.state.phase = 'voting';
        this.emit();
        // AI votes after a delay
        this.scheduleAIVotes();
        // Auto-end voting after 30 seconds
        // אבל לפני זה, נוודא שכל ה-AI מצביעים (גם אם הם לא הגיעו בזמן)
        const ensureAIVotesTimer = setTimeout(() => {
            const currentRound = this.state.currentRound;
            if (currentRound && currentRound.phase === 'voting') {
                for (const [aiId, ai] of this.aiPlayers) {
                    // בדוק אם ה-AI כבר הצביע
                    const hasVoted = currentRound.votes.some(v => v.playerId === aiId);
                    if (!hasVoted && aiId !== currentRound.guesserId) {
                        // ה-AI לא הצביע עדיין - נגרום לו להצביע עכשיו
                        const patternId = ai.generateVote(currentRound.patterns);
                        this.submitVote(aiId, patternId);
                    }
                }
            }
        }, 25000); // 25 שניות - לפני סיום ההצבעה
        this.aiTimers.push(ensureAIVotesTimer);
        const votingTimer = setTimeout(() => {
            this.endVoting();
        }, 31000);
        this.aiTimers.push(votingTimer);
    }
    submitVote(playerId, patternId) {
        const round = this.state.currentRound;
        if (!round || round.phase !== 'voting')
            return false;
        if (playerId === round.guesserId)
            return false;
        // Remove existing vote
        round.votes = round.votes.filter(v => v.playerId !== playerId);
        round.votes.push({ playerId, patternId });
        // Check if all non-guesser players voted
        const eligiblePlayers = this.state.players.filter(p => (p.isOnline || p.isAI) && p.id !== round.guesserId);
        if (round.votes.length >= eligiblePlayers.length) {
            this.endVoting();
        }
        else {
            this.emit();
        }
        return true;
    }
    submitCustomPattern(playerId, patternText, description) {
        const round = this.state.currentRound;
        if (!round || round.phase !== 'voting')
            return { success: false, error: 'Not in voting phase' };
        const validation = (0, patterns_1.validateCustomPattern)(patternText, this.state.language);
        if (!validation.valid)
            return { success: false, error: validation.reason };
        const customPattern = {
            id: `custom_${(0, uuid_1.v4)()}`,
            text: patternText,
            description: description || patternText,
            category: 'custom',
            language: this.state.language,
        };
        // Remove existing submission from this player
        round.customPatternSubmissions = round.customPatternSubmissions.filter(s => s.playerId !== playerId);
        round.customPatternSubmissions.push({ playerId, pattern: customPattern });
        // Add to pattern choices
        if (!round.patterns.find(p => p.id === customPattern.id)) {
            round.patterns.push(customPattern);
        }
        this.emit();
        return { success: true };
    }
    endVoting() {
        const round = this.state.currentRound;
        if (!round || round.phase !== 'voting')
            return;
        // Count votes
        const voteCounts = new Map();
        for (const vote of round.votes) {
            voteCounts.set(vote.patternId, (voteCounts.get(vote.patternId) || 0) + 1);
        }
        let selectedId = '';
        let maxVotes = 0;
        for (const [patternId, count] of voteCounts) {
            if (count > maxVotes) {
                maxVotes = count;
                selectedId = patternId;
            }
        }
        // If no votes, pick random
        if (!selectedId) {
            const patterns = round.patterns;
            selectedId = patterns[Math.floor(Math.random() * patterns.length)].id;
        }
        round.selectedPattern = round.patterns.find(p => p.id === selectedId) || round.patterns[0];
        round.phase = 'guessing';
        this.state.phase = 'guessing';
        this.emit();
        // Schedule AI messages during guessing phase
        this.scheduleAIMessages();
        // If the guesser is AI, let it act (first question or later guess) via the guess box / chat routing
        if (round.guesserId && this.aiPlayers.has(round.guesserId)) {
            this.scheduleAIGuesserAction();
        }
    }
    async sendMessage(playerId, content, targetId) {
        console.log(`\n🔵 [Room.sendMessage] CALLED - Player: ${playerId}, Content: "${content.substring(0, 50)}...", isDemo: ${this.isDemo}`);
        const round = this.state.currentRound;
        if (!round) {
            console.log(`🔴 [Room.sendMessage] No active round!`);
            return { success: false, error: 'No active round' };
        }
        const { filtered, violations } = (0, piiFilter_1.filterPII)(content);
        const player = this.state.players.find(p => p.id === playerId);
        if (!player) {
            console.log(`🔴 [Room.sendMessage] Player not found: ${playerId}`);
            return { success: false, error: 'Player not found' };
        }
        console.log(`🟢 [Room.sendMessage] Player found: ${player.name}, isAI: ${player.isAI}`);
        // אם זה בשלב guessing ויש דפוס נבחר – בודקים אם התשובה תואמת את הדפוס
        // רק אם זה לא המנחש (המנחש מנחש, לא עונה לשאלות)
        // **חשוב: בודקים גם AI וגם שחקנים אנושיים!**
        let patternViolation = false;
        console.log(`🔍 [Room.sendMessage] Checking conditions:`);
        console.log(`   - round.phase: "${round.phase}"`);
        console.log(`   - round.selectedPattern: ${round.selectedPattern ? `"${round.selectedPattern.text}"` : 'null'}`);
        console.log(`   - playerId === round.guesserId: ${playerId === round.guesserId}`);
        console.log(`   - player: ${player.name}, isAI: ${player.isAI}`);
        console.log(`   - cloudAIAgent.isEnabled(): ${CloudAIAgent_1.cloudAIAgent.isEnabled()}`);
        if (round.phase === 'guessing' && round.selectedPattern && playerId !== round.guesserId) {
            console.log(`✅✅✅ [Room.sendMessage] ALL CONDITIONS MET - WILL CHECK RESPONSE! ✅✅✅`);
            // השופט בודק אם התשובה תואמת את הדפוס (גם AI וגם שחקנים אנושיים)
            console.log(`[Room.sendMessage] ✅ Conditions met - will check response from ${player.name}`);
            if (CloudAIAgent_1.cloudAIAgent.isEnabled()) {
                try {
                    // מציאת השאלה האחרונה מהמנחש
                    const lastQuestion = round.messages
                        .filter(m => m.playerId === round.guesserId && !m.isAI)
                        .slice(-1)[0]?.content || '';
                    console.log(`[Room] Checking response from ${player.name} (AI: ${player.isAI}): "${filtered.substring(0, 50)}..."`);
                    const isValid = await CloudAIAgent_1.cloudAIAgent.judgeResponse({
                        language: this.state.language,
                        pattern: round.selectedPattern,
                        responseText: filtered,
                        question: lastQuestion,
                        roundHistory: round.messages.map(m => m.content),
                    });
                    console.log(`[Room] Judge result for ${player.name}: ${isValid === true ? 'VALID' : 'INVALID'}`);
                    if (isValid !== true) {
                        // התשובה לא תואמת את הדפוס (או שהשופט לא הצליח – מחמירים)
                        console.log(`[Room.sendMessage] ❌ INVALID response from ${player.name} - PENALIZING!`);
                        patternViolation = true;
                        // קנס של 5 נקודות
                        const oldScore = player.score;
                        player.score = Math.max(0, player.score - 5);
                        console.log(`[Room.sendMessage] Score: ${oldScore} → ${player.score} (-5 points)`);
                        // עדכון ניקוד AI אם זה AI
                        const ai = this.aiPlayers.get(playerId);
                        if (ai)
                            ai.updateScore(player.score);
                        // הודעה למשתתפים שהתשובה נפסלה
                        const violationMessage = {
                            id: (0, uuid_1.v4)(),
                            playerId: 'system',
                            playerName: 'System',
                            content: this.state.language === 'he'
                                ? `⚠️ התשובה של ${player.name} אינה תואמת את הדפוס ונמחקה. (-5 נקודות)`
                                : `⚠️ ${player.name}'s response does not match the pattern and was deleted. (-5 points)`,
                            timestamp: Date.now(),
                            isAI: false,
                        };
                        round.messages.push(violationMessage);
                        this.messageCallback?.(this.state.id, violationMessage);
                        this.emit();
                        // **חשוב: מחזירים לפני שהודעה נוספת ל-round.messages!**
                        return { success: false, error: 'Response does not match pattern', patternViolation: true };
                    }
                    else {
                        console.log(`[Room.sendMessage] ✅ VALID response from ${player.name} - allowing message`);
                    }
                }
                catch (err) {
                    console.error('[Room] AI judge failed for response validation', err);
                }
            }
        }
        const message = {
            id: (0, uuid_1.v4)(),
            playerId,
            playerName: player.name,
            content: filtered,
            timestamp: Date.now(),
            isPrivate: !!targetId,
            targetId,
            isAI: player.isAI,
        };
        round.messages.push(message);
        if (violations.length > 0) {
            // Return filtered message with warning (don't fail)
        }
        this.messageCallback?.(this.state.id, message, targetId);
        // Trigger AI responses (group members answer the guesser)
        if (!player.isAI) {
            this.scheduleAIResponse(message);
        }
        // When the guesser is AI and someone (not the guesser) just sent a message, let the AI guesser act: either ask in chat or submit guess to guess box
        if (round.guesserId !== playerId && this.aiPlayers.has(round.guesserId)) {
            this.scheduleAIGuesserAction();
        }
        this.emit();
        return { success: true };
    }
    /** AI as guesser: get reply from Cloud AI; if it's a guess (exact prefix), send to guess box (makeGuess); otherwise send to chat. */
    scheduleAIGuesserAction() {
        const round = this.state.currentRound;
        if (!round || round.phase !== 'guessing' || !round.guesserId)
            return;
        const aiGuesserId = round.guesserId;
        if (!this.aiPlayers.has(aiGuesserId) || !CloudAIAgent_1.cloudAIAgent.isEnabled())
            return;
        const delay = 1500 + Math.random() * 2000;
        const timer = setTimeout(async () => {
            const currentRound = this.state.currentRound;
            if (!currentRound || currentRound.phase !== 'guessing' || currentRound.guesserId !== aiGuesserId)
                return;
            const lastQuestion = currentRound.messages
                .filter(m => m.playerId === aiGuesserId)
                .slice(-1)[0]?.content || '';
            const roundHistory = currentRound.messages.map(m => m.content);
            const response = await CloudAIAgent_1.cloudAIAgent.generateGuesserReply({
                language: this.state.language,
                roundHistory,
                lastQuestion,
            });
            if (!response)
                return;
            const trimmed = response.trim();
            if (trimmed.startsWith(CloudAIAgent_1.AI_GUESS_PREFIX)) {
                const guessText = trimmed.slice(CloudAIAgent_1.AI_GUESS_PREFIX.length).trim();
                if (guessText) {
                    console.log(`[Room.scheduleAIGuesserAction] AI guesser submitting to GUESS BOX: "${guessText.substring(0, 50)}..."`);
                    await this.makeGuess(aiGuesserId, guessText);
                }
            }
            else {
                console.log(`[Room.scheduleAIGuesserAction] AI guesser sending to CHAT: "${trimmed.substring(0, 50)}..."`);
                await this.sendMessage(aiGuesserId, trimmed);
            }
        }, delay);
        this.aiTimers.push(timer);
    }
    async makeGuess(playerId, guess) {
        const round = this.state.currentRound;
        if (!round || round.phase !== 'guessing')
            return { correct: false };
        if (round.guesserId !== playerId)
            return { correct: false };
        round.guessAttempts++;
        if (!round.selectedPattern)
            return { correct: false };
        const pattern = round.selectedPattern;
        const guessLower = guess.toLowerCase().trim();
        const patternLower = pattern.text.toLowerCase();
        // נשמור בקצרה היסטוריית ניחושים קודמים של הסיבוב
        if (!('guessHistory' in round)) {
            round.guessHistory = [];
        }
        const guessHistory = round.guessHistory;
        // ברירת מחדל: לוגיקה פשוטה קיימת (fallback רק אם אין AI שופט)
        let correct = false;
        // אם יש שופט AI ענני – הוא הסמכות העליונה, בודק לוגיקה אמיתית
        if (CloudAIAgent_1.cloudAIAgent.isEnabled()) {
            try {
                const verdict = await CloudAIAgent_1.cloudAIAgent.judgeGuess({
                    language: this.state.language,
                    pattern,
                    guessText: guess,
                    previousGuesses: guessHistory,
                });
                if (verdict !== null) {
                    correct = verdict; // השופט הוא הסמכות העליונה
                }
                else {
                    // אם השופט לא הצליח – נשתמש בלוגיקה פשוטה כגיבוי
                    const patternWords = patternLower.split(/\s+/).filter(w => w.length > 3);
                    const overlap = patternWords.filter(w => guessLower.includes(w)).length;
                    correct =
                        overlap >= Math.ceil(patternWords.length * 0.5) ||
                            guessLower.includes(patternLower) ||
                            patternLower.includes(guessLower);
                }
            }
            catch (err) {
                console.error('AI judge failed, falling back to simple logic', err);
                // גיבוי: לוגיקה פשוטה
                const patternWords = patternLower.split(/\s+/).filter(w => w.length > 3);
                const overlap = patternWords.filter(w => guessLower.includes(w)).length;
                correct =
                    overlap >= Math.ceil(patternWords.length * 0.5) ||
                        guessLower.includes(patternLower) ||
                        patternLower.includes(guessLower);
            }
        }
        else {
            // אין AI שופט – נשתמש בלוגיקה פשוטה
            const patternWords = patternLower.split(/\s+/).filter(w => w.length > 3);
            const overlap = patternWords.filter(w => guessLower.includes(w)).length;
            correct =
                overlap >= Math.ceil(patternWords.length * 0.5) ||
                    guessLower.includes(patternLower) ||
                    patternLower.includes(guessLower);
        }
        round.guessCorrect = correct;
        round.winnerId = correct ? playerId : undefined;
        // נרשום בהיסטוריה עם התוצאה הסופית של השופט
        guessHistory.push({ guess, correct });
        this.endRound(correct, playerId);
        return { correct, pattern };
    }
    endRound(guessCorrect, guesserId) {
        const round = this.state.currentRound;
        if (!round)
            return;
        round.phase = 'ended';
        this.state.phase = 'round_end';
        const guesser = this.state.players.find(p => p.id === guesserId);
        if (guessCorrect && guesser) {
            // Guesser succeeds: +60, others -10
            guesser.score += 60;
            for (const player of this.state.players) {
                if (player.id !== guesserId) {
                    player.score = Math.max(0, player.score - 10);
                }
            }
        }
        else {
            // Guesser fails: others +20, creator of private room +40
            for (const player of this.state.players) {
                if (player.id !== guesserId && (player.isOnline || player.isAI)) {
                    let bonus = 20;
                    if (this.state.type === 'private' && player.isCreator) {
                        bonus = 40;
                    }
                    player.score += bonus;
                    // Update AI scores
                    const ai = this.aiPlayers.get(player.id);
                    if (ai)
                        ai.updateScore(player.score);
                }
            }
        }
        this.emit();
        // Check win conditions
        const winner = this.checkWinConditions();
        if (winner) {
            setTimeout(() => this.endGame('score', winner), 3000);
        }
        else {
            // לא מתחילים סיבוב חדש אוטומטית - המשחק נשאר במצב round_end
            // סיבובים חדשים יתחילו רק דרך:
            // 1. סיבוב אקראי בכניסה (כבר קיים ב-startGame/startDemo)
            // 2. טיימר שעתי (יוסיף סיבוב כל שעה)
            // 3. משחקונים ידניים (יוסיף בהמשך)
            this.state.phase = 'round_end';
            this.emit();
        }
    }
    checkWinConditions() {
        for (const player of this.state.players) {
            const threshold = player.isAI ? 200 : 300;
            if (player.score >= threshold) {
                return player.id;
            }
        }
        return null;
    }
    endGame(reason, winnerId) {
        this.clearTimers();
        this.state.phase = 'game_end';
        this.state.winner = winnerId || null;
        if (winnerId) {
            const winner = this.state.players.find(p => p.id === winnerId);
            if (winner && !winner.isAI) {
                winner.totalWins++;
            }
        }
        this.emit();
        if (winnerId) {
            this.gameEndCallback?.(this.state.id, winnerId, reason);
        }
    }
    clearTimers() {
        for (const timer of this.aiTimers) {
            clearTimeout(timer);
        }
        this.aiTimers = [];
    }
    scheduleAIVotes() {
        for (const [aiId, ai] of this.aiPlayers) {
            const delay = ai.getResponseDelay();
            const timer = setTimeout(() => {
                const round = this.state.currentRound;
                if (round && round.phase === 'voting') {
                    const patternId = ai.generateVote(round.patterns);
                    this.submitVote(aiId, patternId);
                }
            }, delay);
            this.aiTimers.push(timer);
        }
    }
    scheduleAIMessages() {
        // ביטול הודעות אוטומטיות של AI בתחילת הסיבוב.
        // מעכשיו ה-AI מגיב רק לשאלות של המנחש דרך scheduleAIResponse.
        return;
    }
    scheduleAIResponse(triggerMessage) {
        const round = this.state.currentRound;
        if (!round)
            return;
        // אם אין דפוס נבחר עדיין (עדיין בשלב voting) – ה-AI לא מגיב
        if (!round.selectedPattern || round.phase !== 'guessing')
            return;
        const isFromGuesser = triggerMessage.playerId === round.guesserId;
        const isAiGuesser = round.guesserId && this.aiPlayers.has(round.guesserId);
        const aiEntries = Array.from(this.aiPlayers.entries());
        for (const [aiId, ai] of aiEntries) {
            // אם ה-AI הוא המנחש – הוא לא מגיב להודעות, הוא מנחש
            if (round.guesserId === aiId)
                continue;
            // אם השאלה מופנית לשחקן ספציפי – רק הוא יכול לענות
            if (triggerMessage.targetId && triggerMessage.targetId !== aiId)
                continue;
            // הסתברות תגובה:
            //  - אם השאלה מופנית ספציפית ל-AI הזה → 90%
            //  - אם זה המנחש ושואל את כולם → 60%
            //  - אם זה שחקן אנושי אחר → 25% (כדי שלא יהיה שקט מוחלט אבל גם לא ספאם)
            let baseChance = 0.25;
            if (triggerMessage.targetId) {
                baseChance = 0.9;
            }
            else if (isFromGuesser) {
                baseChance = 0.6;
            }
            if (Math.random() > baseChance)
                continue;
            const delay = ai.getResponseDelay();
            const timer = setTimeout(async () => {
                const currentRound = this.state.currentRound;
                if (currentRound && currentRound.phase === 'guessing' && currentRound.selectedPattern) {
                    const guesserName = this.state.players.find(p => p.id === currentRound.guesserId)?.name || 'guesser';
                    // ה-AI מקבל את הדפוס הנבחר – הוא חייב לענות לפי הדפוס!
                    // gamePhase צריך להיות 'playing' כי זה שלב המשחק (עונים לשאלות), לא 'guessing' (זה שלב הסיבוב)
                    const response = await ai.respondToMessage(triggerMessage.content, currentRound.selectedPattern, // מעבירים את הדפוס הנבחר ל-AI
                    guesserName, this.state.players, currentRound.messages.map(m => m.content), 'playing', // gamePhase - זה שלב המשחק (playing = עונים לשאלות), לא שלב הסיבוב
                    this.state.players.length, // playersCount
                    this.state.roundNumber, // roundNumber
                    false // isGuesser (ה-AI הזה לא המנחש, כי בדקנו קודם)
                    );
                    if (response) {
                        console.log(`\n🤖🤖🤖 [Room.scheduleAIResponse] AI ${aiId} generated response: "${response.substring(0, 60)}..." 🤖🤖🤖`);
                        // שולחים את ההודעה דרך sendMessage - השופט יבדוק אותה!
                        const result = await this.sendMessage(aiId, response);
                        console.log(`🤖 [Room.scheduleAIResponse] sendMessage result: success=${result.success}, patternViolation=${result.patternViolation}, error=${result.error || 'none'}`);
                        if (result.patternViolation) {
                            console.log(`🤖❌ [Room.scheduleAIResponse] AI ${aiId} sent INVALID response - PENALIZED!`);
                        }
                        else {
                            console.log(`🤖✅ [Room.scheduleAIResponse] AI ${aiId} sent VALID response`);
                        }
                    }
                    else {
                        console.log(`🤖 [Room.scheduleAIResponse] AI ${aiId} did NOT generate a response`);
                    }
                }
            }, delay);
            this.aiTimers.push(timer);
        }
    }
    // Returns state safe for clients (AI identity hidden)
    getPublicState() {
        const state = { ...this.state };
        state.players = this.state.players.map(p => ({
            ...p,
            isAI: false, // NEVER expose AI identity
        }));
        // Also hide selected pattern from guesser (handled client-side)
        return state;
    }
    // Returns state including AI flags only for server use
    getServerState() {
        return this.state;
    }
    getId() { return this.state.id; }
    getPhase() { return this.state.phase; }
    getPlayers() { return this.state.players; }
    getHostId() { return this.state.hostId; }
    getType() { return this.state.type; }
    getLanguage() { return this.state.language; }
    isAIPlayer(playerId) {
        return this.aiPlayers.has(playerId);
    }
    destroy() {
        this.clearTimers();
        if (this.hourlyRoundTimer) {
            clearInterval(this.hourlyRoundTimer);
            this.hourlyRoundTimer = null;
        }
    }
}
exports.Room = Room;
