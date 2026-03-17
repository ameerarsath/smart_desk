import mongoose, { Document, Schema } from 'mongoose';

export interface IArticle extends Document {
    title: string;
    body: string;
    tags: string[];
    status: 'draft' | 'published';
    createdAt: Date;
    updatedAt: Date;
}

const articleSchema = new Schema<IArticle>({
    title: { type: String, required: true, trim: true },
    body: { type: String, required: true },
    tags: [{ type: String, trim: true, lowercase: true }],
    status: { type: String, enum: ['draft', 'published'], default: 'draft' },
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now }
});

articleSchema.index({ title: 'text', body: 'text' });
articleSchema.index({ status: 1 });
articleSchema.index({ tags: 1 });

articleSchema.pre('save', function (next) {
    this.updatedAt = new Date();
    next();
});

export const Article = mongoose.model<IArticle>('Article', articleSchema);