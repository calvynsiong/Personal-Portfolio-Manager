import express, { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const router = express.Router();
const prisma = new PrismaClient();

// GET /api/accounts - Get all user accounts
router.get('/', async (req: Request, res: Response) => {
  try {
    const userId = req.user?.id;
    
    if (!userId) {
      return res.status(401).json({
        success: false,
        error: 'User not authenticated',
      });
    }

    const accounts = await prisma.account.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });

    return res.status(200).json({
      success: true,
      data: accounts,
    });
  } catch (error) {
    console.error('Error fetching accounts:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to fetch accounts',
    });
  }
});

// POST /api/accounts - Create new account
router.post('/', async (req: Request, res: Response) => {
  try {
    const userId = req.user?.id;
    
    if (!userId) {
      return res.status(401).json({
        success: false,
        error: 'User not authenticated',
      });
    }

    const { name, broker, accountType, balance = 0 } = req.body;

    // Validate required fields
    if (!name || !broker || !accountType) {
      return res.status(400).json({
        success: false,
        error: 'Name, broker, and account type are required',
      });
    }

    // Validate account type
    const validAccountTypes = ['TFSA', 'RRSP', 'FHSA', 'NON_REGISTERED'];
    if (!validAccountTypes.includes(accountType)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid account type',
      });
    }

    const account = await prisma.account.create({
      data: {
        userId,
        name: name.trim(),
        broker: broker.trim(),
        accountType,
        balance: parseFloat(balance) || 0,
      },
    });

    return res.status(201).json({
      success: true,
      data: account,
      message: 'Account created successfully',
    });
  } catch (error) {
    console.error('Error creating account:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to create account',
    });
  }
});

// PUT /api/accounts/:id - Update account
router.put('/:id', async (req: Request, res: Response) => {
  try {
    const userId = req.user?.id;
    const accountId = req.params.id;
    
    if (!userId) {
      return res.status(401).json({
        success: false,
        error: 'User not authenticated',
      });
    }

    if (!accountId) {
      return res.status(400).json({
        success: false,
        error: 'Account ID is required',
      });
    }

    const { name, broker, accountType, balance } = req.body;

    // Check if account exists and belongs to user
    const existingAccount = await prisma.account.findFirst({
      where: { 
        id: accountId, 
        userId 
      },
    });

    if (!existingAccount) {
      return res.status(404).json({
        success: false,
        error: 'Account not found',
      });
    }

    // Validate account type if provided
    if (accountType) {
      const validAccountTypes = ['TFSA', 'RRSP', 'FHSA', 'NON_REGISTERED'];
      if (!validAccountTypes.includes(accountType)) {
        return res.status(400).json({
          success: false,
          error: 'Invalid account type',
        });
      }
    }

    const updateData: any = { updatedAt: new Date() };
    if (name) updateData.name = name.trim();
    if (broker) updateData.broker = broker.trim();
    if (accountType) updateData.accountType = accountType;
    if (balance !== undefined) updateData.balance = parseFloat(balance) || 0;

    const updatedAccount = await prisma.account.update({
      where: { id: accountId },
      data: updateData,
    });

    return res.status(200).json({
      success: true,
      data: updatedAccount,
      message: 'Account updated successfully',
    });
  } catch (error) {
    console.error('Error updating account:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to update account',
    });
  }
});

// DELETE /api/accounts/:id - Delete account
router.delete('/:id', async (req: Request, res: Response) => {
  try {
    const userId = req.user?.id;
    const accountId = req.params.id;
    
    if (!userId) {
      return res.status(401).json({
        success: false,
        error: 'User not authenticated',
      });
    }

    if (!accountId) {
      return res.status(400).json({
        success: false,
        error: 'Account ID is required',
      });
    }

    // Check if account exists and belongs to user
    const existingAccount = await prisma.account.findFirst({
      where: { 
        id: accountId, 
        userId 
      },
    });

    if (!existingAccount) {
      return res.status(404).json({
        success: false,
        error: 'Account not found',
      });
    }

    // Delete account (this will also delete related holdings due to cascade)
    await prisma.account.delete({
      where: { id: accountId },
    });

    return res.status(200).json({
      success: true,
      message: 'Account deleted successfully',
    });
  } catch (error) {
    console.error('Error deleting account:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to delete account',
    });
  }
});

export = router;
