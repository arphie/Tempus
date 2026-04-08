'use client';

import React, { useState, useEffect, useRef } from 'react';
import { toast } from 'react-hot-toast';
import { createCompany } from '@/lib/data/company';

interface AddCompanyModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess: () => void; // Callback to refetch data on success
}

const AddCompanyModal: React.FC<AddCompanyModalProps> = ({ isOpen, onClose, onSuccess }) => {
    const modalRef = useRef<HTMLDialogElement>(null);

    // Form State
    const [isLoading, setIsLoading] = useState(false);
    const [companyName, setCompanyName] = useState('');
    const [companyDescription, setCompanyDescription] = useState('');
    const [inviteEmail, setInviteEmail] = useState('');
    const [invitedUsers, setInvitedUsers] = useState<string[]>([]);

    useEffect(() => {
        if (isOpen) {
            modalRef.current?.showModal();
        } else {
            modalRef.current?.close();
        }
    }, [isOpen]);

    const handleClose = () => {
        // Reset form state on close
        setCompanyName('');
        setCompanyDescription('');
        setInviteEmail('');
        setInvitedUsers([]);
        onClose();
    };

    const handleInviteUser = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter' && inviteEmail.trim() !== '') {
            e.preventDefault();
            if (!invitedUsers.includes(inviteEmail.trim())) {
                setInvitedUsers([...invitedUsers, inviteEmail.trim()]);
            }
            setInviteEmail(''); // Clear input after adding
        }
    };

    const removeInvitedUser = (emailToRemove: string) => {
        setInvitedUsers(invitedUsers.filter(email => email !== emailToRemove));
    };

    const handleCreateCompany = async (e: React.FormEvent) => {
        e.preventDefault();

        // console.log(invitedUsers)
        // console.log(companyDescription)
        // console.log(companyName)
        setIsLoading(true);
        try {
            await createCompany({
                name: companyName,
                invitedUsers,
            });
            toast.success('Company created successfully!');
            onSuccess(); // Trigger refetch in the parent component
            handleClose();
        } catch (error) {
            console.error('Failed to create company:', error);
            toast.error('Failed to create company. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <dialog ref={modalRef} className="modal" onClose={handleClose}>
            <div className="modal-box w-11/12 max-w-2xl">
                <h3 className="font-bold text-xl mb-4">Create a New Company</h3>
                <form onSubmit={handleCreateCompany}>
                    <div className="form-control w-full mb-4">
                        <label className="label"><span className="label-text">Company Name</span></label>
                        <input
                            type="text"
                            placeholder="e.g., Innovate Inc."
                            className="input input-bordered w-full"
                            value={companyName}
                            onChange={(e) => setCompanyName(e.target.value)}
                            required
                        />
                    </div>
                    {/* <div className="form-control w-full mb-4">
                        <label className="label"><span className="label-text">Company Description</span></label>
                        <textarea
                            className="textarea textarea-bordered h-24 w-full"
                            placeholder="What does your company do?"
                            value={companyDescription}
                            onChange={(e) => setCompanyDescription(e.target.value)}
                        ></textarea>
                    </div> */}
                    <div className="form-control w-full mb-4">
                        <label className="label"><span className="label-text">Invite Users by Email</span></label>
                        <input
                            type="email"
                            placeholder="Enter an email and press Enter"
                            className="input input-bordered w-full"
                            value={inviteEmail}
                            onChange={(e) => setInviteEmail(e.target.value)}
                            onKeyDown={handleInviteUser}
                        />
                        <div className="flex flex-wrap gap-2 mt-2">
                            {invitedUsers.map(email => (
                                <div key={email} className="badge badge-outline gap-2">
                                    <button type="button" onClick={() => removeInvitedUser(email)}>✕</button>
                                    {email}
                                </div>
                            ))}
                        </div>
                    </div>
                    <div className="modal-action mt-6">
                        <button type="button" className="btn" onClick={handleClose} disabled={isLoading}>Cancel</button>
                        <button type="submit" className="btn btn-primary" disabled={isLoading}>
                            {isLoading ? (
                                <>
                                    <span className="loading loading-spinner"></span>
                                    Creating...
                                </>
                            ) : 'Create Company'}
                        </button>
                    </div>
                </form>
            </div>
            <form method="dialog" className="modal-backdrop"><button onClick={handleClose}>close</button></form>
        </dialog>
    );
};

export default AddCompanyModal;