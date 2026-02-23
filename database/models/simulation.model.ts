import { Document, Schema, model, models } from 'mongoose';

export interface ISimulation extends Document {
    userId: string;
    purchaseAmount: number;
    predictedScoreAfterPurchase: number;
    dtiAfterPurchase: number;
    emergencyFundMonthsAfterPurchase: number;
    createdAt: Date;
}

const SimulationSchema = new Schema<ISimulation>({
    userId: {
        type: String,
        ref: 'User',
        required: true,
        index: true,
    },
    purchaseAmount: {
        type: Number,
        required: true,
    },
    predictedScoreAfterPurchase: {
        type: Number,
        required: true,
    },
    dtiAfterPurchase: {
        type: Number,
        required: true,
    },
    emergencyFundMonthsAfterPurchase: {
        type: Number,
        required: true,
    },
    createdAt: {
        type: Date,
        default: Date.now,
    },
});

const Simulation = models?.Simulation || model<ISimulation>('Simulation', SimulationSchema);

export default Simulation;
