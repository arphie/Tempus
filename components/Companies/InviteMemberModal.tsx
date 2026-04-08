'use client';

import React, { useState, useEffect, useRef } from 'react';
import { toast } from 'react-hot-toast';
import { inviteSingleMember } from '@/lib/data/company';

interface InviteMemberModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess: () => void;
    companyId: string;
}

const roles = ['admin', 'staff', 'marketing']; // Sample roles

const InviteMemberModal: React.FC<InviteMemberModalProps> = ({ isOpen, onClose, onSuccess, companyId }) => {
    const modalRef = useRef<HTMLDialogElement>(null);
    const [isLoading, setIsLoading] = useState(false);
    
    // Form state for a single user
    const [firstName, setFirstName] = useState('');
    const [lastName, setLastName] = useState('');
    const [email, setEmail] = useState('');
    const [role, setRole] = useState(roles[1]); // Default to 'staff'

    useEffect(() => {
        if (isOpen) {
            modalRef.current?.showModal();
        } else {
            modalRef.current?.close();
        }
    }, [isOpen]);

    const handleClose = () => {
        // Reset form fields
        setFirstName('');
        setLastName('');
        setEmail('');
        setRole(roles[1]);
        onClose();
    };

    const handleSendInvites = async (e: React.FormEvent) => {
        e.preventDefault();
        // Basic validation
        if (!firstName.trim() || !lastName.trim() || !email.trim() || !role.trim()) {
            toast.error('Please fill in all required fields.');
            return;
        }

        setIsLoading(true);
        try {
            await inviteSingleMember(companyId, { firstName, lastName, email, role });
            toast.success(`Invitation sent to ${email}!`);
            onSuccess();
            handleClose();
        } catch (error) {
            console.error('Failed to send invitations:', error);
            toast.error('Failed to send invitation. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <dialog ref={modalRef} className="modal" onClose={handleClose}>
            <div className="modal-box">
                <h3 className="font-bold text-lg">Invite New Members</h3>
                <p className="py-2 text-sm">Enter the details of the person you want to invite to the company.</p>
                <form onSubmit={handleSendInvites} className="space-y-4">
                    <div className="form-control">
                        <label className="label"><span className="label-text">First Name</span></label>
                        <input type="text" placeholder="John" className="input input-bordered w-full" value={firstName} onChange={(e) => setFirstName(e.target.value)} required />
                    </div>
                    <div className="form-control">
                        <label className="label"><span className="label-text">Last Name</span></label>
                        <input type="text" placeholder="Doe" className="input input-bordered w-full" value={lastName} onChange={(e) => setLastName(e.target.value)} required />
                    </div>
                    <div className="form-control">
                        <label className="label"><span className="label-text">Email Address</span></label>
                        <input type="email" placeholder="john.doe@example.com" className="input input-bordered w-full" value={email} onChange={(e) => setEmail(e.target.value)} required />
                    </div>
                    <div className="form-control">
                        <label className="label"><span className="label-text">Role</span></label>
                        <select className="select select-bordered w-full" value={role} onChange={(e) => setRole(e.target.value)}>
                            {roles.map(r => (
                                <option key={r} value={r} className="capitalize">{r}</option>
                            ))}
                        </select>
                    </div>
                    <div className="modal-action">
                        <div className='grid grid-rows-2 grid-rows-2 md:grid-cols-2 md:grid-rows-1 w-full'>
                            <div className='d-ma-left text-left'>
                                <button type="button" className="btn">Import People</button>
                            </div>
                            <div className='d-ma-right justify-end flex flex-nowrap gap-2'>
                                <button type="button" className="btn" onClick={handleClose} disabled={isLoading}>Cancel</button>
                                <button type="submit" className="btn btn-primary" disabled={isLoading}>
                                    {isLoading ? <span className="loading loading-spinner"></span> : 'Send Invite'}
                                </button>
                            </div>
                        </div>
                    </div>
                </form>
            </div>
            <form method="dialog" className="modal-backdrop"><button onClick={handleClose}>close</button></form>
        </dialog>
    );
};

export default InviteMemberModal;