'use client';

import React, { useState } from 'react';
import CompanyMenu from './CompanyMenu';
import CompanyDetailsTab from '@/components/Companies/Settings/CompanyDetailsTab';
import UserRolesTab from '@/components/Companies/Settings/UserRolesTab';
import DangerZoneTab from '@/components/Companies/Settings/DangerZoneTab';

type CompanyDetails = {
    id: string;
    cname: string;
    cdesc: string;
    caddress?: string;
    cphone?: string;
    clogo?: string;
    created_at: string;
    owner_info: any;
};

type CompanySettingsProps = {
    companyDetails: CompanyDetails | null;
};

const CompanySettings = ({ companyDetails }: CompanySettingsProps) => {
    // --- State Management ---
    const [activeTab, setActiveTab] = useState('details');

    // Handle case where company details are not available
    if (!companyDetails) {
        return (
            <div className="p-4 md:p-8 text-center">
                <p>Could not load company details. Please try again later.</p>
            </div>
        );
    }
    return (
        <div className="p-4 md:p-8">
            <CompanyMenu />
            <h1 className="text-3xl font-bold mb-6">Company Settings</h1>

            {/* --- Tabs --- */}
            <div role="tablist" className="tabs tabs-lifted">
                <a role="tab" className={`tab ${activeTab === 'details' ? 'tab-active' : ''}`} onClick={() => setActiveTab('details')}>Company Details</a>
                <a role="tab" className={`tab ${activeTab === 'roles' ? 'tab-active' : ''}`} onClick={() => setActiveTab('roles')}>User Roles</a>
                <a role="tab" className={`tab ${activeTab === 'danger' ? 'tab-active' : ''}`} onClick={() => setActiveTab('danger')}>Danger Zone</a>
            </div>

            <div className="bg-base-100 p-6 rounded-b-box rounded-tr-box shadow-md">
                {activeTab === 'details' && <CompanyDetailsTab companyDetails={companyDetails} />}
                {activeTab === 'roles' && <UserRolesTab companyDetails={companyDetails} />}
                {activeTab === 'danger' && <DangerZoneTab companyName={companyDetails.cname} companyDetails={companyDetails} />}
            </div>
        </div>
    );
};

export default CompanySettings;