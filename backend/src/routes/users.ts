import express, { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const router = express.Router();
const prisma = new PrismaClient();

// Validation function
const validateUpdateProfile = (data: any) => {
  const errors: string[] = [];
  
  if (data.name !== undefined) {
    if (typeof data.name !== 'string' || data.name.trim().length === 0 || data.name.length > 100) {
      errors.push('Name must be a non-empty string with max 100 characters');
    }
  }
  
  if (data.birthYear !== undefined) {
    const currentYear = new Date().getFullYear();
    if (!Number.isInteger(data.birthYear) || data.birthYear < 1900 || data.birthYear > currentYear - 18) {
      errors.push('Birth year must be between 1900 and ' + (currentYear - 18));
    }
  }
  
  if (data.firstContributionYear !== undefined) {
    const currentYear = new Date().getFullYear();
    if (!Number.isInteger(data.firstContributionYear) || data.firstContributionYear < 2009 || data.firstContributionYear > currentYear) {
      errors.push('First contribution year must be between 2009 and ' + currentYear);
    }
  }
  
  if (data.annualIncome !== undefined) {
    if (typeof data.annualIncome !== 'number' || data.annualIncome < 0) {
      errors.push('Annual income must be a non-negative number');
    }
  }
  
  if (data.pensionAdjustment !== undefined) {
    if (typeof data.pensionAdjustment !== 'number' || data.pensionAdjustment < 0) {
      errors.push('Pension adjustment must be a non-negative number');
    }
  }
  
  return {
    isValid: errors.length === 0,
    errors,
  };
};

// GET /api/users/profile - Get current user profile
router.get('/profile', async (req: Request, res: Response) => {
  try {
    const userId = req.user?.id;
    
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
    console.error('Error fetching user profile:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to fetch user profile',
    });
  }
});

// PUT /api/users/profile - Update user profile
router.put('/profile', async (req: Request, res: Response) => {
  try {
    console.log('📝 PUT /api/users/profile called');
    console.log('👤 User:', req.user?.email);
    console.log('📋 Request body:', JSON.stringify(req.body, null, 2));
    
    const userId = req.user?.id;
    
    if (!userId) {
      console.log('❌ User not authenticated');
      return res.status(401).json({
        success: false,
        error: 'User not authenticated',
      });
    }

    // Validate request body
    const validationResult = validateUpdateProfile(req.body);
    if (!validationResult.isValid) {
      console.log('❌ Validation failed:', validationResult.errors);
      return res.status(400).json({
        success: false,
        error: 'Invalid request data',
        details: validationResult.errors,
      });
    }

    const updateData = req.body;
    console.log('🔄 Updating user with data:', updateData);

    // Update user profile
    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: {
        ...updateData,
        updatedAt: new Date(),
      },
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

    console.log('✅ User updated successfully');
    return res.status(200).json({
      success: true,
      data: updatedUser,
      message: 'Profile updated successfully',
    });
  } catch (error) {
    console.error('❌ Error updating user profile:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to update user profile',
    });
  }
});

// DELETE /api/users/account - Delete user account
router.delete('/account', async (req: Request, res: Response) => {
  try {
    const userId = req.user?.id;
    
    if (!userId) {
      return res.status(401).json({
        success: false,
        error: 'User not authenticated',
      });
    }

    // Delete user and all related data (cascading delete)
    await prisma.user.delete({
      where: { id: userId },
    });

    return res.status(200).json({
      success: true,
      message: 'User account deleted successfully',
    });
  } catch (error) {
    console.error('Error deleting user account:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to delete user account',
    });
  }
});

export = router;
