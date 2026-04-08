'use client';

import React, { useState, useRef } from 'react';
import { UserProfileData } from './UserProfile';

interface ManageProfilesTabProps {
    initialProfiles: UserProfileData[];
}

const ManageProfilesTab: React.FC<ManageProfilesTabProps> = ({ initialProfiles }) => {
    const [profiles, setProfiles] = useState(initialProfiles);
    const [selectedProfile, setSelectedProfile] = useState<UserProfileData | null>(null);
    const modalRef = useRef<HTMLDialogElement>(null);

    const handleEditClick = (profile: UserProfileData) => {
        setSelectedProfile(profile);
        modalRef.current?.showModal();
    };

    const handleAddClick = () => {
        setSelectedProfile(null); // Clear for a new entry
        modalRef.current?.showModal();
    };

    const handleSave = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        // Logic to save or update a profile would go here
        console.log('Saving profile...');
        modalRef.current?.close();
    };

    const handleDelete = (profileId: string) => {
        if (window.confirm('Are you sure you want to delete this profile?')) {
            setProfiles(profiles.filter(p => p.id !== profileId));
        }
    };

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-semibold">Your Profiles</h3>
                <button className="btn btn-primary" onClick={handleAddClick}>Add New Profile</button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {profiles.map(profile => (
                    <div key={profile.id} className="card bg-base-200 shadow-md">
                        <div className="card-body">
                            <div className="flex items-start gap-4">
                                <div className="avatar">
                                    <div className="w-16 rounded-full">
                                        <img src={profile.imageUrl} alt={profile.name} />
                                    </div>
                                </div>
                                <div>
                                    <h4 className="card-title">{profile.name}</h4>
                                    <p className="text-sm">{profile.contactEmail}</p>
                                    <p className="text-sm text-base-content/70">{profile.contactNumber}</p>
                                </div>
                            </div>
                            <div className="card-actions justify-end mt-4">
                                <button className="btn btn-ghost btn-sm" onClick={() => handleEditClick(profile)}>Edit</button>
                                <button className="btn btn-ghost btn-sm text-error" onClick={() => handleDelete(profile.id)}>Delete</button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Add/Edit Profile Modal */}
            <dialog ref={modalRef} className="modal">
                <div className="modal-box w-11/12 max-w-lg">
                    <h3 className="font-bold text-lg mb-4">{selectedProfile ? 'Edit Profile' : 'Add New Profile'}</h3>
                    <form onSubmit={handleSave} className="space-y-4">
                        <label className="form-control w-full">
                            <div className="label"><span className="label-text">Profile Name</span></div>
                            <input type="text" defaultValue={selectedProfile?.name} className="input input-bordered w-full" required />
                        </label>
                        <label className="form-control w-full">
                            <div className="label"><span className="label-text">Contact Email</span></div>
                            <input type="email" defaultValue={selectedProfile?.contactEmail} className="input input-bordered w-full" required />
                        </label>
                        <label className="form-control w-full">
                            <div className="label"><span className="label-text">Contact Number</span></div>
                            <input type="tel" defaultValue={selectedProfile?.contactNumber} className="input input-bordered w-full" />
                        </label>
                        <div className="modal-action mt-6">
                            <button type="button" className="btn" onClick={() => modalRef.current?.close()}>Cancel</button>
                            <button type="submit" className="btn btn-primary">Save Profile</button>
                        </div>
                    </form>
                </div>
                <form method="dialog" className="modal-backdrop"><button>close</button></form>
            </dialog>
        </div>
    );
};

export default ManageProfilesTab;