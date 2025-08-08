import express, { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const router = express.Router();
const prisma = new PrismaClient();

// TFSA contribution room limits by year (Canadian)
const TFSA_LIMITS = {
  2009: 5000, 2010: 5000, 2011: 5000, 2012: 5000, 2013: 5500,
  2014: 5500, 2015: 10000, 2016: 5500, 2017: 5500, 2018: 5500,
  2019: 6000, 2020: 6000, 2021: 6000, 2022: 6000, 2023: 6500,
  2024: 7000, 2025: 7000
};

// GET /api/calculations/tfsa-room - Calculate TFSA contribution room
router.get('/tfsa-room', async (req: Request, res: Response) => {
  try {
    const userId = req.user?.id;
    
    if (!userId) {
      return res.status(401).json({
        success: false,
        error: 'User not authenticated',
      });
    }

    // Get user profile
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        birthYear: true,
        firstContributionYear: true,
      },
    });

    if (!user || !user.birthYear) {
      return res.status(400).json({
        success: false,
        error: 'Birth year is required to calculate TFSA room',
      });
    }

    const currentYear = new Date().getFullYear();
    const eligibilityStartYear = Math.max(2009, user.birthYear + 18);
    const firstContributionYear = user.firstContributionYear || eligibilityStartYear;

    // Calculate total accumulated room
    let totalRoom = 0;
    for (let year = eligibilityStartYear; year <= currentYear; year++) {
      if (TFSA_LIMITS[year as keyof typeof TFSA_LIMITS]) {
        totalRoom += TFSA_LIMITS[year as keyof typeof TFSA_LIMITS];
      }
    }

    // Get TFSA account balances
    const tfsaAccounts = await prisma.account.findMany({
      where: {
        userId,
        accountType: 'TFSA',
      },
    });

    interface TfsaAccount {
        balance: number;
    }

    const usedRoom: number = tfsaAccounts.reduce((sum: number, account: TfsaAccount) => sum + account.balance, 0);
    const availableRoom = Math.max(0, totalRoom - usedRoom);

   return res.status(200).json({
      success: true,
      data: {
        totalRoom,
        usedRoom,
        availableRoom,
        eligibilityStartYear,
        firstContributionYear,
        currentYearLimit: TFSA_LIMITS[currentYear as keyof typeof TFSA_LIMITS] || 0,
      },
    });
  } catch (error) {
    console.error('Error calculating TFSA room:', error);
   return res.status(500).json({
      success: false,
      error: 'Failed to calculate TFSA room',
    });
  }
});

// GET /api/calculations/rrsp-room - Calculate RRSP contribution room
router.get('/rrsp-room', async (req: Request, res: Response) => {
  try {
    const userId = req.user?.id;
    
    if (!userId) {
      return res.status(401).json({
        success: false,
        error: 'User not authenticated',
      });
    }

    // Get user profile
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        annualIncome: true,
        pensionAdjustment: true,
      },
    });

    if (!user || !user.annualIncome) {
      return res.status(400).json({
        success: false,
        error: 'Annual income is required to calculate RRSP room',
      });
    }

    // RRSP contribution limit is 18% of previous year's income
    const maxContribution = 29210; // 2024 limit
    const calculatedLimit = Math.min(user.annualIncome * 0.18, maxContribution);
    const pensionAdjustment = user.pensionAdjustment || 0;
    const availableRoom = Math.max(0, calculatedLimit - pensionAdjustment);

    // Get RRSP account balances
    const rrspAccounts = await prisma.account.findMany({
      where: {
        userId,
        accountType: 'RRSP',
      },
    });

    interface RrspAccount {
      balance: number;
    }

    const currentContributions: number = rrspAccounts.reduce((sum: number, account: RrspAccount) => sum + account.balance, 0);

   return res.status(200).json({
      success: true,
      data: {
        annualIncome: user.annualIncome,
        calculatedLimit,
        pensionAdjustment,
        availableRoom,
        currentContributions,
        maxAnnualLimit: maxContribution,
      },
    });
  } catch (error) {
    console.error('Error calculating RRSP room:', error);
   return res.status(500).json({
      success: false,
      error: 'Failed to calculate RRSP room',
    });
  }
});

