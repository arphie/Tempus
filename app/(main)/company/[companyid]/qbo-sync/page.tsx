import React from 'react';
import { redirect } from 'next/navigation';
import QBOSyncClient from '@/components/Companies/QBOSync/QBOSyncClient';
import { isTokenOlderThan12Hours } from '@/lib/data/company';
import { getQBOConnectionStatus } from '@/lib/data/qbo';

type Props = {
    params:      Promise<{ companyid: string }>;
    searchParams: Promise<{ connected?: string; error?: string }>;
};

const QBOSyncPage = async ({ params, searchParams }: Props) => {
    const { companyid } = await params;
    const { connected: connectedParam, error } = await searchParams;

    if (await isTokenOlderThan12Hours()) {
        redirect('/logout');
    }

    // Check current connection status (handles post-OAuth redirect too)
    let isConnected = false;
    try {
        const statusRes = await getQBOConnectionStatus(companyid);
        isConnected = statusRes.data.connected;
    } catch {
        isConnected = false;
    }

    return (
        <>
            {error && (
                <div className="alert alert-error m-4">
                    <span>QuickBooks authorization failed: {decodeURIComponent(error)}</span>
                </div>
            )}
            {connectedParam === 'true' && (
                <div className="alert alert-success m-4">
                    <span>QuickBooks connected successfully!</span>
                </div>
            )}
            <QBOSyncClient companyId={companyid} isConnected={isConnected} />
        </>
    );
};

export default QBOSyncPage;
