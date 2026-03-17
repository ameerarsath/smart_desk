import mongoose, { Document, Schema } from 'mongoose';

export interface IAgentSuggestion extends Document {
    ticketId: mongoose.Types.ObjectId;
    predictedCategory: 'billing' | 'tech' | 'shipping' | 'other';
    articleIds: mongoose.Types.ObjectId[];
    draftReply: string;
    confidence: number;
    autoClosed: boolean;
    modelInfo: {
        provider: string;
        model: string;
        promptVersion: string;
        latencyMs: number;
    };
    createdAt: Date;
}

const agentSuggestionSchema = new Schema<IAgentSuggestion>({
    ticketId: { type: Schema.Types.ObjectId, ref: 'Ticket', required: true },
    predictedCategory: {
        type: String,
        enum: ['billing', 'tech', 'shipping', 'other'],
        required: true
    },
    articleIds: [{ type: Schema.Types.ObjectId, ref: 'Article' }],
    draftReply: { type: String, required: true },
    confidence: { type: Number, required: true, min: 0, max: 1 },
    autoClosed: { type: Boolean, default: false },
    modelInfo: {
        provider: { type: String, required: true },
        model: { type: String, required: true },
        promptVersion: { type: String, required: true },
        latencyMs: { type: Number, required: true }
    },
    createdAt: { type: Date, default: Date.now }
});

agentSuggestionSchema.index({ ticketId: 1 });

export const AgentSuggestion = mongoose.model<IAgentSuggestion>('AgentSuggestion', agentSuggestionSchema);
