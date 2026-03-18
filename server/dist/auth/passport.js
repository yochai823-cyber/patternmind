"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const passport_1 = __importDefault(require("passport"));
const passport_google_oauth20_1 = require("passport-google-oauth20");
const passport_facebook_1 = require("passport-facebook");
const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID || '';
const GOOGLE_CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET || '';
const FACEBOOK_APP_ID = process.env.FACEBOOK_APP_ID || '';
const FACEBOOK_APP_SECRET = process.env.FACEBOOK_APP_SECRET || '';
const SERVER_URL = process.env.SERVER_URL || 'http://localhost:3001';
const CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:5173';
// Google OAuth Strategy
if (GOOGLE_CLIENT_ID && GOOGLE_CLIENT_SECRET) {
    passport_1.default.use(new passport_google_oauth20_1.Strategy({
        clientID: GOOGLE_CLIENT_ID,
        clientSecret: GOOGLE_CLIENT_SECRET,
        callbackURL: `${SERVER_URL}/auth/google/callback`,
    }, async (accessToken, refreshToken, profile, done) => {
        try {
            // Extract user info from Google profile
            const user = {
                socialProvider: 'google',
                socialId: profile.id,
                name: profile.displayName || profile.name?.givenName || 'User',
                email: profile.emails?.[0]?.value,
                avatarUrl: profile.photos?.[0]?.value,
                displayName: profile.displayName || profile.name?.givenName || 'User',
            };
            return done(null, user);
        }
        catch (error) {
            return done(error, undefined);
        }
    }));
}
// Facebook OAuth Strategy
if (FACEBOOK_APP_ID && FACEBOOK_APP_SECRET) {
    passport_1.default.use(new passport_facebook_1.Strategy({
        clientID: FACEBOOK_APP_ID,
        clientSecret: FACEBOOK_APP_SECRET,
        callbackURL: `${SERVER_URL}/auth/facebook/callback`,
        profileFields: ['id', 'displayName', 'photos', 'email'],
    }, async (accessToken, refreshToken, profile, done) => {
        try {
            // Extract user info from Facebook profile
            const user = {
                socialProvider: 'facebook',
                socialId: profile.id,
                name: profile.displayName || 'User',
                email: profile.emails?.[0]?.value,
                avatarUrl: profile.photos?.[0]?.value,
                displayName: profile.displayName || 'User',
            };
            return done(null, user);
        }
        catch (error) {
            return done(error, undefined);
        }
    }));
}
// Serialize user for session
passport_1.default.serializeUser((user, done) => {
    done(null, user);
});
passport_1.default.deserializeUser((user, done) => {
    done(null, user);
});
exports.default = passport_1.default;
