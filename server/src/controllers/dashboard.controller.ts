import { Request, Response, NextFunction } from 'express';
import { Ticket } from '../models/Ticket';
import { Article } from '../models/Article';
import mongoose from 'mongoose';

/**
 * @description Admin dashboard analytics controller.
 * @route GET /api/dashboard/analytics
 */
export const getDashboardAnalytics = async (req: Request, res: Response, next: NextFunction) => {
    try {
        // 1. Open Tickets (status: open)
        const openTicketsCount = await Ticket.countDocuments({ status: 'open' });

        // 2. Tickets awaiting attention (status: waiting_human or triaged)
        const awaitingStatuses = ['waiting_human', 'triaged'];
        const awaitingTicketsCount = await Ticket.countDocuments({ status: { $in: awaitingStatuses } });

        // 2a. Awaiting attention delta from yesterday
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        const awaitingTicketsYesterday = await Ticket.countDocuments({
            status: { $in: awaitingStatuses },
            updatedAt: { $lte: yesterday }
        });
        const awaitingDelta = awaitingTicketsCount - awaitingTicketsYesterday;

        // 3. Tickets resolved today (status: resolved, updatedAt: today)
        const startOfToday = new Date();
        startOfToday.setHours(0, 0, 0, 0);
        const resolvedTodayCount = await Ticket.countDocuments({
            status: 'resolved',
            updatedAt: { $gte: startOfToday }
        });

        // 4. Tickets resolved in last 24h (for % change)
        const now = new Date();
        const last24h = new Date(now.getTime() - 24 * 60 * 60 * 1000);
        const resolvedLast24h = await Ticket.countDocuments({
            status: 'resolved',
            updatedAt: { $gte: last24h }
        });

        // 4a. Tickets resolved in previous 24h window (24-48h ago)
        const prev24hStart = new Date(now.getTime() - 48 * 60 * 60 * 1000);
        const prev24hEnd = last24h;
        const resolvedPrev24h = await Ticket.countDocuments({
            status: 'resolved',
            updatedAt: { $gte: prev24hStart, $lt: prev24hEnd }
        });

        let resolvedPercentChange = null;
        if (resolvedPrev24h > 0) {
            resolvedPercentChange = ((resolvedLast24h - resolvedPrev24h) / resolvedPrev24h) * 100;
        } else if (resolvedLast24h > 0) {
            resolvedPercentChange = 100;
        } else {
            resolvedPercentChange = 0;
        }

        // 5. Urgent Issues (high priority tickets)
        // If you have a priority field, otherwise filter by label or similar
        const urgentTicketsCount = await Ticket.countDocuments({ priority: 'high' });

        // 6. KB Articles (published)
        const publishedArticlesCount = await Article.countDocuments({ status: 'published' });

        // 6a. KB Articles published this week
        const startOfWeek = new Date();
        const day = startOfWeek.getDay();
        const diff = startOfWeek.getDate() - day + (day === 0 ? -6 : 1); // adjust when day is sunday
        startOfWeek.setDate(diff);
        startOfWeek.setHours(0, 0, 0, 0);
        const articlesThisWeek = await Article.countDocuments({
            status: 'published',
            updatedAt: { $gte: startOfWeek }
        });

        // 7. Recent tickets (last 5)
        const recentTickets = await Ticket.find({})
            .sort({ createdAt: -1 })
            .limit(5)
            .select('_id title status createdAt priority category')
            .populate('createdBy', 'name email');

        res.json({
            openTickets: openTicketsCount,
            awaitingTickets: {
                count: awaitingTicketsCount,
                deltaFromYesterday: awaitingDelta
            },
            resolvedToday: resolvedTodayCount,
            resolvedLast24h: {
                count: resolvedLast24h,
                percentChangeFromPrev24h: Math.round(resolvedPercentChange)
            },
            urgentIssues: urgentTicketsCount,
            kbArticles: {
                published: publishedArticlesCount,
                publishedThisWeek: articlesThisWeek
            },
            recentTickets
        });
    } catch (err) {
        next(err);
    }
};
