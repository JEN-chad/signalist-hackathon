'use server';

import { connectToDatabase } from '@/database/mongoose';
import FinancialProfile from '@/database/models/financialProfile.model';
import MacroSnapshot from '@/database/models/macroSnapshot.model';
import { auth } from '@/lib/better-auth/auth';
import { headers } from 'next/headers';
import { revalidatePath } from 'next/cache';

export async function saveFinancialProfile(formData: FormData) {
    try {
        const mongoose = await connectToDatabase();
        const db = mongoose.connection.db;
        if (!db) throw new Error("Mongoose connection failed");

        const session = await auth.api.getSession({ headers: await headers() });
        const userEmail = session?.user?.email;
        if (!userEmail) throw new Error("Unauthorized");

        const user = await db.collection("user").findOne<{ _id?: unknown; id?: string }>({ email: userEmail });
        if (!user) throw new Error("User not found");

        const userId = (user.id as string) || String(user._id || '');
        if (!userId) throw new Error("User ID not found");

        const monthlyIncome = Number(formData.get('monthlyIncome')) || 0;
        const monthlyExpenses = Number(formData.get('monthlyExpenses')) || 0;
        const savings = Number(formData.get('savings')) || 0;
        const debt = Number(formData.get('debt')) || 0;
        const riskTolerance = formData.get('riskTolerance') as string || 'medium';

        await FinancialProfile.findOneAndUpdate(
            { userId },
            {
                monthlyIncome,
                monthlyExpenses,
                savings,
                debt,
                riskTolerance
            },
            { upsert: true, new: true }
        );

        revalidatePath('/dashboard');
        revalidatePath('/finance-setup');

        return { success: true };
    } catch (error) {
        console.error("Error saving financial profile:", error);
        return { success: false, error: "Failed to save financial profile" };
    }
}

export async function saveMacroSnapshot(formData: FormData) {
    try {
        await connectToDatabase();

        const session = await auth.api.getSession({ headers: await headers() });
        if (!session?.user) throw new Error("Unauthorized");

        // The prompt asks to allow toggling defensiveMode
        // We also need to supply the other required macro fields
        const inflationRate = Number(formData.get('inflationRate')) || 0;
        const interestRate = Number(formData.get('interestRate')) || 0;
        const marketVolatility = Number(formData.get('marketVolatility')) || 0;
        const gdpTrend = Number(formData.get('gdpTrend')) || 0;
        const defensiveMode = formData.get('defensiveMode') === 'on';

        // Always create a new snapshot as it's a timeseries log
        await MacroSnapshot.create({
            inflationRate,
            interestRate,
            marketVolatility,
            gdpTrend,
            defensiveMode
        });

        revalidatePath('/dashboard');
        revalidatePath('/finance-setup');

        return { success: true };
    } catch (error) {
        console.error("Error saving macro snapshot:", error);
        return { success: false, error: "Failed to save macro snapshot" };
    }
}
