import api from './api';
import type {
  AdminPerson,
  AiConfiguration,
  ClinicalRelease,
  FeatureFlag,
  FeatureFlagChange,
  Features,
  IncidentCounts,
  IncidentDetail,
  IncidentInput,
  IncidentRow,
  IncidentSeverity,
  IncidentStatus,
  MonitoringOverview,
  MyIncident,
  MyTicket,
  MyTicketRow,
  QueueTicket,
  ServiceAlert,
  SecurityEvent,
  SecurityEventList,
  SettingsChange,
  TicketCounts,
  TicketDetail,
  TicketPriority,
} from '../../types/platform';

// Section 11: platform administration, support requests and safety incidents.

type Envelope<T> = { success: boolean; data: T };
type Params = Record<string, string | number | boolean | undefined>;
const clean = (params?: Params) =>
  params ? Object.fromEntries(Object.entries(params).filter(([, v]) => v !== undefined && v !== '' && v !== false)) : undefined;
const get = async <T>(url: string, params?: Params) => (await api.get<Envelope<T>>(url, { params: clean(params) })).data.data;
const post = async <T>(url: string, body?: unknown) => (await api.post<Envelope<T>>(url, body ?? {})).data.data;
const put = async <T>(url: string, body: unknown) => (await api.put<Envelope<T>>(url, body)).data.data;

/** What changing a protected setting needs: why, and the admin's own password. */
export interface Confirmation { reason: string; password?: string }

// ---- everyone ----
/** One feature of the catalogue as the apps see it (GET /features): on or off, and its price for this user. */
export interface CatalogueFeature {
  key: string;
  name: string;
  enabled: boolean;
  locked: boolean;
  price?: { amountRwf: number; basis: string; chargePoint?: string; priceStatus?: string; firstUseFree?: boolean; receivedBy: string } | null;
}
export const getFeatureCatalogue = () => get<CatalogueFeature[]>('/features');
/** Which features are on (from the catalogue). Missing keys count as on: the API refuses what is off anyway. */
export const getFeatures = async (): Promise<Features> => {
  const list = await getFeatureCatalogue();
  return Object.fromEntries((Array.isArray(list) ? list : []).map((f) => [f.key, f.enabled !== false])) as Features;
};

// ---- settings history ----
export const settingsHistory = () => get<SettingsChange[]>('/admin/settings/history');

// ---- AI configuration ----
export const aiConfiguration = () => get<AiConfiguration>('/admin/ai/configuration');
export const setAiCapability = (capability: string, body: { enabled: boolean } & Confirmation) =>
  put<AiConfiguration>(`/admin/ai/capabilities/${capability}`, body);

// ---- clinical content ----
export const clinicalReleases = () => get<ClinicalRelease>('/admin/clinical-content');

// ---- monitoring ----
export const monitoring = () => get<MonitoringOverview>('/admin/monitoring');
export const serviceAlerts = (status?: 'firing' | 'resolved') => get<ServiceAlert[]>('/admin/monitoring/alerts', { status, limit: 100 });
export const runChecks = () => post<{ opened: number; resolved: number; checks: number }>('/admin/monitoring/run');

// ---- security events (IN09) ----
export const securityEvents = (status?: 'open' | 'acknowledged') => get<SecurityEventList>('/admin/security-events', { status, limit: 200 });
export const runSecurityChecks = () => post<{ opened: number }>('/admin/security-events/run');
export const acknowledgeSecurityEvent = (eventId: string, note: string) => post<SecurityEvent>(`/admin/security-events/${eventId}/acknowledge`, { note });

// ---- feature flags ----
export const featureFlags = () => get<FeatureFlag[]>('/admin/feature-flags');
export const flagHistory = (key: string) => get<FeatureFlagChange[]>(`/admin/feature-flags/${key}/history`);
export const setFlag = (key: string, body: { enabled: boolean; audience?: string[] | null; expectedVersion?: number } & Confirmation) =>
  put<FeatureFlag>(`/admin/feature-flags/${key}`, body);
