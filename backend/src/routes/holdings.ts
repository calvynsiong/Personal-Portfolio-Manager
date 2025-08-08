import express, { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const router = express.Router();
const prisma = new PrismaClient();

// GET /api/holdings - Get all user holdings
router.get('/', async (req: Request, res: Response) => {
  try {
    const userId = req.user?.id;
    
    if (!userId) {
      return res.status(401).json({
        success: false,
        error: 'User not authenticated',
      });
    }

    const holdings = await prisma.holding.findMany({
      where: {
        account: {
          userId,
        },
      },
      include: {
        account: {
          select: {
            id: true,
            name: true,
            accountType: true,
            broker: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

   return res.status(200).json({
      success: true,
      data: holdings,
    });
  } catch (error) {
    console.error('Error fetching holdings:', error);
   return res.status(500).json({
      success: false,
      error: 'Failed to fetch holdings',
    });
  }
});

// GET /api/holdings/account/:accountId - Get holdings for specific account
router.get('/account/:accountId', async (req: Request, res: Response) => {
  try {
    const userId = req.user?.id;
    const accountId = req.params.accountId;
    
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

    // Verify account belongs to user
    const account = await prisma.account.findFirst({
      where: { 
        id: accountId, 
        userId 
      },
    });

    if (!account) {
      return res.status(404).json({
        success: false,
        error: 'Account not found',
      });
    }

    const holdings = await prisma.holding.findMany({
      where: { accountId },
      orderBy: { createdAt: 'desc' },
    });

   return res.status(200).json({
      success: true,
      data: holdings,
    });
  } catch (error) {
    console.error('Error fetching account holdings:', error);
   return res.status(500).json({
      success: false,
      error: 'Failed to fetch account holdings',
    });
  }
});

// POST /api/holdings - Create new holding
router.post('/', async (req: Request, res: Response) => {
  try {
    const userId = req.user?.id;
    
    if (!userId) {
      return res.status(401).json({
        success: false,
        error: 'User not authenticated',
      });
    }

    const { accountId, symbol, companyName, shares, averagePrice, currentPrice } = req.body;

    // Validate required fields
    if (!accountId || !symbol || !shares || !averagePrice) {
      return res.status(400).json({
        success: false,
        error: 'Account ID, symbol, shares, and average price are required',
      });
    }

    // Verify account belongs to user
    const account = await prisma.account.findFirst({
      where: { id: accountId, userId },
    });

    if (!account) {
      return res.status(404).json({
        success: false,
        error: 'Account not found',
      });
    }

    const holding = await prisma.holding.create({
      data: {
        accountId,
        symbol: symbol.toUpperCase().trim(),
        companyName: companyName?.trim() || '',
        shares: parseFloat(shares),
        averagePrice: parseFloat(averagePrice),
        currentPrice: currentPrice ? parseFloat(currentPrice) : parseFloat(averagePrice),
      },
      include: {
        account: {
          select: {
            id: true,
            name: true,
            accountType: true,
            broker: true,
          },
        },
      },
    });

   return res.status(201).json({
      success: true,
      data: holding,
      message: 'Holding created successfully',
    });
  } catch (error) {
    console.error('Error creating holding:', error);
   return res.status(500).json({
      success: false,
      error: 'Failed to create holding',
    });
  }
});

// PUT /api/holdings/:id - Update holding
router.put('/:id', async (req: Request, res: Response) => {
  try {
    const userId = req.user?.id;
    const holdingId = req.params.id;
    
    if (!userId) {
      return res.status(401).json({
        success: false,
        error: 'User not authenticated',
      });
    }

    if (!holdingId) {
      return res.status(400).json({
        success: false,
        error: 'Holding ID is required',
      });
    }

    // Check if holding exists and belongs to user
    const existingHolding = await prisma.holding.findFirst({
      where: {
        id: holdingId,
        account: {
          userId,
        },
      },
    });

    if (!existingHolding) {
      return res.status(404).json({
        success: false,
        error: 'Holding not found',
      });
    }

    const { symbol, companyName, shares, averagePrice, currentPrice } = req.body;

    const updateData: any = { updatedAt: new Date() };
    if (symbol) updateData.symbol = symbol.toUpperCase().trim();
    if (companyName) updateData.companyName = companyName.trim();
    if (shares !== undefined) updateData.shares = parseFloat(shares);
    if (averagePrice !== undefined) updateData.averagePrice = parseFloat(averagePrice);
    if (currentPrice !== undefined) updateData.currentPrice = parseFloat(currentPrice);

    const updatedHolding = await prisma.holding.update({
      where: { id: holdingId },
      data: updateData,
      include: {
        account: {
          select: {
            id: true,
            name: true,
            accountType: true,
            broker: true,
          },
        },
      },
    });

   return res.status(200).json({
      success: true,
      data: updatedHolding,
      message: 'Holding updated successfully',
    });
  } catch (error) {
    console.error('Error updating holding:', error);
   return res.status(500).json({
      success: false,
      error: 'Failed to update holding',
    });
  }
});

// DELETE /api/holdings/:id - Delete holding
router.delete('/:id', async (req: Request, res: Response) => {
  try {
    const userId = req.user?.id;
    const holdingId = req.params.id;
    
    if (!userId) {
      return res.status(401).json({
        success: false,
        error: 'User not authenticated',
      });
    }

    if (!holdingId) {
      return res.status(400).json({
        success: false,
        error: 'Holding ID is required',
      });
    }

    // Check if holding exists and belongs to user
    const existingHolding = await prisma.holding.findFirst({
      where: {
        id: holdingId,
        account: {
          userId,
        },
      },
    });

    if (!existingHolding) {
      return res.status(404).json({
        success: false,
        error: 'Holding not found',
      });
    }

    await prisma.holding.delete({
      where: { id: holdingId },
    });

   return res.status(200).json({
      success: true,
      message: 'Holding deleted successfully',
    });
  } catch (error) {
    console.error('Error deleting holding:', error);
   return res.status(500).json({
      success: false,
      error: 'Failed to delete holding',
    });
  }
});

export = router;
