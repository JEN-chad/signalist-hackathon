import { Document, Schema, model, models } from 'mongoose';

export interface IMacroSnapshot extends Document {
    inflationRate: number;
    interestRate: number;
    marketVolatility: number;
    gdpTrend: number;
    defensiveMode: boolean;
    createdAt: Date;
}

const MacroSnapshotSchema = new Schema<IMacroSnapshot>({
    inflationRate: {
        type: Number,
        required: true,
        default: 0,
    },
    interestRate: {
        type: Number,
        required: true,
        default: 0,
    },
    marketVolatility: {
        type: Number,
        required: true,
        default: 0,
    },
    gdpTrend: {
        type: Number,
        required: true,
        default: 0,
    },
    defensiveMode: {
        type: Boolean,
        required: true,
        default: false,
    },
    createdAt: {
        type: Date,
        default: Date.now,
    },
});

const MacroSnapshot = models?.MacroSnapshot || model<IMacroSnapshot>('MacroSnapshot', MacroSnapshotSchema);

export default MacroSnapshot;
