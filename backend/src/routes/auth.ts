import express, { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import jwt from 'jsonwebtoken';
import { OAuth2Client } from 'google-auth-library';

const router = express.Router();
const prisma = new PrismaClient();

// Initialize Google OAuth client
const googleClient = new OAuth2Client(
  process.env.GOOGLE_CLIENT_ID,
  process.env.GOOGLE_CLIENT_SECRET
);

// POST /api/auth/google - Google OAuth login
router.post('/google', async (req: Request, res: Response) => {
  try {
    const { idToken } = req.body;

    if (!idToken) {
      return res.status(400).json({
        success: false,
        error: 'Google ID token is required',
      });
    }

    // Verify Google ID token
    const clientId = process.env.GOOGLE_CLIENT_ID;
    if (!clientId) {
      return res.status(500).json({
        success: false,
        error: 'Google client ID not configured',
      });
    }

    let ticket;
    try {
      ticket = await googleClient.verifyIdToken({
        idToken,
        audience: clientId,
      });
    } catch (verifyError) {
      console.error('Token verification failed:', verifyError);
      return res.status(400).json({
        success: false,
        error: 'Invalid Google token',
      });
    }

    const payload = ticket.getPayload();
    if (!payload) {
      return res.status(400).json({
        success: false,
        error: 'Invalid Google token payload',
      });
    }

    const { sub: googleId, email, name, picture } = payload;

    if (!email) {
      return res.status(400).json({
        success: false,
        error: 'Email not provided by Google',
      });
    }

    // Find or create user
    let user = await prisma.user.findUnique({
      where: { googleId },
    });

    if (!user) {
      // Create new user
      user = await prisma.user.create({
        data: {
          googleId,
          email,
          name: name || '',
          profilePicture: picture || null,
        },
      });
    } else {
      // Update existing user with latest info
      user = await prisma.user.update({
        where: { id: user.id },
        data: {
          email,
          name: name || user.name,
          profilePicture: picture || null,
          updatedAt: new Date(),
        },
      });
    }

    // Generate JWT token
    const jwtToken = jwt.sign(
      { userId: user.id, email: user.email },
      process.env.JWT_SECRET || 'fallback-secret',
      { expiresIn: '7d' }
    );

    return res.status(200).json({
      success: true,
      data: {
        token: jwtToken,
        user: {
          id: user.id,
          googleId: user.googleId,
          email: user.email,
          name: user.name,
          profilePicture: user.profilePicture,
          birthYear: user.birthYear,
          firstContributionYear: user.firstContributionYear,
          annualIncome: user.annualIncome,
          pensionAdjustment: user.pensionAdjustment,
          createdAt: user.createdAt,
          updatedAt: user.updatedAt,
        },
      },
    });
  } catch (error) {
    console.error('Google auth error:', error);
    return res.status(500).json({
      success: false,
      error: 'Authentication failed',
    });
  }
});

// POST /api/auth/logout - Logout user
router.post('/logout', async (req: Request, res: Response) => {
  try {
    // For JWT-based auth, logout is handled client-side by removing the token
    // Here we could implement token blacklisting if needed
    return res.status(200).json({
      success: true,
      message: 'Logged out successfully',
    });
  } catch (error) {
    console.error('Logout error:', error);
    return res.status(500).json({
      success: false,
      error: 'Logout failed',
    });
  }
});

// GET /api/auth/me - Get current user info
router.get('/me', async (req: Request, res: Response) => {
  try {
    // This route requires authentication middleware
    const userId = (req as any).user?.id;
    
    if (!userId) {
      return res.status(401).json({
        success: false,
        error: 'User not authenticated',
      });
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        googleId: true,
        email: true,
        name: true,
        profilePicture: true,
        birthYear: true,
        firstContributionYear: true,
        annualIncome: true,
        pensionAdjustment: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found',
      });
    }

    return res.status(200).json({
      success: true,
      data: user,
    });
  } catch (error) {
    console.error('Get current user error:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to get user information',
    });
  }
});

export = router;
