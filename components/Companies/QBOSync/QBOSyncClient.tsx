'use client';

import React, { useState, useCallback, useMemo } from 'react';
import toast from 'react-hot-toast';
import CompanyMenu from '../CompanyMenu';
import {
    QBODataType,
    QBORecord,
    QBORole,
    SyncResult,
    ImportGroupPayload,
    getQBOConnectUrl,
    disconnectQBO,
    fetchAllQBOContacts,
    syncQBORecords,
} from '@/lib/data/qbo';

// ─── Types ────────────────────────────────────────────────────────────────────

type Step       = 'connect' | 'preview' | 'result';
type FilterType = 'all' | 'new' | 'duplicates' | 'customers' | 'vendors' | 'employees';
type SortColumn = 'name' | 'email' | 'qbo_type' | 'revenue_90d' | 'expenses_90d' | 'status';

interface QBOSyncClientProps {
    companyId:   string;
    isConnected: boolean;
}

interface ImportGroup {
    localId:      string;
    name:         string;
    description:  string;
    memberQboIds: string[];
}

// ─── Constants ────────────────────────────────────────────────────────────────

const ROLE_OPTIONS_BY_TYPE: Record<QBODataType, QBORole[]> = {
    customers: ['Customer', 'Contractor', 'Vendor'],
    vendors:   ['Vendor',   'Contractor', 'Customer'],
    employees: ['Contractor', 'Customer', 'Vendor'],
};

const TYPE_LABEL: Record<QBODataType, string> = {
    customers: 'Customer',
    vendors:   'Vendor',
    employees: 'Employee',
};

const TYPE_BADGE: Record<QBODataType, string> = {
    customers: 'badge-primary',
    vendors:   'badge-secondary',
    employees: 'badge-accent',
};

const FILTERS: { value: FilterType; label: string }[] = [
    { value: 'all',        label: 'All' },
    { value: 'new',        label: 'New' },
    { value: 'duplicates', label: 'Duplicates' },
    { value: 'customers',  label: 'Customers' },
    { value: 'vendors',    label: 'Vendors' },
    { value: 'employees',  label: 'Employees' },
];

function formatCurrency(val: number | null | undefined): string {
    if (val == null) return '—';
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(val);
}

// ─── Main Component ───────────────────────────────────────────────────────────

