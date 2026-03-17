import api from '@/lib/axiosIntance';
import { AGENT_SUGGESTION_ROUTE, AGENT_TRIAGE_ROUTE } from '../constants/apiRoutes';
import type { AgentSuggestion } from '../types'; // Assuming types

export const agentService = {
    /**
     * Gets an AI-powered suggestion for a ticket.
     */
    getSuggestion: async (ticketId: string): Promise<AgentSuggestion> => {
        const { data } = await api.get(AGENT_SUGGESTION_ROUTE(ticketId));
        return data;
    },

    /**
     * Manually triggers the triage process for a ticket.
     */
    triggerTriage: async (ticketId: string): Promise<{ message: string; traceId: string }> => {
        const { data } = await api.post(AGENT_TRIAGE_ROUTE, { ticketId });
        return data;
    },
};