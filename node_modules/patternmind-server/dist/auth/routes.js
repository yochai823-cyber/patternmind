"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const passport_1 = __importDefault(require("./passport"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';
const CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:5173';
const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID;
const FACEBOOK_APP_ID = process.env.FACEBOOK_APP_ID;
const router = express_1.default.Router();
// Google OAuth routes (only if configured)
if (GOOGLE_CLIENT_ID) {
    router.get('/google', passport_1.default.authenticate('google', { scope: ['profile', 'email'] }));
    router.get('/google/callback', passport_1.default.authenticate('google', { session: false, failureRedirect: `${CLIENT_URL}/auth/error` }), (req, res) => {
        const user = req.user;
        if (!user) {
            return res.redirect(`${CLIENT_URL}/auth/error`);
        }
        // Create JWT token
        const token = jsonwebtoken_1.default.sign({
            socialProvider: user.socialProvider,
            socialId: user.socialId,
            name: user.name,
            email: user.email,
            avatarUrl: user.avatarUrl,
            displayName: user.displayName,
        }, JWT_SECRET, { expiresIn: '7d' });
        // Redirect to client with token
        res.redirect(`${CLIENT_URL}/auth/callback?token=${token}&provider=google`);
    });
}
else {
    // Fallback if Google not configured
    router.get('/google', (_req, res) => {
        res.status(503).json({ error: 'Google OAuth not configured' });
    });
}
// Facebook OAuth routes (only if configured)
if (FACEBOOK_APP_ID) {
    router.get('/facebook', passport_1.default.authenticate('facebook', { scope: ['email', 'public_profile'] }));
    router.get('/facebook/callback', passport_1.default.authenticate('facebook', { session: false, failureRedirect: `${CLIENT_URL}/auth/error` }), (req, res) => {
        const user = req.user;
        if (!user) {
            return res.redirect(`${CLIENT_URL}/auth/error`);
        }
        // Create JWT token
        const token = jsonwebtoken_1.default.sign({
            socialProvider: user.socialProvider,
            socialId: user.socialId,
            name: user.name,
            email: user.email,
            avatarUrl: user.avatarUrl,
            displayName: user.displayName,
        }, JWT_SECRET, { expiresIn: '7d' });
        // Redirect to client with token
        res.redirect(`${CLIENT_URL}/auth/callback?token=${token}&provider=facebook`);
    });
}
else {
    // Fallback if Facebook not configured
    router.get('/facebook', (_req, res) => {
        res.status(503).json({ error: 'Facebook OAuth not configured' });
    });
}
// Verify token endpoint
router.post('/verify', (req, res) => {
    const { token } = req.body;
    if (!token) {
        return res.status(400).json({ error: 'Token required' });
    }
    try {
        const decoded = jsonwebtoken_1.default.verify(token, JWT_SECRET);
        res.json({ valid: true, user: decoded });
    }
    catch (error) {
        res.status(401).json({ valid: false, error: 'Invalid token' });
    }
});
exports.default = router;