// GET /api/calculations/fhsa-room - Calculate FHSA contribution room
router.get('/fhsa-room', async (req: Request, res: Response) => {
  try {
    const userId = req.user?.id;
    
    if (!userId) {
      return res.status(401).json({
        success: false,
        error: 'User not authenticated',
      });
    }

    const annualLimit = 8000;
    const lifetimeLimit = 40000;

    // Get FHSA account balances
    const fhsaAccounts = await prisma.account.findMany({
      where: {
        userId,
        accountType: 'FHSA',
      },
    });

    interface FhsaAccount {
      balance: number;
    }

    const currentContributions: number = fhsaAccounts.reduce((sum: number, account: FhsaAccount) => sum + account.balance, 0);
    const remainingLifetimeRoom = Math.max(0, lifetimeLimit - currentContributions);
    const availableThisYear = Math.min(annualLimit, remainingLifetimeRoom);

   return res.status(200).json({
      success: true,
      data: {
        annualLimit,
        lifetimeLimit,
        currentContributions,
        remainingLifetimeRoom,
        availableThisYear,
      },
    });
  } catch (error) {
    console.error('Error calculating FHSA room:', error);
   return res.status(500).json({
      success: false,
      error: 'Failed to calculate FHSA room',
    });
  }
});

// GET /api/calculations/portfolio-summary - Get portfolio summary
router.get('/portfolio-summary', async (req: Request, res: Response) => {
  try {
    const userId = req.user?.id;
    
    if (!userId) {
      return res.status(401).json({
        success: false,
        error: 'User not authenticated',
      });
    }

    // Get all accounts with holdings
    const accounts = await prisma.account.findMany({
      where: { userId },
      include: {
        holdings: true,
      },
    });

    interface AccountWithHoldings {
      balance: number;
      accountType: string;
      holdings: Array<{
        shares: number;
        currentPrice: number;
        averagePrice: number;
      }>;
    }

    let totalValue = 0;
    let totalCost = 0;
    const breakdown = {
      TFSA: { value: 0, cost: 0, count: 0 },
      RRSP: { value: 0, cost: 0, count: 0 },
      FHSA: { value: 0, cost: 0, count: 0 },
      'Non-Registered': { value: 0, cost: 0, count: 0 },
    };

    accounts.forEach((account: AccountWithHoldings) => {
      let accountValue = account.balance;
      let accountCost = account.balance; // Simplified - would need historical data for actual cost

      // Add holdings value
      account.holdings.forEach((holding: { shares: number; currentPrice: number; averagePrice: number }) => {
        const holdingValue = holding.shares * holding.currentPrice;
        const holdingCost = holding.shares * holding.averagePrice;
        
        accountValue += holdingValue;
        accountCost += holdingCost;
      });

      totalValue += accountValue;
      totalCost += accountCost;

      const accountType = account.accountType as keyof typeof breakdown;
      breakdown[accountType].value += accountValue;
      breakdown[accountType].cost += accountCost;
      breakdown[accountType].count += 1;
    });

    const totalGainLoss = totalValue - totalCost;
    const totalGainLossPercent = totalCost > 0 ? (totalGainLoss / totalCost) * 100 : 0;

   return res.status(200).json({
      success: true,
      data: {
        totalValue,
        totalCost,
        totalGainLoss,
        totalGainLossPercent,
        breakdown,
        accountCount: accounts.length,
      },
    });
  } catch (error) {
    console.error('Error calculating portfolio summary:', error);
   return res.status(500).json({
      success: false,
      error: 'Failed to calculate portfolio summary',
    });
  }
});

export = router;
