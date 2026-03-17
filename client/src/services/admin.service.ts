import api from '@/lib/axiosIntance';
import { CONFIG_ROUTE, AUDIT_LOGS_ROUTE } from '../constants/apiRoutes';
import type { Config, AuditLog } from '../types'; // Assuming types

export const adminService = {
    /**
     * Fetches the application configuration.
     */
    getConfig: async (): Promise<Config> => {
        const { data } = await api.get(CONFIG_ROUTE);
        return data;
    },

    /**
     * Updates the application configuration.
     */
    updateConfig: async (configData: Partial<Config>): Promise<Config> => {
        const { data } = await api.put(CONFIG_ROUTE, configData);
        return data;
    },

    /**
     * Fetches the audit logs for a specific ticket.
     */
    getAuditLogs: async (ticketId: string): Promise<AuditLog[]> => {
        const { data } = await api.get(AUDIT_LOGS_ROUTE(ticketId));
        return data;
    },
};