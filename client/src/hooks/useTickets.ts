import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ticketService } from '../services/ticket.service';
import type { TicketData, ReplyData } from "@/schema/validations"

const ticketKeys = {
    all: ['tickets'] as const,
    lists: () => [...ticketKeys.all, 'list'] as const,
    list: (filters: Record<string, any>) => [...ticketKeys.lists(), filters] as const,
    details: () => [...ticketKeys.all, 'detail'] as const,
    detail: (id: string) => [...ticketKeys.details(), id] as const,
};

/**
 * @description Fetches a list of tickets with optional filters.
 * @param filters - Optional query params for filtering.
 */
export const useTickets = (filters: Record<string, any> = {}) => {
    return useQuery({
        queryKey: ticketKeys.list(filters),
        queryFn: () => ticketService.getTickets(filters),
    });
};

/**
 * @description Fetches a single ticket by its ID.
 * @param id - The ID of the ticket.
 */
export const useTicket = (id: string) => {
    return useQuery({
        queryKey: ticketKeys.detail(id),
        queryFn: () => ticketService.getTicketById(id),
        enabled: !!id,
    });
};

/**
 * @description Provides mutations for ticket actions.
 */
export const useTicketMutations = () => {
    const queryClient = useQueryClient();

    const createTicket = useMutation({
        mutationFn: (ticketData: TicketData) => ticketService.createTicket(ticketData),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ticketKeys.lists() });
        },
    });

    const addReply = useMutation({
        mutationFn: ({ id, replyData }: { id: string; replyData: ReplyData }) =>
            ticketService.addReply(id, replyData),
        onSuccess: (_, { id }) => {
            // When a reply is added, the ticket details have changed.
            queryClient.invalidateQueries({ queryKey: ticketKeys.detail(id) });
        },
    });

    const assignTicket = useMutation({
        mutationFn: ({ id, assigneeId }: { id: string; assigneeId: string }) =>
            ticketService.assignTicket(id, assigneeId),
        onSuccess: (_, { id }) => {
            queryClient.invalidateQueries({ queryKey: ticketKeys.detail(id) });
            queryClient.invalidateQueries({ queryKey: ticketKeys.lists() });
        },
    });

    return { createTicket, addReply, assignTicket };
};
