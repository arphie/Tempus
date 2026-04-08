'use client';

import React, { useState } from 'react';
import ChangePhotoModal from './ChangePhotoModal';
import toast, { Toaster } from 'react-hot-toast';
import { updateUserProfile, updatePassword, saveUserData } from '@/lib/data/user-module';
import { UserData } from './UserProfile';

interface UserDetailsTabProps {
    initialData: UserData;
}

const UserDetailsTab: React.FC<UserDetailsTabProps> = ({ initialData }) => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);
    const [passwordFields, setPasswordFields] = useState({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
    });
    const [user, setUser] = useState(initialData);

    const handleDetailsSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSaving(true);
        try {
            // Call the API to update user details
            const updatedData = await updateUserProfile({ fname: user.fname, lname: user.lname });
            setUser(updatedData)
            saveUserData(updatedData)
            toast.success('User details updated successfully!');
        } catch (error: any) {
            toast.error(`Error: ${error.message}`);
        } finally {
            setIsSaving(false);
        }
    };

    const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setPasswordFields(prev => ({ ...prev, [name]: value }));
    };

    const handlePasswordSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (passwordFields.newPassword !== passwordFields.confirmPassword) {
            toast.error("New passwords do not match.");
            return;
        }
        if (!passwordFields.newPassword || !passwordFields.currentPassword) {
            toast.error("Please fill in all password fields.");
            return;
        }

        setIsUpdatingPassword(true);
        try {
            await updatePassword({
                currentPassword: passwordFields.currentPassword,
                newPassword: passwordFields.newPassword
            });
            toast.success('Password updated successfully!');
            setPasswordFields({ currentPassword: '', newPassword: '', confirmPassword: '' }); // Clear fields
        } catch (error: any) {
            toast.error(`Error: ${error.message}`);
        } finally {
            setIsUpdatingPassword(false);
        }
    };

    const handlePhotoUploaded = (newImageUrl: string) => {
        setUser({ ...user, profile_image: newImageUrl });
        saveUserData({ ...user, profile_image: newImageUrl })
        // Here you would also make an API call to save the new image URL to the user's profile
        console.log('New image URL to be saved:', newImageUrl);
    };

    const profileImageUrl = user?.profile_image
        ? `${process.env.NEXT_PUBLIC_API_BASE_URL}/${user.profile_image}`
        : "/defaultimage.png";

    return (
        <>
            <Toaster position="top-right" />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                {/* Edit Details Form */}
                <div>
                    <h3 className="text-xl font-semibold mb-4">Edit Your Details</h3>
                    <form onSubmit={handleDetailsSubmit} className="space-y-4">
                        <div className="flex items-center gap-4">
                            <div className="avatar">
                                <div className="w-24 rounded ring ring-grey">
                                    <img src={profileImageUrl} alt={user.fname} />
                                </div>
                            </div>
                            <button type="button" className="btn btn-sm btn-outline" onClick={() => setIsModalOpen(true)}>Change Photo</button>
                        </div>
                        <div className="form-control w-full">
                            <label className="label"><span className="label-text">First Name</span></label>
                            <input type="text" value={user.fname} onChange={e => setUser({ ...user, fname: e.target.value })} className="input input-bordered w-full" />
                        </div>
                        <div className="form-control w-full">
                            <label className="label"><span className="label-text">Last Name</span></label>
                            <input type="text" value={user.lname} onChange={e => setUser({ ...user, lname: e.target.value })} className="input input-bordered w-full" />
                        </div>
                        {/* <label className="form-control w-full">
                            <div className="label"><span className="label-text">Contact Number</span></div>
                            <input type="tel" value={user.contactNumber} onChange={e => setUser({ ...user, contactNumber: e.target.value })} className="input input-bordered w-full" />
                        </label> */}
                        <div className="form-control w-full">
                            <label className="label"><span className="label-text">Email Address</span></label>
                            <input type="email" value={user.email} className="input input-bordered w-full" disabled />
                        </div>
                        <button type="submit" className="btn btn-primary mt-4" disabled={isSaving}>
                            {isSaving && <span className="loading loading-spinner"></span>}
                            {isSaving ? 'Saving...' : 'Save Details'}
                        </button>
                    </form>
                </div>

                {/* Change Password Form */}
                <div>
                    <h3 className="text-xl font-semibold mb-4">Change Password</h3>
                    <form onSubmit={handlePasswordSubmit} className="space-y-4">
                        <div className="form-control w-full">
                            <label className="label"><span className="label-text">Current Password</span></label>
                            <input type="password" name="currentPassword" value={passwordFields.currentPassword} onChange={handlePasswordChange} placeholder="••••••••" className="input input-bordered w-full" />
                        </div>
                        <div className="form-control w-full">
                            <label className="label"><span className="label-text">New Password</span></label>
                            <input type="password" name="newPassword" value={passwordFields.newPassword} onChange={handlePasswordChange} placeholder="••••••••" className="input input-bordered w-full" />
                        </div>
                        <div className="form-control w-full">
                            <label className="label"><span className="label-text">Confirm New Password</span></label>
                            <input type="password" name="confirmPassword" value={passwordFields.confirmPassword} onChange={handlePasswordChange} placeholder="••••••••" className="input input-bordered w-full" />
                        </div>
                        <button type="submit" className="btn btn-secondary mt-4" disabled={isUpdatingPassword}>
                            {isUpdatingPassword && <span className="loading loading-spinner"></span>}
                            {isUpdatingPassword ? 'Updating...' : 'Update Password'}
                        </button>
                    </form>
                </div>
            </div>
            <ChangePhotoModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onPhotoUpload={handlePhotoUploaded}
            />
        </>
    );
};

export default UserDetailsTab;