import mongoose, { Document, Schema } from 'mongoose';

export interface IConfig extends Document {
    autoCloseEnabled: boolean;
    confidenceThreshold: number;
    slaHours: number;
    createdAt: Date;
    updatedAt: Date;
}

const configSchema = new Schema<IConfig>({
    autoCloseEnabled: { type: Boolean, default: true },
    confidenceThreshold: { type: Number, default: 0.78, min: 0, max: 1 },
    slaHours: { type: Number, default: 24, min: 1 },
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now }
});

configSchema.pre('save', function (next) {
    this.updatedAt = new Date();
    next();
});

export const Config = mongoose.model<IConfig>('Config', configSchema);