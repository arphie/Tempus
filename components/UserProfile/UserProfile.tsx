'use client';

import React, { useState } from 'react';
import UserDetailsTab from './UserDetailsTab';
import ManageProfilesTab from './ManageProfilesTab';

export interface UserData {
    id: string;
    fname: string;
    lname: string;
    email: string;
    profile_image: any;
}

export interface UserProfileData {
    id: string;
    name: string;
    contactNumber: string;
    contactEmail: string;
    imageUrl: string;
}

interface UserProfileProps {
    initialUserData: UserData;
    initialProfiles: UserProfileData[];
}

const UserProfile: React.FC<UserProfileProps> = ({ initialUserData, initialProfiles }) => {
    const [activeTab, setActiveTab] = useState('details');

    return (
        <div className="p-4 md:p-8">
            <h1 className="text-3xl font-bold mb-6">My Profile</h1>

            {/* --- Tabs --- */}
            <div role="tablist" className="tabs tabs-lifted">
                <a role="tab" className={`tab ${activeTab === 'details' ? 'tab-active' : ''}`} onClick={() => setActiveTab('details')}>
                    User Details
                </a>
                {/* <a role="tab" className={`tab ${activeTab === 'profiles' ? 'tab-active' : ''}`} onClick={() => setActiveTab('profiles')}>
                    Manage Profiles
                </a> */}
            </div>

            <div className="bg-base-100 p-6 rounded-b-box rounded-tr-box shadow-md">
                {activeTab === 'details' && <UserDetailsTab initialData={initialUserData} />}
                {/* {activeTab === 'profiles' && <ManageProfilesTab initialProfiles={initialProfiles} />} */}
            </div>
        </div>
    );
};

export default UserProfile;