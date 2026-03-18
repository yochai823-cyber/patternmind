import express, { Request, Response } from 'express';
import passport from './passport';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';
const CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:5173';
const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID;
const FACEBOOK_APP_ID = process.env.FACEBOOK_APP_ID;

const router = express.Router();

// Google OAuth routes (only if configured)
if (GOOGLE_CLIENT_ID) {
  router.get('/google', passport.authenticate('google', { scope: ['profile', 'email'] }));

  router.get(
    '/google/callback',
    passport.authenticate('google', { session: false, failureRedirect: `${CLIENT_URL}/auth/error` }),
    (req: Request, res: Response) => {
    const user = req.user as any;
    if (!user) {
      return res.redirect(`${CLIENT_URL}/auth/error`);
    }

    // Create JWT token
    const token = jwt.sign(
      {
        socialProvider: user.socialProvider,
        socialId: user.socialId,
        name: user.name,
        email: user.email,
        avatarUrl: user.avatarUrl,
        displayName: user.displayName,
      },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

      // Redirect to client with token
      res.redirect(`${CLIENT_URL}/auth/callback?token=${token}&provider=google`);
    }
  );
} else {
  // Fallback if Google not configured
  router.get('/google', (_req: Request, res: Response) => {
    res.status(503).json({ error: 'Google OAuth not configured' });
  });
}

// Facebook OAuth routes (only if configured)
if (FACEBOOK_APP_ID) {
  router.get('/facebook', passport.authenticate('facebook', { scope: ['email', 'public_profile'] }));

  router.get(
    '/facebook/callback',
    passport.authenticate('facebook', { session: false, failureRedirect: `${CLIENT_URL}/auth/error` }),
    (req: Request, res: Response) => {
    const user = req.user as any;
    if (!user) {
      return res.redirect(`${CLIENT_URL}/auth/error`);
    }

    // Create JWT token
    const token = jwt.sign(
      {
        socialProvider: user.socialProvider,
        socialId: user.socialId,
        name: user.name,
        email: user.email,
        avatarUrl: user.avatarUrl,
        displayName: user.displayName,
      },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

      // Redirect to client with token
      res.redirect(`${CLIENT_URL}/auth/callback?token=${token}&provider=facebook`);
    }
  );
} else {
  // Fallback if Facebook not configured
  router.get('/facebook', (_req: Request, res: Response) => {
    res.status(503).json({ error: 'Facebook OAuth not configured' });
  });
}

// Verify token endpoint
router.post('/verify', (req: Request, res: Response) => {
  const { token } = req.body;
  if (!token) {
    return res.status(400).json({ error: 'Token required' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as any;
    res.json({ valid: true, user: decoded });
  } catch (error) {
    res.status(401).json({ valid: false, error: 'Invalid token' });
  }
});

export default router;
