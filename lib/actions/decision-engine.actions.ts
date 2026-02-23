'use server';

import { connectToDatabase } from '@/database/mongoose';
import FinancialProfile from '@/database/models/financialProfile.model';
import MacroSnapshot from '@/database/models/macroSnapshot.model';
import { auth } from '@/lib/better-auth/auth';
import { headers } from 'next/headers';

export interface ProfileData {
    monthlyIncome: number;
    monthlyExpenses: number;
    savings: number;
    debt: number; // Represents monthly debt payments
}

export interface MacroData {
    defensiveMode: boolean;
}

export interface FinancialHealthResult {
    score: number;
    dti: number;
    emergencyMonths: number;
    defensiveMode: boolean;
}

/**
 * Calculates Debt-To-Income (DTI) ratio
 * DTI is monthly debt payments divided by gross monthly income
 */
export async function calculateDebtToIncomeRatio(profile: ProfileData): Promise<number> {
    if (profile.monthlyIncome <= 0) return 1; // 100% or more if no income
    return Number((profile.debt / profile.monthlyIncome).toFixed(4));
}

/**
 * Calculates how many months of expenses the savings can cover
 */
export async function calculateEmergencyFundMonths(profile: ProfileData): Promise<number> {
    if (profile.monthlyExpenses <= 0) return profile.savings > 0 ? 999 : 0;
    return Number((profile.savings / profile.monthlyExpenses).toFixed(2));
}

/**
 * Calculates Financial Health Score out of 100
 * Considers savings buffer, debt ratio, and macro defensiveMode
 */
export async function calculateFinancialHealthScore(
    profile: ProfileData,
    macro: MacroData
): Promise<FinancialHealthResult> {
    const dti = await calculateDebtToIncomeRatio(profile);
    const emergencyMonths = await calculateEmergencyFundMonths(profile);

    let score = 0;

    // 1. Savings Buffer Score (Max 50 points based on 6 months goal)
    const savingsScore = Math.min((emergencyMonths / 6) * 50, 50);
    score += savingsScore;

    // 2. Debt Ratio Score (Max 50 points based on DTI < 36% goal)
    // At 0% DTI, score is 50. At 36% DTI, score drops to 0. (assuming 0.36 max benchmark)
    const debtScore = Math.max((1 - (dti / 0.36)) * 50, 0);
    score += debtScore;

    score = Math.round(score);

    // 3. Macro Adjustment
    if (macro.defensiveMode) {
        // In defensive mode, economic conditions are harsh, subtract penalty or scale down
        // We apply a strict 20% penalty to the base score
        score = Math.round(score * 0.8);
    }

    // Ensure score is between 0 and 100
    score = Math.max(0, Math.min(100, score));

    return {
        score,
        dti,
        emergencyMonths,
        defensiveMode: macro.defensiveMode,
    };
}

/**
 * Simulates a large purchase impact on financial health score without saving to database
 */
export async function simulatePurchaseImpact(
    profile: ProfileData,
    purchaseAmount: number,
    macro: MacroData
): Promise<FinancialHealthResult> {
    // Deduct from savings first
    const remainingSavings = profile.savings - purchaseAmount;

    let newSavings = 0;
    let newDebtPayment = profile.debt;

    if (remainingSavings >= 0) {
        // Covered fully by savings
        newSavings = remainingSavings;
    } else {
        // Purchase exceeds savings, the remainder goes to debt
        const newDebtPrincipal = Math.abs(remainingSavings);

        // Rough estimate: assuming a 5% monthly payment requirement on the new debt
        newDebtPayment = profile.debt + (newDebtPrincipal * 0.05);
    }

    const simulatedProfile: ProfileData = {
        ...profile,
        savings: newSavings,
        debt: newDebtPayment,
    };

    return calculateFinancialHealthScore(simulatedProfile, macro);
}

export async function getFinancialDashboardData() {
    try {
        const mongoose = await connectToDatabase();
        if (process.env.NODE_ENV === "development") {
            console.log("Connected DB:", mongoose.connection.name);
        }

        const session = await auth.api.getSession({ headers: await headers() });
        const userEmail = session?.user?.email;
        const userId = session?.user?.id;

        if (process.env.NODE_ENV === "development") {
            console.log("Session User ID:", userId);
        }

        if (!userId) {
            throw new Error("User session not found");
        }

        if (process.env.NODE_ENV === "development") {
            const allProfiles = await FinancialProfile.find().lean();
            console.log("All Profiles:", allProfiles);
        }

        const profileDoc = await FinancialProfile.findOne({ userId }).lean();

        if (process.env.NODE_ENV === "development") {
            console.log("Filtered Profile:", profileDoc);
        }

        const macroDoc = await MacroSnapshot.findOne().sort({ createdAt: -1 }).lean();

        if (process.env.NODE_ENV === "development") {
            console.log("Macro Snapshot:", macroDoc);
        }

        // If no profile or no macro doc yet, return graceful fallback
        if (!profileDoc || !macroDoc) {
            return {
                health: {
                    score: 0,
                    dti: 0,
                    emergencyMonths: 0,
                    defensiveMode: false
                },
                profile: { riskTolerance: 'medium' },
                macro: { inflationRate: 0, interestRate: 0, marketVolatility: 0 },
                error: "Profile not found"
            };
        }

        const profile: ProfileData = {
            monthlyIncome: profileDoc.monthlyIncome,
            monthlyExpenses: profileDoc.monthlyExpenses,
            savings: profileDoc.savings,
            debt: profileDoc.debt,
        };

        const macro: MacroData = {
            defensiveMode: macroDoc.defensiveMode,
        };

        const healthResult = await calculateFinancialHealthScore(profile, macro);

        return {
            health: healthResult,
            profile: {
                riskTolerance: profileDoc.riskTolerance,
            },
            macro: {
                inflationRate: macroDoc.inflationRate,
                interestRate: macroDoc.interestRate,
                marketVolatility: macroDoc.marketVolatility,
            },
        };
    } catch (e) {
        console.error("Error fetching financial dashboard data:", e);
        return {
            health: {
                score: 0,
                dti: 0,
                emergencyMonths: 0,
                defensiveMode: false
            },
            profile: { riskTolerance: 'medium' },
            macro: { inflationRate: 0, interestRate: 0, marketVolatility: 0 },
            error: "Profile not found"
        };
    }
}
