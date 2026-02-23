import { Document, Schema, model, models } from 'mongoose';

export interface IFinancialProfile extends Document {
    userId: string;
    monthlyIncome: number;
    monthlyExpenses: number;
    savings: number;
    debt: number;
    riskTolerance: string;
}

const FinancialProfileSchema = new Schema<IFinancialProfile>({
    userId: {
        type: String,
        ref: 'User',
        required: true,
        index: true,
    },
    monthlyIncome: {
        type: Number,
        required: true,
        default: 0,
    },
    monthlyExpenses: {
        type: Number,
        required: true,
        default: 0,
    },
    savings: {
        type: Number,
        required: true,
        default: 0,
    },
    debt: {
        type: Number,
        required: true,
        default: 0,
    },
    riskTolerance: {
        type: String,
        required: true,
        default: 'medium',
    }
});

const FinancialProfile = models?.FinancialProfile || model<IFinancialProfile>('FinancialProfile', FinancialProfileSchema);

export default FinancialProfile;
