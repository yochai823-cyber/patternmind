"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const http_1 = require("http");
const socket_io_1 = require("socket.io");
const cors_1 = __importDefault(require("cors"));
const path_1 = __importDefault(require("path"));
const express_session_1 = __importDefault(require("express-session"));
const GameManager_1 = require("./game/GameManager");
const routes_1 = __importDefault(require("./auth/routes"));
const passport_1 = __importDefault(require("./auth/passport"));
const CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:5173';
const app = (0, express_1.default)();
const httpServer = (0, http_1.createServer)(app);
const io = new socket_io_1.Server(httpServer, {
    cors: {
        origin: [CLIENT_URL, 'http://localhost:5173', 'http://localhost:3000', 'http://127.0.0.1:5173'],
        methods: ['GET', 'POST'],
        credentials: true,
    },
});
app.use((0, cors_1.default)({
    origin: [CLIENT_URL, 'http://localhost:5173', 'http://localhost:3000', 'http://127.0.0.1:5173'],
    credentials: true,
}));
app.use(express_1.default.json());
app.use((0, express_session_1.default)({
    secret: process.env.SESSION_SECRET || 'your-session-secret-change-in-production',
    resave: false,
    saveUninitialized: false,
}));
app.use(passport_1.default.initialize());
app.use(passport_1.default.session());
// Serve static client build in production
const clientBuild = path_1.default.join(__dirname, '../../client/dist');
app.use(express_1.default.static(clientBuild));
const gameManager = new GameManager_1.GameManager();
// Wire GameManager callbacks to socket.io
gameManager.onBroadcastRoom((roomId, event, data) => {
    io.to(roomId).emit(event, data);
});
gameManager.onSendToPlayer((socketId, event, data) => {
    io.to(socketId).emit(event, data);
});
gameManager.onBroadcastLobby((event, data) => {
    io.emit(event, data);
});
// Auth routes
app.use('/auth', routes_1.default);
// REST endpoints
app.get('/health', (_req, res) => {
    res.json({ status: 'ok', timestamp: Date.now() });
});
app.get('/api/leaderboard', (_req, res) => {
    res.json(gameManager.getLeaderboard());
});
app.get('/api/rooms', (_req, res) => {
    res.json(gameManager.getActiveRooms());
});
// Fallback to React app
app.get('*', (_req, res) => {
    res.sendFile(path_1.default.join(clientBuild, 'index.html'));
});
// Socket.io event handlers
io.on('connection', (socket) => {
    console.log(`[Socket] Connected: ${socket.id}`);
    // ===== LOBBY =====
    socket.on('join_lobby', (payload) => {
        console.log(`[Lobby] join_lobby from ${socket.id}, playerId: ${payload?.profile?.id}, name: ${payload?.profile?.name}`);
        try {
            gameManager.registerPlayer(socket.id, {
                ...payload.profile,
                id: payload.profile.id || socket.id,
            });
            socket.emit('lobby_update', {
                players: gameManager.getLobbyPlayers(),
                rooms: gameManager.getActiveRooms(),
                leaderboard: gameManager.getLeaderboard(),
            });
        }
        catch (e) {
            socket.emit('error', { message: 'Failed to join lobby' });
        }
    });
    socket.on('update_profile', (payload) => {
        gameManager.updatePlayer(payload.playerId, payload.profile);
        socket.emit('profile_updated', { success: true });
    });
    socket.on('get_lobby', () => {
        socket.emit('lobby_update', {
            players: gameManager.getLobbyPlayers(),
            rooms: gameManager.getActiveRooms(),
            leaderboard: gameManager.getLeaderboard(),
        });
    });
    // ===== ROOMS =====
    socket.on('create_room', (payload) => {
        // Register player if not already registered
        if (!gameManager.getPlayer(payload.playerId)) {
            console.log(`[Room] Player ${payload.playerId} not registered yet, registering now`);
            // Use provided profile if available, otherwise use default
            const profileToRegister = payload.profile || {
                id: payload.playerId,
                name: 'Player',
                language: payload.language,
                avatar: { type: 'human', character: 'person', gender: 'other', primaryColor: '#4255e8', skinTone: '' },
                totalWins: 0,
                totalMatches: 0,
                rating: 0,
            };
            gameManager.registerPlayer(socket.id, profileToRegister);
        }
        const room = gameManager.createRoom(payload.playerId, payload.type, payload.language);
        const result = gameManager.joinRoom(payload.playerId, room.getId(), socket.id);
        if (!result.success) {
            socket.emit('room_error', { message: result.error });
            return;
        }
        socket.join(room.getId());
        socket.emit('room_created', {
            roomId: room.getId(),
            state: room.getPublicState(),
        });
    });
    socket.on('join_room', (payload) => {
        const result = gameManager.joinRoom(payload.playerId, payload.roomId, socket.id);
        if (!result.success) {
            socket.emit('room_error', { message: result.error });
            return;
        }
        socket.join(payload.roomId);
        // Send room_joined to the joining player
        socket.emit('room_joined', {
            roomId: payload.roomId,
            state: result.room.getPublicState(),
        });
        // Notify other players in the room
        socket.to(payload.roomId).emit('player_joined', {
            playerId: payload.playerId,
            state: result.room.getPublicState(),
        });
    });
    socket.on('join_public', (payload) => {
        const lang = (payload.language === 'he' ? 'he' : 'en');
        // Register player if not already registered
        if (!gameManager.getPlayer(payload.playerId)) {
            console.log(`[Public] Player ${payload.playerId} not registered yet, registering now`);
            // Use provided profile if available, otherwise use default
            const profileToRegister = payload.profile || {
                id: payload.playerId,
                name: 'Player',
                language: lang,
                avatar: { type: 'human', character: 'person', gender: 'other', primaryColor: '#4255e8', skinTone: '' },
                totalWins: 0,
                totalMatches: 0,
                rating: 0,
            };
            gameManager.registerPlayer(socket.id, profileToRegister);
        }
        const { roomId, created } = gameManager.joinPublicMatch(payload.playerId, socket.id, lang);
        if (!roomId) {
            socket.emit('room_error', { message: 'Could not join public match' });
            return;
        }
        socket.join(roomId);
        const room = gameManager.getRoom(roomId);
        socket.emit('room_joined', { roomId, state: room.getPublicState(), created });
        if (!created) {
            socket.to(roomId).emit('player_joined', { playerId: payload.playerId, state: room.getPublicState() });
        }
    });
    socket.on('create_demo_room', (payload) => {
        console.log(`[Demo] create_demo_room from ${socket.id}, playerId: ${payload?.playerId}`);
        const lang = (payload.language === 'he' ? 'he' : 'en');
        // Register player on-the-fly if not already in gameManager
        if (!gameManager.getPlayer(payload.playerId)) {
            console.log(`[Demo] Player ${payload.playerId} not registered yet, registering now`);
            // Use provided profile if available, otherwise use default
            const profileToRegister = payload.profile || {
                id: payload.playerId,
                name: 'Host',
                language: lang,
                avatar: { type: 'human', character: 'person', gender: 'other', primaryColor: '#4255e8', skinTone: '' },
                totalWins: 0,
                totalMatches: 0,
                rating: 0,
            };
            gameManager.registerPlayer(socket.id, profileToRegister);
        }
        const room = gameManager.createRoom(payload.playerId, 'private', lang);
        const result = gameManager.joinRoom(payload.playerId, room.getId(), socket.id);
        console.log(`[Demo] joinRoom result:`, result.success, result.error);
        if (!result.success) {
            socket.emit('room_error', { message: result.error });
            return;
        }
        socket.join(room.getId());
        room.startDemo();
        socket.emit('room_created', { roomId: room.getId(), state: room.getPublicState() });
    });
    // ===== GAME =====
    socket.on('start_game', (payload) => {
        const room = gameManager.getRoom(payload.roomId);
        if (!room) {
            socket.emit('room_error', { message: 'Room not found' });
            return;
        }
        if (room.getHostId() !== payload.playerId) {
            socket.emit('room_error', { message: 'Only host can start' });
            return;
        }
        const result = room.startGame();
        if (!result.success) {
            socket.emit('room_error', { message: result.error });
        }
        // State change emitted via room callback
    });
    socket.on('submit_vote', (payload) => {
        const room = gameManager.getRoom(payload.roomId);
        if (!room)
            return;
        room.submitVote(payload.playerId, payload.patternId);
    });
    socket.on('submit_custom_pattern', (payload) => {
        const room = gameManager.getRoom(payload.roomId);
        if (!room)
            return;
        const result = room.submitCustomPattern(payload.playerId, payload.pattern.text, payload.pattern.description);
        socket.emit('custom_pattern_result', result);
    });
    socket.on('send_message', async (payload) => {
        const room = gameManager.getRoom(payload.roomId);
        if (!room)
            return;
        const result = await room.sendMessage(payload.playerId, payload.content, payload.targetId);
        if (!result.success) {
            socket.emit('message_error', { message: result.error, patternViolation: result.patternViolation });
        }
    });
    socket.on('make_guess', async (payload) => {
        const room = gameManager.getRoom(payload.roomId);
        if (!room)
            return;
        const result = await room.makeGuess(payload.playerId, payload.guess);
        socket.emit('guess_result', result);
        io.to(payload.roomId).emit('guess_made', {
            playerId: payload.playerId,
            guess: payload.guess,
            correct: result.correct,
            pattern: result.pattern,
        });
    });
    socket.on('start_mini_game', (payload) => {
        const room = gameManager.getRoom(payload.roomId);
        if (!room) {
            socket.emit('room_error', { message: 'Room not found' });
            return;
        }
        const result = room.startMiniGame();
        if (!result.success) {
            socket.emit('room_error', { message: result.error });
        }
        // State change emitted via room callback
    });
    // ===== DISCONNECT =====
    socket.on('disconnect', () => {
        console.log(`[Socket] Disconnected: ${socket.id}`);
        gameManager.disconnectPlayer(socket.id);
    });
    socket.on('leave_room', (payload) => {
        const room = gameManager.getRoom(payload.roomId);
        if (room) {
            room.removePlayer(payload.playerId);
            socket.leave(payload.roomId);
            io.to(payload.roomId).emit('player_left', {
                playerId: payload.playerId,
                state: room.getPublicState(),
            });
        }
    });
});
const PORT = process.env.PORT || 3001;
httpServer.listen(PORT, () => {
    console.log(`\n🎮 PatternMind Server running on http://localhost:${PORT}`);
    console.log(`🔌 WebSocket ready`);
});
exports.default = httpServer;
