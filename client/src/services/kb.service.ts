import api from '@/lib/axiosIntance';
import { KB_BASE_ROUTE, KB_BY_ID_ROUTE } from '../constants/apiRoutes';
import type { Article } from '../types'; // Assuming types
import type { ArticleData } from '@/schema/validations';

export const kbService = {
    /**
     * Fetches articles with optional query parameters.
     * @param params - Optional query params for filtering (e.g., { status: 'published' }).
     */
    getArticles: async (params?: Record<string, any>): Promise<Article[]> => {
        const { data } = await api.get(KB_BASE_ROUTE, { params });
        return data;
    },

    /**
     * Fetches a single article by its ID.
     */
    getArticleById: async (id: string): Promise<Article> => {
        const { data } = await api.get(KB_BY_ID_ROUTE(id));
        return data;
    },

    /**
     * Creates a new article. (Admin only)
     */
    createArticle: async (articleData: ArticleData): Promise<Article> => {
        const { data } = await api.post(KB_BASE_ROUTE, articleData);
        return data;
    },

    /**
     * Updates an existing article. (Admin only)
     */
    updateArticle: async (id: string, articleData: ArticleData): Promise<Article> => {
        const { data } = await api.put(KB_BY_ID_ROUTE(id), articleData);
        return data;
    },

    /**
     * Deletes an article. (Admin only)
     */
    deleteArticle: async (id: string): Promise<void> => {
        await api.delete(KB_BY_ID_ROUTE(id));
    },
};