export const revertFlagChange = (changeId: string, body: Confirmation) => post<FeatureFlag>(`/admin/feature-flags/changes/${changeId}/revert`, body);

// ---- support: requesters ----
export const openTicket = (body: { subject: string; description: string; category: string }) => post<{ ticketId: string; number: number }>('/support/tickets', body);
export const myTickets = () => get<MyTicketRow[]>('/support/tickets');
export const myTicket = (ticketId: string) => get<MyTicket>(`/support/tickets/${ticketId}`);
export const replyToMyTicket = (ticketId: string, message: string) => post<MyTicket>(`/support/tickets/${ticketId}/replies`, { message });

// ---- support: admins ----
export const ticketCounts = () => get<TicketCounts>('/admin/support/counts');
export const ticketQueue = (params: { status?: string; unassigned?: boolean; mine?: boolean }) => get<QueueTicket[]>('/admin/support/tickets', params);
export const ticketDetail = (ticketId: string) => get<TicketDetail>(`/admin/support/tickets/${ticketId}`);
export const assignTicket = (ticketId: string, ownerUserId: string) => post<TicketDetail>(`/admin/support/tickets/${ticketId}/assign`, { ownerUserId });
export const setTicketPriority = (ticketId: string, priority: TicketPriority) => post<TicketDetail>(`/admin/support/tickets/${ticketId}/priority`, { priority });
export const supportMessage = (ticketId: string, body: { message: string; internal?: boolean; waitForRequester?: boolean }) =>
  post<TicketDetail>(`/admin/support/tickets/${ticketId}/messages`, body);
export const resolveTicket = (ticketId: string, body: { outcome: string; close?: boolean }) => post<TicketDetail>(`/admin/support/tickets/${ticketId}/resolve`, body);

// ---- incidents: reporters ----
export const reportIncident = (body: IncidentInput) => post<{ incidentId: string; number: number }>('/incidents', body);
export const myIncidents = () => get<MyIncident[]>('/incidents/mine');

// ---- incidents: admins ----
export const incidentCounts = () => get<IncidentCounts>('/admin/incidents/counts');
export const listIncidents = (params: { status?: string; severity?: string; mine?: boolean }) => get<IncidentRow[]>('/admin/incidents', params);
export const reportIncidentAsAdmin = (body: IncidentInput) => post<{ incidentId: string; number: number }>('/admin/incidents', body);
export const getIncident = (incidentId: string) => get<IncidentDetail>(`/admin/incidents/${incidentId}`);
export const assignIncident = (incidentId: string, body: { ownerUserId: string; note?: string }) => post<IncidentDetail>(`/admin/incidents/${incidentId}/assign`, body);
export const addIncidentNote = (incidentId: string, note: string) => post<IncidentDetail>(`/admin/incidents/${incidentId}/notes`, { note });
export const moveIncident = (
  incidentId: string,
  body: { to: IncidentStatus; note?: string; rootCause?: string; actions?: string; resolution?: string; severity?: IncidentSeverity },
) => post<IncidentDetail>(`/admin/incidents/${incidentId}/move`, body);

// ---- the people who can own tickets and incidents ----
type AdminUserRow = { userId: string; email: string; userType: string; accountStatus?: string; profile?: { firstName?: string | null; lastName?: string | null } | null };
export const platformAdmins = async (): Promise<AdminPerson[]> => {
  const load = async (userType: string) =>
    ((await api.get<{ users?: AdminUserRow[] }>('/admin/users', { params: { userType, limit: 100 } })).data.users ?? []);
  const rows = [...(await load('admin')), ...(await load('super_admin'))];
  return rows
    .filter((u) => (u.userType === 'admin' || u.userType === 'super_admin') && (!u.accountStatus || u.accountStatus === 'active'))
    .map((u) => ({
      userId: u.userId,
      email: u.email,
      userType: u.userType,
      name: [u.profile?.firstName, u.profile?.lastName].filter(Boolean).join(' ') || u.email,
    }));
};
