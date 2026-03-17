import { Article } from '../models/Article';

export class KnowledgeBaseService {
    async searchArticles(query: string, category?: string, limit: number = 10) {
        try {
            // Simple keyword search implementation
            const searchRegex = new RegExp(query.split(/\s+/).join('|'), 'i');

            const filter: any = {
                status: 'published',
                $or: [
                    { title: searchRegex },
                    { body: searchRegex },
                    { tags: { $in: query.split(/\s+/).map(term => new RegExp(term, 'i')) } }
                ]
            };

            // Add category filter if provided
            if (category && category !== 'other') {
                filter.tags = { $in: [category] };
            }

            const articles = await Article.find(filter)
                .limit(limit)
                .sort({ updatedAt: -1 })
                .lean();

            return articles;
        } catch (error) {
            console.error('Error searching articles:', error);
            return [];
        }
    }
}