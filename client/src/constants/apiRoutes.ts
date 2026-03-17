// Auth
export const REGISTER_ROUTE = '/auth/register';
export const LOGIN_ROUTE = '/auth/login';

// Knowledge Base (KB)
export const KB_BASE_ROUTE = '/kb';
export const KB_BY_ID_ROUTE = (id: string) => `/kb/${id}`;

// Tickets
export const TICKETS_BASE_ROUTE = '/tickets';
export const TICKET_BY_ID_ROUTE = (id: string) => `/tickets/${id}`;
export const TICKET_REPLY_ROUTE = (id: string) => `/tickets/${id}/reply`;
export const TICKET_ASSIGN_ROUTE = (id: string) => `/tickets/${id}/assign`;

// Agent
export const AGENT_SUGGESTION_ROUTE = (ticketId: string) => `/agent/suggestion/${ticketId}`;
export const AGENT_TRIAGE_ROUTE = '/agent/triage';

// Admin (Config & Audit)
export const CONFIG_ROUTE = '/config';
export const AUDIT_LOGS_ROUTE = (ticketId: string) => `/audit/tickets/${ticketId}`;