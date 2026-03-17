import { z } from 'zod';

export const registerSchema = z.object({
    name: z.string().min(2).max(50),
    email: z.email(),
    password: z.string().min(8).max(100),
    role: z.enum(['admin', 'agent', 'user']).optional()
});
export type RegisterCredentials = z.infer<typeof registerSchema>

export const loginSchema = z.object({
    email: z.email(),
    password: z.string().min(1)
});

export type LoginCredentials = z.infer<typeof loginSchema>

export const articleSchema = z.object({
    title: z.string().min(1).max(200),
    body: z.string().min(1),
    tags: z.array(z.string().min(1).max(50)).default([]),
    status: z.enum(['draft', 'published']).default('draft')
});

export type ArticleData = z.infer<typeof articleSchema>;

export const ticketSchema = z.object({
    title: z.string().min(1).max(200),
    description: z.string().min(1),
    category: z.enum(['billing', 'tech', 'shipping', 'other']).optional()
});

export type TicketData = z.infer<typeof ticketSchema>

export const replySchema = z.object({
    content: z.string().min(1)
});

export type ReplyData = z.infer<typeof replySchema>

export const configSchema = z.object({
    autoCloseEnabled: z.boolean(),
    confidenceThreshold: z.number().min(0).max(1),
    slaHours: z.number().min(1)
});

export type ConfigData = z.infer<typeof configSchema>

