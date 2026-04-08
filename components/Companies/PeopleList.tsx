'use client';

import React, { useState, useRef } from 'react';
import InviteMemberModal from './InviteMemberModal';
import EditUserModal from './EditUserModal';
import CompanyMenu from './CompanyMenu';
import { Toaster, toast } from 'react-hot-toast';
import { deleteCompanyProfile } from '@/lib/data/company';

interface User {
    id: string;
    companyid: string,
    userroles: string;
    accesstype: string;
    cpoptions: string;
    cpstatus: string;
    created_at: string;
    userid: string;
    fname: string;
    lname: string;
    email: string;
    profile_image?: string | null;
}

interface PeopleListProps {
    initialUsers: User[];
    companyId: string; // Add companyId to props
}

const PeopleList: React.FC<PeopleListProps> = ({ initialUsers, companyId }) => {
    const [view, setView] = useState('list'); // 'grid' or 'list'
    const [users, setUsers] = useState<User[]>(initialUsers);
    const [selectedUser, setSelectedUser] = useState<User | null>(null);
    const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);
    const [userToDelete, setUserToDelete] = useState<User | null>(null);
    const [isDeleting, setIsDeleting] = useState(false);
    const deleteModalRef = useRef<HTMLDialogElement>(null);

    const handleInviteSuccess = () => {
        // A small delay to allow the user to see the success message from the modal.
        setTimeout(() => {
            window.location.reload();
        }, 1000);
    };

    const handleEditClick = (user: User) => {
        setSelectedUser(user);
    };

    const handleCloseModal = () => {
        setSelectedUser(null);
    };

    const handleUserUpdate = (UserInfo: User) => {
        setUsers(users.map(u => u.id === UserInfo.id ? UserInfo : u));
        handleCloseModal();
    };

    const openDeleteConfirmation = (user: User) => {
        setUserToDelete(user);
        deleteModalRef.current?.showModal();
    };

    const closeDeleteConfirmation = () => {
        setUserToDelete(null);
        deleteModalRef.current?.close();
    };

    const handleDeleteConfirm = async () => {
        if (!userToDelete || isDeleting) return;

        setIsDeleting(true);
        const toastId = toast.loading('Removing user...');
        try {
            await deleteCompanyProfile(userToDelete.id);
            setUsers(users.filter(u => u.id !== userToDelete.id));
            toast.success('User removed successfully.', { id: toastId });
            closeDeleteConfirmation();
        } catch (error: any) {
            toast.error(error.response?.data?.message || 'Failed to remove user.', { id: toastId });
        } finally {
            setIsDeleting(false);
        }
    };


    return (
        <div className="p-4 md:p-8">
            <CompanyMenu />
            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between md:items-center mb-6 gap-4">
                <h1 className="text-3xl font-bold">People</h1>
                <div className="flex items-center gap-4"> 
                    <button className="btn btn-primary" onClick={() => setIsInviteModalOpen(true)}>Invite New Member</button>
                    {/* View Toggle */}
                    <div className="join">
                        <button className={`join-item btn ${view === 'list' ? 'btn-active' : ''}`} onClick={() => setView('list')}>List</button>
                        <button className={`join-item btn ${view === 'grid' ? 'btn-active' : ''}`} onClick={() => setView('grid')}>Grid</button>
                    </div>
                </div>
            </div>

            {/* Content */}
            {view === 'grid' ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                    {users.map(user => (
                        <div key={user.id} className="card bg-base-100 shadow-xl text-center">
                            <figure className="px-10 pt-10">
                                <div className="avatar">
                                    <div className="w-24 rounded-full ring ring-primary ring-offset-base-100 ring-offset-2">
                                        <img src={user?.profile_image ? `${process.env.NEXT_PUBLIC_API_BASE_URL}/${user.profile_image}` : "/defaultimage.png"} alt={user.fname} />
                                    </div>
                                </div>
                            </figure>
                            <div className="card-body items-center text-center">
                                <h2 className="card-title">{user.fname} {user.lname}</h2>
                                <p>{user.cpstatus}</p>
                                <div className="card-actions">
                                    <button className="btn btn-outline btn-primary btn-sm" onClick={() => handleEditClick(user)}>Edit</button>
                                    <button className="btn btn-outline btn-error btn-sm" onClick={() => openDeleteConfirmation(user)}>
                                        Delete
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="overflow-x-auto">
                    <table className="table w-full">
                        <thead>
                            <tr>
                                <th>Name</th>
                                <th>Contact</th>
                                <th>Position</th>
                                <th className='text-right'>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {users.map(user => (
                                <tr key={user.id} className="hover">
                                    <td>
                                        <div className="flex items-center gap-3">
                                            <div className="avatar">
                                                <div className="mask mask-squircle w-12 h-12">
                                                    <img src={user?.profile_image ? `${process.env.NEXT_PUBLIC_API_BASE_URL}/${user.profile_image}` : "/defaultimage.png"} alt={user.fname} />
                                                </div>
                                            </div>
                                            <div>
                                                <div className="font-bold">{user.fname} {user.lname}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td>
                                        {user.email}
                                        <br />
                                        <span className="badge badge-ghost badge-sm">{user.cpstatus}</span>
                                    </td>
                                    <td>------</td>
                                    <th className="text-right">
                                        <button className="btn btn-ghost btn-xs" onClick={() => handleEditClick(user)}>Details</button>
                                        <button className="btn btn-ghost btn-xs text-error" onClick={() => openDeleteConfirmation(user)}>
                                            Delete
                                        </button>
                                    </th>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            <EditUserModal 
                user={selectedUser} 
                onClose={handleCloseModal} 
                onSave={handleUserUpdate} 
            />

            <InviteMemberModal
                isOpen={isInviteModalOpen}
                onClose={() => setIsInviteModalOpen(false)}
                onSuccess={handleInviteSuccess}
                companyId={companyId}
            />
            <Toaster position="top-right" />

            {/* Delete Confirmation Modal */}
            <dialog ref={deleteModalRef} className="modal">
                <div className="modal-box">
                    <h3 className="font-bold text-lg">Confirm Deletion</h3>
                    <p className="py-4">
                        Are you sure you want to remove <span className="font-bold">{userToDelete?.fname} {userToDelete?.lname}</span>? This action cannot be undone.
                    </p>
                    <div className="modal-action">
                        <button className="btn" onClick={closeDeleteConfirmation} disabled={isDeleting}>Cancel</button>
                        <button className={`btn btn-error ${isDeleting ? 'loading' : ''}`} onClick={handleDeleteConfirm} disabled={isDeleting}>
                            {isDeleting ? 'Deleting...' : 'Delete'}
                        </button>
                    </div>
                </div>
            </dialog>
        </div>
    );
};

export default PeopleList;