import mongoose, { Document, Schema } from 'mongoose';

export interface ITicket extends Document {
    title: string;
    description: string;
    category: 'billing' | 'tech' | 'shipping' | 'other';
    status: 'open' | 'triaged' | 'waiting_human' | 'resolved' | 'closed';
    createdBy: mongoose.Types.ObjectId;
    assignee?: mongoose.Types.ObjectId;
    agentSuggestionId?: mongoose.Types.ObjectId;
    replies: Array<{
        _id: mongoose.Types.ObjectId;
        content: string;
        author: mongoose.Types.ObjectId;
        authorType: 'user' | 'agent' | 'system';
        createdAt: Date;
    }>;
    createdAt: Date;
    updatedAt: Date;
}

const replySchema = new Schema({
    content: { type: String, required: true },
    author: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    authorType: { type: String, enum: ['user', 'agent', 'system'], required: true },
    createdAt: { type: Date, default: Date.now }
});

const ticketSchema = new Schema<ITicket>({
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    category: { type: String, enum: ['billing', 'tech', 'shipping', 'other'], default: 'other' },
    status: {
        type: String,
        enum: ['open', 'triaged', 'waiting_human', 'resolved', 'closed'],
        default: 'open'
    },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    assignee: { type: Schema.Types.ObjectId, ref: 'User' },
    agentSuggestionId: { type: Schema.Types.ObjectId, ref: 'AgentSuggestion' },
    replies: [replySchema],
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now }
});

ticketSchema.index({ createdBy: 1, status: 1 });
ticketSchema.index({ assignee: 1, status: 1 });
ticketSchema.index({ status: 1, createdAt: -1 });

ticketSchema.pre('save', function (next) {
    this.updatedAt = new Date();
    next();
});

export const Ticket = mongoose.model<ITicket>('Ticket', ticketSchema);