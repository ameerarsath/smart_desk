import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { adminService } from '../services/admin.service';
import { agentService } from '../services/agent.service';
import { type Config } from '@/types';

// Query Keys Factory
const adminKeys = {
  config: ['config'] as const,
  auditLogs: (ticketId: string) => ['auditLogs', ticketId] as const,
  agentSuggestion: (ticketId: string) => ['agentSuggestion', ticketId] as const,
};

// --- Config Hooks ---

/**
 * @description Fetches the application configuration.
 */
export const useConfig = () => {
  return useQuery({
    queryKey: adminKeys.config,
    queryFn: adminService.getConfig,
  });
};

/**
 * @description Provides a mutation for updating the app configuration.
 */
export const useUpdateConfig = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (configData: Partial<Config>) => adminService.updateConfig(configData),
    onSuccess: () => {
      // Invalidate the config query to refetch the latest settings
      queryClient.invalidateQueries({ queryKey: adminKeys.config });
    },
  });
};

// --- Audit Log Hook ---

/**
 * @description Fetches audit logs for a specific ticket.
 * @param ticketId - The ID of the ticket.
 */
export const useAuditLogs = (ticketId: string) => {
  return useQuery({
    queryKey: adminKeys.auditLogs(ticketId),
    queryFn: () => adminService.getAuditLogs(ticketId),
    enabled: !!ticketId,
  });
};

// --- Agent Hooks ---

/**
 * @description Fetches an AI suggestion for a ticket.
 * @param ticketId - The ID of the ticket.
 */
export const useAgentSuggestion = (ticketId: string) => {
  return useQuery({
    queryKey: adminKeys.agentSuggestion(ticketId),
    queryFn: () => agentService.getSuggestion(ticketId),
    enabled: !!ticketId,
  });
};

/**
 * @description Provides a mutation for manually triggering the triage process.
 */
export const useTriggerTriage = () => {
  // This mutation doesn't need to invalidate any queries by default,
  // but you could add invalidation if it affects other data.
  return useMutation({
    mutationFn: (ticketId: string) => agentService.triggerTriage(ticketId),
  });
};