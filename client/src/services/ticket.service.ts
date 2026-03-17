import type { ReplyData, TicketData } from './../schema/validations';
import api from '@/lib/axiosIntance';
import {
    TICKETS_BASE_ROUTE,
    TICKET_BY_ID_ROUTE,
    TICKET_REPLY_ROUTE,
    TICKET_ASSIGN_ROUTE,
} from '../constants/apiRoutes';
import type { Ticket } from '../types'; // Assuming types

export const ticketService = {
    /**
     * Fetches tickets with optional query parameters.
     * @param params - Optional query params for filtering (e.g., { status: 'open' }).
     */
    getTickets: async (params?: Record<string, any>): Promise<Ticket[]> => {
        const { data } = await api.get(TICKETS_BASE_ROUTE, { params });
        return data;
    },

    /**
     * Fetches a single ticket by its ID.
     */
    getTicketById: async (id: string): Promise<Ticket> => {
        const { data } = await api.get(TICKET_BY_ID_ROUTE(id));
        return data;
    },

    /**
     * Creates a new ticket.
     */
    createTicket: async (ticketData: TicketData): Promise<Ticket> => {
        const { data } = await api.post(TICKETS_BASE_ROUTE, ticketData);
        return data;
    },

    /**
     * Adds a reply to a ticket.
     */
    addReply: async (id: string, replyData: ReplyData): Promise<Ticket> => {
        const { data } = await api.post(TICKET_REPLY_ROUTE(id), replyData);
        return data;
    },

    /**
     * Assigns a ticket to an agent.
     */
    assignTicket: async (id: string, assigneeId: string): Promise<Ticket> => {
        const { data } = await api.post(TICKET_ASSIGN_ROUTE(id), { assigneeId });
        return data;
    },
};
