import { z } from 'zod';

export const registerSchema = z.object({
    name: z.string().min(2).max(50),
    email: z.email(),
    password: z.string().min(8).max(100),
    role: z.enum(['admin', 'agent', 'user']).optional()
});

export const loginSchema = z.object({
    email: z.string().email(),
    password: z.string().min(1)
});

export const articleSchema = z.object({
    title: z.string().min(1).max(200),
    body: z.string().min(1),
    tags: z.array(z.string().min(1).max(50)).default([]),
    status: z.enum(['draft', 'published']).default('draft')
});

export const ticketSchema = z.object({
    title: z.string().min(1).max(200),
    description: z.string().min(1),
    category: z.enum(['billing', 'tech', 'shipping', 'other']).optional()
});

export const replySchema = z.object({
    content: z.string().min(1)
});

export const configSchema = z.object({
    autoCloseEnabled: z.boolean(),
    confidenceThreshold: z.number().min(0).max(1),
    slaHours: z.number().min(1)
});