const QBOSyncClient: React.FC<QBOSyncClientProps> = ({ companyId, isConnected: initialConnected }) => {
    const [step,       setStep]       = useState<Step>(initialConnected ? 'preview' : 'connect');
    const [connected,  setConnected]  = useState(initialConnected);
    const [records,    setRecords]    = useState<QBORecord[]>([]);
    const [selected,   setSelected]   = useState<Set<string>>(new Set());
    const [syncResult, setSyncResult] = useState<SyncResult | null>(null);
    const [loading,    setLoading]    = useState(false);
    const [hasFetched, setHasFetched] = useState(false);

    // Table state
    const [filter,     setFilter]     = useState<FilterType>('all');
    const [sortCol,    setSortCol]    = useState<SortColumn | null>(null);
    const [sortDir,    setSortDir]    = useState<'asc' | 'desc'>('asc');

    // Groups state
    const [groups,             setGroups]             = useState<ImportGroup[]>([]);
    const [groupPanelMode,     setGroupPanelMode]     = useState<'idle' | 'creating' | 'editing'>('idle');
    const [newGroupName,       setNewGroupName]       = useState('');
    const [newGroupDesc,       setNewGroupDesc]       = useState('');
    const [editingGroupId,     setEditingGroupId]     = useState<string | null>(null);

    // ─── Connect / Disconnect ─────────────────────────────────────────────────

    const handleConnect = async () => {
        try {
            setLoading(true);
            const url = await getQBOConnectUrl(companyId);
            window.location.href = url;
        } catch {
            toast.error('Failed to initiate QuickBooks connection.');
            setLoading(false);
        }
    };

    const handleDisconnect = async () => {
        if (!confirm('Disconnect QuickBooks Online? You can reconnect at any time.')) return;
        try {
            setLoading(true);
            await disconnectQBO(companyId);
            setConnected(false);
            setStep('connect');
            setRecords([]);
            setSelected(new Set());
            setHasFetched(false);
            setGroups([]);
            toast.success('QuickBooks disconnected.');
        } catch {
            toast.error('Failed to disconnect QuickBooks.');
        } finally {
            setLoading(false);
        }
    };

    // ─── Fetch All Contacts (auto-pull, auto-dedup) ───────────────────────────

    const handleFetchAll = async () => {
        try {
            setLoading(true);
            // Pull all three contact types in parallel; backend flags duplicates
            const fetched = await fetchAllQBOContacts(companyId);
            setRecords(fetched);
            // Pre-select new contacts; leave duplicates unchecked by default
            setSelected(new Set(fetched.filter(r => !r.is_duplicate).map(r => r.qbo_id)));
            setHasFetched(true);
            setFilter('all');
            setSortCol(null);
            setGroups([]);
        } catch (err: any) {
            toast.error(err?.response?.data?.message || 'Failed to fetch from QuickBooks.');
        } finally {
            setLoading(false);
        }
    };

    // ─── Selection ───────────────────────────────────────────────────────────

    const toggleSelect = useCallback((qboId: string) => {
        setSelected(prev => {
            const next = new Set(prev);
            next.has(qboId) ? next.delete(qboId) : next.add(qboId);
            return next;
        });
    }, []);

    const toggleSelectAll = (visibleIds: string[]) => {
        const allChecked = visibleIds.length > 0 && visibleIds.every(id => selected.has(id));
        setSelected(prev => {
            const next = new Set(prev);
            if (allChecked) {
                visibleIds.forEach(id => next.delete(id));
            } else {
                visibleIds.forEach(id => next.add(id));
            }
            return next;
        });
    };

    const updateRole = (qboId: string, role: QBORole) => {
        setRecords(prev => prev.map(r => r.qbo_id === qboId ? { ...r, assigned_role: role } : r));
    };

    // ─── Groups ───────────────────────────────────────────────────────────────

    const handleGroupSelected = () => {
        if (selected.size < 2) {
            toast.error('Select at least 2 contacts to create a group.');
            return;
        }
        setNewGroupName('');
        setNewGroupDesc('');
        setGroupPanelMode('creating');
    };

    const handleCreateGroup = () => {
        if (!newGroupName.trim()) {
            toast.error('Group name is required.');
            return;
        }
        const incomingIds = Array.from(selected);

        // Check for contacts already in another group — ask to move them
        let updatedGroups = [...groups];
        for (const id of incomingIds) {
            const existing = updatedGroups.find(g => g.memberQboIds.includes(id));
            if (existing) {
                const contact = records.find(r => r.qbo_id === id);
                const move = confirm(
                    `"${contact?.name ?? id}" is already in "${existing.name}". Move them to the new group?`
                );
                if (!move) return;
                updatedGroups = updatedGroups.map(g =>
                    g.localId === existing.localId
                        ? { ...g, memberQboIds: g.memberQboIds.filter(mid => mid !== id) }
                        : g
                );
            }
        }

        const newGroup: ImportGroup = {
            localId:      crypto.randomUUID(),
            name:         newGroupName.trim(),
            description:  newGroupDesc.trim(),
            memberQboIds: incomingIds,
        };
        setGroups([...updatedGroups, newGroup]);
        setNewGroupName('');
        setNewGroupDesc('');
        setGroupPanelMode('idle');
        toast.success(`Group "${newGroup.name}" created.`);
    };

    const handleEditGroup = (localId: string) => {
        const group = groups.find(g => g.localId === localId);
        if (!group) return;
        setNewGroupName(group.name);
        setNewGroupDesc(group.description);
        setEditingGroupId(localId);
        setGroupPanelMode('editing');
    };

    const handleSaveGroupEdit = () => {
        if (!newGroupName.trim()) {
            toast.error('Group name is required.');
            return;
        }
        setGroups(prev => prev.map(g =>
            g.localId === editingGroupId
                ? { ...g, name: newGroupName.trim(), description: newGroupDesc.trim() }
                : g
        ));
        setGroupPanelMode('idle');
        setEditingGroupId(null);
    };

    const handleDisbandGroup = (localId: string) => {
        setGroups(prev => prev.filter(g => g.localId !== localId));
    };

    const handleRemoveFromGroup = (localId: string, qboId: string) => {
        setGroups(prev => prev.map(g =>
            g.localId === localId
                ? { ...g, memberQboIds: g.memberQboIds.filter(id => id !== qboId) }
                : g
        ));
    };

    // ─── Confirm Sync ─────────────────────────────────────────────────────────

    const handleConfirmSync = async () => {
        const toSync = records.filter(r => selected.has(r.qbo_id));
        if (toSync.length === 0) {
            toast.error('No contacts selected for import.');
            return;
        }
        const groupPayloads: ImportGroupPayload[] = groups
            .filter(g => g.memberQboIds.length > 0)
            .map(g => ({
                name:            g.name,
                description:     g.description || undefined,
                contact_qbo_ids: g.memberQboIds,
            }));
        try {
            setLoading(true);
            const result = await syncQBORecords(
                companyId,
                toSync,
                groupPayloads.length > 0 ? groupPayloads : undefined,
            );
            setSyncResult(result);
            setStep('result');
        } catch (err: any) {
            toast.error(err?.response?.data?.message || 'Sync failed. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    // ─── Filtered + Sorted View ───────────────────────────────────────────────

    const filteredAndSorted = useMemo(() => {
        let result = records.filter(r => {
            switch (filter) {
                case 'new':        return !r.is_duplicate;
                case 'duplicates': return r.is_duplicate;
                case 'customers':  return r.qbo_type === 'customers';
                case 'vendors':    return r.qbo_type === 'vendors';
                case 'employees':  return r.qbo_type === 'employees';
                default:           return true;
            }
        });

        if (sortCol) {
            result = [...result].sort((a, b) => {
                let av: string | number = 0;
                let bv: string | number = 0;
                switch (sortCol) {
                    case 'name':        av = a.name;               bv = b.name;               break;
                    case 'email':       av = a.email;              bv = b.email;              break;
                    case 'qbo_type':    av = a.qbo_type;           bv = b.qbo_type;           break;
                    case 'revenue_90d': av = a.revenue_90d  ?? -1; bv = b.revenue_90d  ?? -1; break;
                    case 'expenses_90d':av = a.expenses_90d ?? -1; bv = b.expenses_90d ?? -1; break;
                    case 'status':      av = a.is_duplicate ? 1 : 0; bv = b.is_duplicate ? 1 : 0; break;
                }
                if (av < bv) return sortDir === 'asc' ? -1 : 1;
                if (av > bv) return sortDir === 'asc' ? 1 : -1;
                return 0;
            });
        }
        return result;
    }, [records, filter, sortCol, sortDir]);

    const handleSort = (col: SortColumn) => {
        if (sortCol === col) {
            setSortDir(d => d === 'asc' ? 'desc' : 'asc');
        } else {
            setSortCol(col);
            setSortDir('asc');
        }
    };

    // ─── Derived counts ───────────────────────────────────────────────────────

    const newCount    = records.filter(r => !r.is_duplicate).length;
    const dupCount    = records.filter(r => r.is_duplicate).length;
    const importCount = records.filter(r => selected.has(r.qbo_id)).length;
    const skipCount   = records.filter(r => r.is_duplicate && !selected.has(r.qbo_id)).length;

    const filterCount = (f: FilterType): number => {
        switch (f) {
            case 'all':        return records.length;
            case 'new':        return newCount;
            case 'duplicates': return dupCount;
            default:           return records.filter(r => r.qbo_type === f).length;
        }
    };

    // ─── Render ───────────────────────────────────────────────────────────────

    return (
        <div className="flex flex-col min-h-screen">
            <CompanyMenu activeTab="qbo-sync" />

            <div className="flex-1 p-6 max-w-7xl mx-auto w-full">

                {/* Page header */}
                <div className="mb-6 flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-bold">QuickBooks Online Sync</h1>
                        <p className="text-base-content/60 text-sm mt-1">
                            Import customers, vendors, and employees from QuickBooks into BasicsHQ.
                        </p>
                    </div>
                    {connected && step !== 'connect' && (
                        <div className="flex items-center gap-3">
                            <span className="badge badge-success gap-1">
                                <span className="w-2 h-2 rounded-full bg-success-content inline-block" />
                                Connected
                            </span>
                            <button
                                className="btn btn-ghost btn-sm text-error"
                                onClick={handleDisconnect}
                                disabled={loading}
                            >
                                Disconnect
                            </button>
                        </div>
                    )}
                </div>

                {/* Step indicator */}
                <StepIndicator step={step} />

                {/* ── Step: Connect ── */}
                {step === 'connect' && (
                    <div className="card bg-base-100 shadow-sm mt-6">
                        <div className="card-body items-center text-center py-16">
                            <QBOLogo />
                            <h2 className="card-title text-xl mt-4">Connect to QuickBooks Online</h2>
                            <p className="text-base-content/60 max-w-sm mt-1">
                                Authorize BasicsHQ to read your QuickBooks data. Your credentials are
                                stored securely and can be revoked at any time.
                            </p>
                            <button
                                className="btn btn-primary mt-6 min-w-48"
                                onClick={handleConnect}
                                disabled={loading}
                            >
                                {loading
                                    ? <span className="loading loading-spinner loading-sm" />
                                    : 'Connect QuickBooks Online'
                                }
                            </button>
                        </div>
                    </div>
                )}

                {/* ── Step: Preview – not yet fetched ── */}
                {step === 'preview' && !hasFetched && (
                    <div className="card bg-base-100 shadow-sm mt-6">
                        <div className="card-body items-center text-center py-16">
                            <QBOLogo />
                            <h2 className="card-title text-xl mt-4">Ready to Import</h2>
                            <p className="text-base-content/60 max-w-sm mt-1">
                                BasicsHQ will pull <strong>all</strong> customers, vendors, and employees
                                from QuickBooks and automatically detect any duplicates.
                            </p>
                            <button
                                className="btn btn-primary mt-6 min-w-48"
                                onClick={handleFetchAll}
                                disabled={loading}
                            >
                                {loading
                                    ? <><span className="loading loading-spinner loading-sm" /> Pulling contacts…</>
                                    : 'Start Import'
                                }
                            </button>
                        </div>
                    </div>
                )}

                {/* ── Step: Preview – contacts loaded ── */}
                {step === 'preview' && hasFetched && (
                    <>
                        {/* Summary bar */}
                        <div className="stats shadow-sm mt-6 w-full">
                            <div className="stat">
                                <div className="stat-title">Total from QBO</div>
                                <div className="stat-value">{records.length}</div>
                                <div className="stat-desc">across all contact types</div>
                            </div>
                            <div className="stat">
                                <div className="stat-title">New</div>
                                <div className="stat-value text-success">{newCount}</div>
                                <div className="stat-desc">will be imported</div>
                            </div>
                            <div className="stat">
                                <div className="stat-title">Duplicates</div>
                                <div className="stat-value text-warning">{dupCount}</div>
                                <div className="stat-desc">already in BasicsHQ</div>
                            </div>
                        </div>

                        {/* Main layout: table | groups panel */}
                        <div className="mt-4 flex flex-col lg:flex-row gap-4 items-start">

                            {/* Left: Contact table */}
                            <div className="flex-1 min-w-0 flex flex-col gap-3">

                                {/* Filter pills */}
                                <div className="flex flex-wrap gap-1.5">
                                    {FILTERS.map(f => (
                                        <button
                                            key={f.value}
                                            className={`btn btn-sm ${filter === f.value ? 'btn-primary' : 'btn-ghost'}`}
                                            onClick={() => setFilter(f.value)}
                                        >
                                            {f.label}
                                            <span className="badge badge-sm ml-1 opacity-70">
                                                {filterCount(f.value)}
                                            </span>
                                        </button>
                                    ))}
                                </div>

                                {/* Contextual action bar */}
                                {selected.size >= 2 && (
                                    <div className="flex items-center gap-2">
                                        <button
                                            className="btn btn-outline btn-sm"
                                            onClick={handleGroupSelected}
                                        >
                                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-4">
                                                <path strokeLinecap="round" strokeLinejoin="round" d="M18 18.72a9.094 9.094 0 0 0 3.741-.479 3 3 0 0 0-4.682-2.72m.94 3.198.001.031c0 .225-.012.447-.037.666A11.944 11.944 0 0 1 12 21c-2.17 0-4.207-.576-5.963-1.584A6.062 6.062 0 0 1 6 18.719m12 0a5.971 5.971 0 0 0-.941-3.197m0 0A5.995 5.995 0 0 0 12 12.75a5.995 5.995 0 0 0-5.058 2.772m0 0a3 3 0 0 0-4.681 2.72 8.986 8.986 0 0 0 3.74.477m.94-3.197a5.971 5.971 0 0 0-.94 3.197M15 6.75a3 3 0 1 1-6 0 3 3 0 0 1 6 0Zm6 3a2.25 2.25 0 1 1-4.5 0 2.25 2.25 0 0 1 4.5 0Zm-13.5 0a2.25 2.25 0 1 1-4.5 0 2.25 2.25 0 0 1 4.5 0Z" />
                                            </svg>
                                            Group selected ({selected.size})
                                        </button>
                                    </div>
                                )}

                                {/* Contact table */}
                                <div className="card bg-base-100 shadow-sm overflow-hidden">
                                    {filteredAndSorted.length === 0 ? (
                                        <div className="card-body items-center text-center py-12 text-base-content/50">
                                            No contacts match this filter.
                                        </div>
                                    ) : (
                                        <div className="overflow-x-auto">
                                            <table className="table table-sm">
                                                <thead>
                                                    <tr>
                                                        <th>
                                                            <input
                                                                type="checkbox"
                                                                className="checkbox checkbox-sm"
                                                                checked={
                                                                    filteredAndSorted.length > 0 &&
                                                                    filteredAndSorted.every(r => selected.has(r.qbo_id))
                                                                }
                                                                onChange={() => toggleSelectAll(filteredAndSorted.map(r => r.qbo_id))}
                                                            />
                                                        </th>
                                                        <SortableHeader col="name"        label="Name"           active={sortCol} dir={sortDir} onSort={handleSort} />
                                                        <SortableHeader col="qbo_type"    label="Type"           active={sortCol} dir={sortDir} onSort={handleSort} />
                                                        <SortableHeader col="email"       label="Email"          active={sortCol} dir={sortDir} onSort={handleSort} />
                                                        <SortableHeader col="revenue_90d" label="Revenue (90d)"  active={sortCol} dir={sortDir} onSort={handleSort} />
                                                        <SortableHeader col="expenses_90d"label="Expenses (90d)" active={sortCol} dir={sortDir} onSort={handleSort} />
                                                        <SortableHeader col="status"      label="Status"         active={sortCol} dir={sortDir} onSort={handleSort} />
                                                        <th>Group</th>
                                                        <th>Assign Role</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {filteredAndSorted.map(record => {
                                                        const group = groups.find(g => g.memberQboIds.includes(record.qbo_id));
                                                        return (
                                                            <ContactRow
                                                                key={record.qbo_id}
                                                                record={record}
                                                                isSelected={selected.has(record.qbo_id)}
                                                                roleOptions={ROLE_OPTIONS_BY_TYPE[record.qbo_type]}
                                                                groupName={group?.name}
                                                                onToggle={() => toggleSelect(record.qbo_id)}
                                                                onRoleChange={role => updateRole(record.qbo_id, role)}
                                                            />
                                                        );
                                                    })}
                                                </tbody>
                                            </table>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Right: Groups panel */}
                            <GroupsPanel
                                mode={groupPanelMode}
                                groups={groups}
                                records={records}
                                selected={selected}
                                newGroupName={newGroupName}
                                newGroupDesc={newGroupDesc}
                                editingGroupId={editingGroupId}
                                onNameChange={setNewGroupName}
                                onDescChange={setNewGroupDesc}
                                onCreate={handleCreateGroup}
                                onSaveEdit={handleSaveGroupEdit}
                                onEdit={handleEditGroup}
                                onDisband={handleDisbandGroup}
                                onRemoveMember={handleRemoveFromGroup}
                                onCancel={() => {
                                    setGroupPanelMode('idle');
                                    setEditingGroupId(null);
                                }}
                            />
                        </div>

                        {/* Footer: confirm import */}
                        <div className="mt-4 card bg-base-100 shadow-sm">
                            <div className="card-body flex flex-row flex-wrap items-center justify-between gap-4 py-4">
                                <p className="text-sm text-base-content/70">
                                    <span className="font-semibold text-base-content">{importCount}</span> new contact{importCount !== 1 ? 's' : ''} will be imported.{' '}
                                    <span className="font-semibold text-base-content">{skipCount}</span> duplicate{skipCount !== 1 ? 's' : ''} will be skipped.{' '}
                                    <span className="font-semibold text-base-content">{groups.length}</span> group{groups.length !== 1 ? 's' : ''} will be created.
                                </p>
                                <button
                                    className="btn btn-primary"
                                    onClick={handleConfirmSync}
                                    disabled={loading || importCount === 0}
                                >
                                    {loading
                                        ? <><span className="loading loading-spinner loading-sm" /> Saving…</>
                                        : `Confirm Import (${importCount})`
                                    }
                                </button>
                            </div>
                        </div>
                    </>
                )}

                {/* ── Step: Result ── */}
                {step === 'result' && syncResult && (
                    <div className="mt-6 flex flex-col gap-4 max-w-2xl">
                        <div className="card bg-base-100 shadow-sm">
                            <div className="card-body">
                                <h2 className="card-title text-success">Import Complete!</h2>

                                <div className="stats stats-vertical sm:stats-horizontal mt-2">
                                    <div className="stat">
                                        <div className="stat-title">Imported</div>
                                        <div className="stat-value text-success">{syncResult.saved.length}</div>
                                    </div>
                                    <div className="stat">
                                        <div className="stat-title">Skipped</div>
                                        <div className="stat-value text-warning">{syncResult.skipped.length}</div>
                                    </div>
                                    <div className="stat">
                                        <div className="stat-title">Errors</div>
                                        <div className="stat-value text-error">{syncResult.errors.length}</div>
                                    </div>
                                    {(syncResult.groups_created?.length ?? 0) > 0 && (
                                        <div className="stat">
                                            <div className="stat-title">Groups</div>
                                            <div className="stat-value text-info">{syncResult.groups_created!.length}</div>
                                        </div>
                                    )}
                                </div>

                                {syncResult.skipped.length > 0 && (
                                    <details className="mt-4">
                                        <summary className="text-sm font-semibold text-warning cursor-pointer select-none">
                                            Skipped duplicates ({syncResult.skipped.length}) — click to expand
                                        </summary>
                                        <ul className="text-sm text-base-content/70 space-y-0.5 mt-2">
                                            {syncResult.skipped.map((s, i) => (
                                                <li key={i}>• {s.name}{s.email && ` (${s.email})`} — {s.reason.replace(/_/g, ' ')}</li>
                                            ))}
                                        </ul>
                                    </details>
                                )}

                                {syncResult.errors.length > 0 && (
                                    <div className="mt-4">
                                        <p className="text-sm font-semibold text-error mb-1">Errors</p>
                                        <ul className="text-sm text-base-content/70 space-y-0.5">
                                            {syncResult.errors.map((e, i) => (
                                                <li key={i}>• {e.name} — {e.error}</li>
                                            ))}
                                        </ul>
                                    </div>
                                )}

                                {(syncResult.groups_created?.length ?? 0) > 0 && (
                                    <div className="mt-4">
                                        <p className="text-sm font-semibold text-info mb-1">Groups Created</p>
                                        <ul className="text-sm text-base-content/70 space-y-0.5">
                                            {syncResult.groups_created!.map((g, i) => (
                                                <li key={i}>
                                                    • {g.name} — {g.member_count} member{g.member_count !== 1 ? 's' : ''}
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                )}

                                <div className="card-actions mt-4">
                                    <button
                                        className="btn btn-primary"
                                        onClick={() => {
                                            setRecords([]);
                                            setSelected(new Set());
                                            setSyncResult(null);
                                            setGroups([]);
                                            setHasFetched(false);
                                            setStep('preview');
                                        }}
                                    >
                                        Import Again
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

// ─── Sub-components ───────────────────────────────────────────────────────────

const STEPS: { key: Step; label: string }[] = [
    { key: 'connect', label: '1. Connect' },
    { key: 'preview', label: '2. Preview & Assign' },
    { key: 'result',  label: '3. Done' },
];

function StepIndicator({ step }: { step: Step }) {
    const currentIdx = STEPS.findIndex(s => s.key === step);
    return (
        <ul className="steps steps-horizontal w-full max-w-lg">
            {STEPS.map((s, i) => (
                <li key={s.key} className={`step ${i <= currentIdx ? 'step-primary' : ''}`}>
                    {s.label}
                </li>
            ))}
        </ul>
    );
}

// ── SortableHeader ─────────────────────────────────────────────────────────

interface SortableHeaderProps {
    col:    SortColumn;
    label:  string;
    active: SortColumn | null;
    dir:    'asc' | 'desc';
    onSort: (col: SortColumn) => void;
}

function SortableHeader({ col, label, active, dir, onSort }: SortableHeaderProps) {
    const isActive = active === col;
    return (
        <th
            className="cursor-pointer select-none whitespace-nowrap"
            onClick={() => onSort(col)}
        >
            <span className="flex items-center gap-1 hover:text-primary transition-colors">
                {label}
                <span className={`text-xs ${isActive ? 'opacity-100 text-primary' : 'opacity-25'}`}>
                    {isActive && dir === 'desc' ? '▼' : '▲'}
                </span>
            </span>
        </th>
    );
}

// ── ContactRow ─────────────────────────────────────────────────────────────

interface ContactRowProps {
    record:      QBORecord;
    isSelected:  boolean;
    roleOptions: QBORole[];
    groupName?:  string;
    onToggle:    () => void;
    onRoleChange:(role: QBORole) => void;
}

function ContactRow({ record, isSelected, roleOptions, groupName, onToggle, onRoleChange }: ContactRowProps) {
    const showRevenue  = record.qbo_type === 'customers';
    const showExpenses = record.qbo_type === 'vendors' || record.qbo_type === 'employees';

    return (
        <tr className={`
            ${record.is_duplicate ? 'opacity-60' : ''}
            ${isSelected ? 'bg-base-200/40' : ''}
            hover:bg-base-200/20 transition-colors
        `}>
            <td>
                <input
                    type="checkbox"
                    className="checkbox checkbox-sm"
                    checked={isSelected}
                    onChange={onToggle}
                />
            </td>
            <td>
                <div className="font-medium leading-tight">{record.name || '—'}</div>
                {record.company_name && record.company_name !== record.name && (
                    <div className="text-xs text-base-content/50">{record.company_name}</div>
                )}
            </td>
            <td>
                <span className={`badge badge-sm ${TYPE_BADGE[record.qbo_type]}`}>
                    {TYPE_LABEL[record.qbo_type]}
                </span>
            </td>
            <td className="text-sm">{record.email || <span className="text-base-content/30">—</span>}</td>
            <td className="text-sm font-mono tabular-nums">
                {showRevenue
                    ? formatCurrency(record.revenue_90d)
                    : <span className="text-base-content/25">—</span>
                }
            </td>
            <td className="text-sm font-mono tabular-nums">
                {showExpenses
                    ? formatCurrency(record.expenses_90d)
                    : <span className="text-base-content/25">—</span>
                }
            </td>
            <td>
                {record.is_duplicate
                    ? <span className="badge badge-warning badge-sm">Duplicate — skip</span>
                    : <span className="badge badge-success badge-sm">New</span>
                }
            </td>
            <td>
                {groupName
                    ? <span className="badge badge-neutral badge-sm truncate max-w-24" title={groupName}>{groupName}</span>
                    : <span className="text-base-content/25 text-xs">—</span>
                }
            </td>
            <td>
                <select
                    className="select select-sm select-bordered w-28"
                    value={record.assigned_role}
                    onChange={e => onRoleChange(e.target.value as QBORole)}
                >
                    {roleOptions.map(r => <option key={r} value={r}>{r}</option>)}
                </select>
            </td>
        </tr>
    );
}

// ── GroupsPanel ────────────────────────────────────────────────────────────

interface GroupsPanelProps {
    mode:           'idle' | 'creating' | 'editing';
    groups:         ImportGroup[];
    records:        QBORecord[];
    selected:       Set<string>;
    newGroupName:   string;
    newGroupDesc:   string;
    editingGroupId: string | null;
    onNameChange:   (v: string) => void;
    onDescChange:   (v: string) => void;
    onCreate:       () => void;
    onSaveEdit:     () => void;
    onEdit:         (localId: string) => void;
    onDisband:      (localId: string) => void;
    onRemoveMember: (localId: string, qboId: string) => void;
    onCancel:       () => void;
}

function GroupsPanel({
    mode, groups, records, selected,
    newGroupName, newGroupDesc,
    onNameChange, onDescChange,
    onCreate, onSaveEdit, onEdit, onDisband, onRemoveMember, onCancel,
}: GroupsPanelProps) {
    const selectedContacts = records.filter(r => selected.has(r.qbo_id));

    return (
        <aside className="w-full lg:w-72 xl:w-80 shrink-0">
            <div className="card bg-base-100 shadow-sm sticky top-4">
                <div className="card-body p-4 gap-3">
                    <div>
                        <h3 className="font-semibold text-base-content">Groups</h3>
                        <p className="text-xs text-base-content/60 mt-0.5">
                            Select 2+ contacts and click "Group selected" to organize before importing.
                        </p>
                    </div>

                    {/* Create / Edit form */}
                    {(mode === 'creating' || mode === 'editing') && (
                        <div className="border border-base-300 rounded-lg p-3 flex flex-col gap-2">
                            <p className="text-xs font-semibold text-base-content/60 uppercase tracking-wider">
                                {mode === 'editing' ? 'Edit group' : 'New group'}
                            </p>
                            <input
                                type="text"
                                className="input input-sm input-bordered w-full"
                                placeholder="Group name *"
                                value={newGroupName}
                                onChange={e => onNameChange(e.target.value)}
                                autoFocus
                            />
                            <input
                                type="text"
                                className="input input-sm input-bordered w-full"
                                placeholder="Description (optional)"
                                value={newGroupDesc}
                                onChange={e => onDescChange(e.target.value)}
                            />

                            {/* Member chips (creating mode) */}
                            {mode === 'creating' && selectedContacts.length > 0 && (
                                <div className="flex flex-wrap gap-1 mt-0.5">
                                    {selectedContacts.map(c => (
                                        <span key={c.qbo_id} className="badge badge-outline badge-sm">
                                            {c.name}
                                        </span>
                                    ))}
                                </div>
                            )}

                            <div className="flex gap-2">
                                <button
                                    className="btn btn-primary btn-sm flex-1"
                                    onClick={mode === 'editing' ? onSaveEdit : onCreate}
                                >
                                    {mode === 'editing' ? 'Save changes' : 'Create group'}
                                </button>
                                <button className="btn btn-ghost btn-sm" onClick={onCancel}>
                                    Cancel
                                </button>
                            </div>
                        </div>
                    )}

                    {/* Groups list */}
                    {groups.length === 0 && mode === 'idle' ? (
                        <p className="text-xs text-base-content/40 text-center py-4">No groups yet.</p>
                    ) : (
                        <div className="flex flex-col gap-2">
                            {groups.map(group => {
                                const members = records.filter(r => group.memberQboIds.includes(r.qbo_id));
                                return (
                                    <div key={group.localId} className="border border-base-300 rounded-lg p-3">
                                        <div className="flex items-start gap-2">
                                            <div className="flex-1 min-w-0">
                                                <p className="font-semibold text-sm truncate">{group.name}</p>
                                                {group.description && (
                                                    <p className="text-xs text-base-content/60 truncate mt-0.5">
                                                        {group.description}
                                                    </p>
                                                )}
                                            </div>
                                            <div className="flex gap-0.5 shrink-0">
                                                <button
                                                    className="btn btn-ghost btn-xs"
                                                    onClick={() => onEdit(group.localId)}
                                                    title="Edit group"
                                                    aria-label="Edit group"
                                                >
                                                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-3.5">
                                                        <path strokeLinecap="round" strokeLinejoin="round" d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L10.582 16.07a4.5 4.5 0 0 1-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 0 1 1.13-1.897l8.932-8.931Zm0 0L19.5 7.125" />
                                                    </svg>
                                                </button>
                                                <button
                                                    className="btn btn-ghost btn-xs text-error"
                                                    onClick={() => onDisband(group.localId)}
                                                    title="Disband group"
                                                    aria-label="Disband group"
                                                >
                                                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-3.5">
                                                        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
                                                    </svg>
                                                </button>
                                            </div>
                                        </div>

                                        {/* Member chips */}
                                        <div className="flex flex-wrap gap-1 mt-2">
                                            {members.length === 0 ? (
                                                <span className="text-xs text-base-content/40">No members</span>
                                            ) : members.map(m => (
                                                <button
                                                    key={m.qbo_id}
                                                    className="badge badge-neutral badge-sm gap-1 cursor-pointer hover:badge-error transition-colors"
                                                    title={`Remove ${m.name} from group`}
                                                    onClick={() => onRemoveMember(group.localId, m.qbo_id)}
                                                >
                                                    {m.name}
                                                    <span className="text-xs leading-none">×</span>
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </div>
        </aside>
    );
}

function QBOLogo() {
    return (
        <div className="w-16 h-16 rounded-xl bg-[#2CA01C] flex items-center justify-center shadow">
            <span className="text-white font-bold text-2xl tracking-tight">QB</span>
        </div>
    );
}

export default QBOSyncClient;
