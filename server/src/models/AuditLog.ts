import mongoose, { Document, Schema } from 'mongoose';

export interface IAuditLog extends Document {
    ticketId: mongoose.Types.ObjectId;
    traceId: string;
    actor: 'system' | 'agent' | 'user';
    action: string;
    meta: Record<string, any>;
    timestamp: Date;
}

const auditLogSchema = new Schema<IAuditLog>({
    ticketId: { type: Schema.Types.ObjectId, ref: 'Ticket', required: true },
    traceId: { type: String, required: true },
    actor: { type: String, enum: ['system', 'agent', 'user'], required: true },
    action: { type: String, required: true },
    meta: { type: Schema.Types.Mixed, default: {} },
    timestamp: { type: Date, default: Date.now }
});

auditLogSchema.index({ ticketId: 1, timestamp: 1 });
auditLogSchema.index({ traceId: 1 });

export const AuditLog = mongoose.model<IAuditLog>('AuditLog', auditLogSchema);