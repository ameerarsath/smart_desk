import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { kbService } from '../services/kb.service';
import type { ArticleData } from '@/schema/validations';

const kbKeys = {
    all: ['articles'] as const,
    lists: () => [...kbKeys.all, 'list'] as const,
    list: (filters: Record<string, any>) => [...kbKeys.lists(), filters] as const,
    details: () => [...kbKeys.all, 'detail'] as const,
    detail: (id: string) => [...kbKeys.details(), id] as const,
};

/**
 * @description Fetches a paginated/filtered list of articles.
 * @param filters - Optional query params for filtering.
 */
export const useArticles = (filters: Record<string, any> = {}) => {
    return useQuery({
        queryKey: kbKeys.list(filters),
        queryFn: () => kbService.getArticles(filters),
    });
};

/**
 * @description Fetches a single article by its ID.
 * @param id - The ID of the article.
 */
export const useArticle = (id: string) => {
    return useQuery({
        queryKey: kbKeys.detail(id),
        queryFn: () => kbService.getArticleById(id),
        enabled: !!id, // Only run the query if the id is not null/undefined
    });
};

/**
 * @description Provides mutations for creating, updating, and deleting articles.
 */
export const useArticleMutations = () => {
    const queryClient = useQueryClient();

    const createArticle = useMutation({
        mutationFn: (articleData: ArticleData) => kbService.createArticle(articleData),
        onSuccess: () => {
            // Invalidate the articles list to refetch with the new article
            queryClient.invalidateQueries({ queryKey: kbKeys.lists() });
        },
    });

    const updateArticle = useMutation({
        mutationFn: ({ id, articleData }: { id: string; articleData: ArticleData }) =>
            kbService.updateArticle(id, articleData),
        onSuccess: (_, { id }) => {
            // Invalidate the specific article and the list
            queryClient.invalidateQueries({ queryKey: kbKeys.detail(id) });
            queryClient.invalidateQueries({ queryKey: kbKeys.lists() });
        },
    });

    const deleteArticle = useMutation({
        mutationFn: (id: string) => kbService.deleteArticle(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: kbKeys.lists() });
        },
    });

    return { createArticle, updateArticle, deleteArticle };
};
