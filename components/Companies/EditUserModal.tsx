'use client';

import React, { useState, useEffect, useRef } from 'react';
import { toast } from 'react-hot-toast';
import { updateCompanyProfile, getCompanyRoles } from '@/lib/data/company';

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
}

interface EditUserModalProps {
    user: User | null;
    onClose: () => void;
    onSave: (updatedUser: User) => void;
}

const EditUserModal: React.FC<EditUserModalProps> = ({ user, onClose, onSave }) => {
    const modalRef = useRef<HTMLDialogElement>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [fname, setFname] = useState('');
    const [lname, setLname] = useState('');
    const [email, setEmail] = useState('');
    const [userRole, setUserRole] = useState('');
    const [roleOptions, setRoleOptions] = useState<any[]>([]);

    useEffect(() => {
        if (user) {

            const fetchRoles = async () => {
                try {
                    console.log('users', user)
                    // Assuming getCompanyUserRoles returns an array of role strings
                    const roles = await getCompanyRoles(user?.companyid, 10, 0);
                    console.log(roles.data)
                    setRoleOptions(roles.data);
                } catch (error) {
                    console.error('Failed to fetch user roles:', error);
                    toast.error('Could not load user roles.');
                }
            };
            fetchRoles();

            setFname(user.fname);
            setLname(user.lname);
            setEmail(user.email);
            setUserRole(user.userroles);
            modalRef.current?.showModal();
        } else {
            modalRef.current?.close();
        }
    }, [user]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (user) {
            setIsLoading(true);
            try {
                await updateCompanyProfile(user.id, { fname, lname, email, userroles: userRole });
                toast.success('User details updated successfully!');
                onSave({
                    ...user,
                    fname,
                    lname,
                    email,
                    userroles: userRole
                });
            } catch (error) {
                console.error('Failed to update user details:', error);
                toast.error('Failed to update user details. Please try again.');
            } finally {
                setIsLoading(false);
            }
        }
    };

    return (
        <dialog ref={modalRef} className="modal" onClose={onClose}>
            <div className="modal-box">
                <h3 className="font-bold text-lg">Edit User Details</h3>
                {user && (
                    <form onSubmit={handleSubmit} className="py-4 space-y-4">
                        <div className="form-control">
                            <label className="label"><span className="label-text">First Name</span></label>
                            <input 
                                type="text" 
                                className="input input-bordered w-full" 
                                value={fname} 
                                onChange={(e) => setFname(e.target.value)}
                                required 
                            />
                        </div>
                        <div className="form-control">
                            <label className="label"><span className="label-text">Last Name</span></label>
                            <input 
                                type="text" 
                                className="input input-bordered w-full" 
                                value={lname} 
                                onChange={(e) => setLname(e.target.value)}
                                required 
                            />
                        </div>
                        <div className="form-control">
                            <label className="label"><span className="label-text">Email Address</span></label>
                            <input 
                                type="email" 
                                className="input input-bordered w-full" 
                                value={email} 
                                onChange={(e) => setEmail(e.target.value)}
                                required 
                            />
                        </div>
                        <div className="form-control">
                            <label className="label"><span className="label-text">User Role</span></label>
                            <select 
                                className="select select-bordered w-full"
                                value={userRole}
                                onChange={(e) => setUserRole(e.target.value)}
                                required
                                disabled={roleOptions.length === 0}
                            >
                                <option value="" disabled>Select a role</option>
                                {roleOptions.map(role => (
                                    <option key={role} value={role.id}>{role.name}</option>
                                ))}
                            </select>
                        </div>
                        <div className="modal-action">
                            <button type="button" className="btn" onClick={onClose} disabled={isLoading}>Cancel</button>
                            <button type="submit" className="btn btn-primary" disabled={isLoading}>
                                {isLoading ? <span className="loading loading-spinner"></span> : 'Save'}
                            </button>
                        </div>
                    </form>
                )}
            </div>
            <form method="dialog" className="modal-backdrop"><button onClick={onClose}>close</button></form>
        </dialog>
    );
};

export default EditUserModal;