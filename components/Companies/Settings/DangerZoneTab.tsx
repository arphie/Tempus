'use client';

import React, { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { deleteCompany } from '@/lib/data/company'; // Assuming this API function exists

interface DangerZoneTabProps {
    companyName: string;
    companyDetails: { id: string; cname: string; cdesc: string; created_at: string; owner_info: any; } | null;
}

const DangerZoneTab: React.FC<DangerZoneTabProps> = ({ companyName, companyDetails }) => {
    const router = useRouter();
    const [closeConfirmation, setCloseConfirmation] = useState('');
    const [isDeletingCompany, setIsDeletingCompany] = useState(false);
    const changeOwnerModalRef = useRef<HTMLDialogElement>(null);
    const closeCompanyModalRef = useRef<HTMLDialogElement>(null);

    const handleDeleteCompany = async () => {
        if (!companyDetails || closeConfirmation !== companyName) {
            toast.error('Please confirm the company name to delete.');
            return;
        }

        setIsDeletingCompany(true);
        const toastId = toast.loading(`Deleting ${companyName}...`);

        try {
            await deleteCompany(companyDetails.id); // Call the API to delete the company
            toast.success(`${companyName} deleted successfully! Redirecting...`, { id: toastId });
            router.push('/company'); // Redirect to the company list page
        } catch (error: any) {
            console.error('Failed to delete company:', error);
            toast.error(error.response?.data?.message || 'Failed to delete company. Please try again.', { id: toastId });
        } finally {
            setIsDeletingCompany(false);
        }
    };

    return (
        <>
            <div className="border-2 border-error rounded-lg p-6">
                <h2 className="text-xl font-bold text-error mb-4">Danger Zone</h2>
                <div className="space-y-6">
                    <div className="flex flex-col md:flex-row justify-between md:items-center p-4 rounded-md bg-base-200">
                        <div><h3 className="font-bold">Change Company Owner</h3><p className="text-sm text-base-content/70">Transfer ownership of this company to another user.</p></div>
                        <button className="btn btn-outline btn-warning mt-4 md:mt-0" onClick={() => changeOwnerModalRef.current?.showModal()}>Change Owner</button>
                    </div>
                    <div className="flex flex-col md:flex-row justify-between md:items-center p-4 rounded-md bg-base-200">
                        <div><h3 className="font-bold">Close this Company</h3><p className="text-sm text-base-content/70">This will permanently delete the company and all its data. This action is irreversible.</p></div>
                        <button className="btn btn-error mt-4 md:mt-0" onClick={() => closeCompanyModalRef.current?.showModal()}>Close Company</button>
                    </div>
                </div>
            </div>

            {/* Change Owner Modal */}
            <dialog ref={changeOwnerModalRef} className="modal">
                <div className="modal-box">
                    <h3 className="font-bold text-lg text-warning">Change Company Owner</h3>
                    <p className="py-4">Enter the email of the new owner. This action will transfer all ownership responsibilities immediately.</p>
                    <div className="form-control w-full">
                        <label className="label"><span className="label-text">New Owner's Email</span></label>
                        <input type="email" placeholder="new.owner@example.com" className="input input-bordered w-full" />
                    </div>
                    <div className="modal-action">
                        <button type="button" className="btn" onClick={() => changeOwnerModalRef.current?.close()}>Cancel</button>
                        <button className="btn btn-warning">Transfer Ownership</button>
                    </div>
                </div>
                <form method="dialog" className="modal-backdrop"><button>close</button></form>
            </dialog>

            {/* Close Company Modal */}
            <dialog ref={closeCompanyModalRef} className="modal">
                <div className="modal-box">
                    <h3 className="font-bold text-lg text-error">Are you absolutely sure?</h3>
                    <p className="py-4">This action <span className="font-bold">cannot</span> be undone. This will permanently delete the <span className="font-bold">{companyName}</span> company, and remove all associated data.</p>
                    <p className="py-2">Please type <span className="font-bold text-error">{companyName}</span> to confirm.</p>
                    <div className="form-control w-full">
                        <input type="text" value={closeConfirmation} onChange={(e) => setCloseConfirmation(e.target.value)} className="input input-bordered w-full" />
                    </div>
                    <div className="modal-action">
                        <button type="button" className="btn" onClick={() => closeCompanyModalRef.current?.close()}>Cancel</button>
                        <button
                            className={`btn btn-error ${isDeletingCompany ? 'loading' : ''}`}
                            onClick={handleDeleteCompany}
                            disabled={closeConfirmation !== companyName || isDeletingCompany}
                        >
                            {isDeletingCompany ? 'Deleting...' : 'I understand, close this company'}
                        </button>
                    </div>
                </div>
                <form method="dialog" className="modal-backdrop"><button>close</button></form>
            </dialog>
        </>
    );
};

export default DangerZoneTab;