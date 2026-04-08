import api, { setAuthToken } from '../api';

async function handleAuth() {
    let token: string | undefined | null = null;
    if (typeof window === 'undefined') {
        const cookieStore = await import('next/headers').then(mod => mod.cookies());
        token = cookieStore.get('authToken')?.value;
    } else {
        token = localStorage.getItem('authToken');
    }
    if (token) setAuthToken(token);
}

// ─── Types ────────────────────────────────────────────────────────────────────

export type QBODataType = 'customers' | 'vendors' | 'employees';

export type QBORole = 'Customer' | 'Vendor' | 'Contractor';

export interface QBORecord {
    qbo_id:           string;
    name:             string;
    company_name:     string;
    email:            string;
    phone:            string;
    address:          string;
    country:          string;
    state:            string;
    active:           boolean;
    qbo_type:         QBODataType;
    assigned_role:    QBORole;
    is_duplicate:     boolean;
    duplicate_source: 'customer' | 'vendor' | null;
    // Revenue and expense metrics for the last 90 days (returned by backend).
    // revenue_90d is only populated for customers; expenses_90d for vendors/employees.
    revenue_90d?:     number | null;
    expenses_90d?:    number | null;
}

export interface SyncResult {
    saved:           { name: string; email: string; role: string }[];
    skipped:         { name: string; email: string; reason: string }[];
    errors:          { name: string; email: string; error: string }[];
    groups_created?: { name: string; member_count: number }[];
}

export interface ContactGroup {
    id:          string;
    name:        string;
    description: string;
    created_at?: string;
    updated_at?: string;
}

export interface ImportGroupPayload {
    name:            string;
    description?:    string;
    contact_qbo_ids: string[];
}

// ─── Connection ───────────────────────────────────────────────────────────────

export async function getQBOConnectionStatus(companyid: string) {
    await handleAuth();
    const response = await api.get('/qbo/auth/status', { params: { companyid } });
    return response.data as { status: number; data: { connected: boolean; realm_id: string | null } };
}

export async function getQBOConnectUrl(companyid: string): Promise<string> {
    await handleAuth();
    const response = await api.get('/qbo/auth/connect', { params: { companyid } });
    return response.data.data.url as string;
}

export async function disconnectQBO(companyid: string) {
    await handleAuth();
    const response = await api.delete('/qbo/auth/disconnect', { params: { companyid } });
    return response.data;
}

// ─── Fetch Preview (single type) ─────────────────────────────────────────────

export async function fetchQBOPreview(companyid: string, dataType: QBODataType): Promise<QBORecord[]> {
    await handleAuth();
    const response = await api.get('/qbo/fetch', { params: { companyid, dataType } });
    return response.data.data as QBORecord[];
}

/** Fetch all contact types (customers, vendors, employees) in parallel and merge. */
export async function fetchAllQBOContacts(companyid: string): Promise<QBORecord[]> {
    await handleAuth();
    const [customers, vendors, employees] = await Promise.all([
        api.get<{ data: QBORecord[] }>('/qbo/fetch', { params: { companyid, dataType: 'customers' } }),
        api.get<{ data: QBORecord[] }>('/qbo/fetch', { params: { companyid, dataType: 'vendors' } }),
        api.get<{ data: QBORecord[] }>('/qbo/fetch', { params: { companyid, dataType: 'employees' } }),
    ]);
    return [
        ...customers.data.data,
        ...vendors.data.data,
        ...employees.data.data,
    ];
}

// ─── Sync ─────────────────────────────────────────────────────────────────────

export async function syncQBORecords(
    companyid: string,
    records: QBORecord[],
    groups?: ImportGroupPayload[],
): Promise<SyncResult> {
    await handleAuth();
    const response = await api.post('/qbo/sync', { companyid, records, groups });
    return response.data.data as SyncResult;
}

// ─── Contact Groups ───────────────────────────────────────────────────────────

export async function listContactGroups(companyid: string): Promise<ContactGroup[]> {
    await handleAuth();
    const response = await api.get('/api/contact-groups', { params: { companyid } });
    return response.data.data as ContactGroup[];
}

export async function createContactGroup(data: {
    name: string;
    description?: string;
    companyid: string;
}): Promise<ContactGroup> {
    await handleAuth();
    const response = await api.post('/api/contact-groups', data);
    return response.data.data as ContactGroup;
}

export async function updateContactGroup(
    groupId: string,
    data: { name?: string; description?: string },
): Promise<ContactGroup> {
    await handleAuth();
    const response = await api.put(`/api/contact-groups/${groupId}`, data);
    return response.data.data as ContactGroup;
}

export async function deleteContactGroup(groupId: string): Promise<void> {
    await handleAuth();
    await api.delete(`/api/contact-groups/${groupId}`);
}

export async function addContactGroupMembers(groupId: string, contactIds: string[]): Promise<void> {
    await handleAuth();
    await api.post(`/api/contact-groups/${groupId}/members`, { contact_ids: contactIds });
}

export async function removeContactGroupMember(groupId: string, contactId: string): Promise<void> {
    await handleAuth();
    await api.delete(`/api/contact-groups/${groupId}/members/${contactId}`);
}
