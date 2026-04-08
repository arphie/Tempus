'use client';

import React, { useRef, useState, forwardRef } from 'react';
import { toast } from 'react-hot-toast';
import { createCompanyVendor } from '@/lib/data/company';
import { ContractorVendor } from './ContractorVendorList';

interface AddVendorModalProps {
    companyId: string;
    onVendorAdded: (newVendor: ContractorVendor) => void;
}

const AddVendorModal = forwardRef<HTMLDialogElement, AddVendorModalProps>(({ companyId, onVendorAdded }, ref) => {
    const [isSubmitting, setIsSubmitting] = useState(false);
    const formRef = useRef<HTMLFormElement>(null);

    const handleAddNewSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setIsSubmitting(true);
        const formData = new FormData(e.currentTarget);
        
        // Convert FormData to a plain object and handle checkbox
        const formEntries = Object.fromEntries(formData.entries());
        const newVendorData = {
            ...formEntries,
        };

        const dataToSave = {
            companyid: companyId,
            vendor_desc: formEntries?.description,
            vendor_notes: formEntries?.notes,
            vendor_personal: {
                name: formEntries?.name,
                aka: formEntries?.aka,
                country: formEntries?.country,
                link_to_folder: formEntries?.link_to_folder,
                status: formEntries?.status,
                w9_on_file: formEntries?.w9_on_file,
                scope_of_work: formEntries?.scope_of_work,
                tax: formEntries?.tax
            },
            vendor_options: {
                primary_contact_name: formEntries?.primary_contact_name,
                primary_contact_email: formEntries?.primary_contact_email,
                spend_owner: formEntries?.spend_owner,
                spend_approver: formEntries?.spend_approver
            },
            vendor_contract: {
                contract_name: formEntries?.contract_name,
                start_date: formEntries?.start_date,
                end_date: formEntries?.end_date
            },
            vendor_accounts: {
                bank_used_for_payment: formEntries?.bank_used_for_payment,
                gl_account: formEntries?.gl_account,
                contracting_entity: formEntries?.contracting_entity
            }
        }

        // Basic validation
        if (!newVendorData.name) {
            toast.error('Name is a required field.');
            setIsSubmitting(false);
            return;
        }

        try {
            const result = await createCompanyVendor(companyId, dataToSave);
            onVendorAdded(result.data); // Pass the new vendor back to the parent
            toast.success('Vendor added successfully!');
            
            // Close modal via ref passed from parent
            if (ref && 'current' in ref && ref.current) {
                ref.current.close();
            }
            formRef.current?.reset();
        } catch (error: any) {
            const errorMessage = error.response?.data?.message || error.message || 'Failed to save vendor. Please try again.';
            console.error("Failed to save vendor:", error);
            toast.error(errorMessage);
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleClose = () => {
        if (ref && 'current' in ref && ref.current) {
            ref.current.close();
        }
    }

    return (
        <dialog ref={ref} className="modal">
            <div className="modal-box w-11/12 max-w-5xl">
                <form method="dialog">
                    <button className="btn btn-sm btn-circle btn-ghost absolute right-2 top-2" type="button" onClick={handleClose}>✕</button>
                </form>
                <h3 className="font-bold text-2xl mb-6">Add New Contractor / Vendor</h3>
                <form onSubmit={handleAddNewSubmit}>
                    <div className="d-new-customer-form grid grid-cols-2 gap-4">
                        <div className="d-new-customer d-nc-left">
                            <div className="d-nc-group">
                                <div className="text-gray-700 font-bold text-xl">Vendor Information</div>
                                <div className="d-nc-item mb-2">
                                    <label htmlFor="" className="w-full text-sm text-gray-700 font-semibold">Name</label>
                                    <input type="text" name='name' className="w-full px-4 py-3 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 placeholder-gray-400 text-gray-900"/>
                                </div>
                                <div className="d-nc-item mb-2">
                                    <label htmlFor="" className="w-full text-sm text-gray-700 font-semibold">Aka</label>
                                    <input type="text" name='aka' className="w-full px-4 py-3 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 placeholder-gray-400 text-gray-900"/>
                                </div>
                                <div className="d-nc-item mb-2">
                                    <label htmlFor="" className="w-full text-sm text-gray-700 font-semibold">Link to folder</label>
                                    <input type="text" name='link_to_folder' className="w-full px-4 py-3 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 placeholder-gray-400 text-gray-900"/>
                                </div>
                                <div className="d-nc-item mb-2">
                                    <label htmlFor="" className="w-full text-sm text-gray-700 font-semibold">Country</label>
                                    <input type="text" name='country' className="w-full px-4 py-3 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 placeholder-gray-400 text-gray-900"/>
                                </div>
                                <div className="d-nc-item mb-2">
                                    <label htmlFor="" className="w-full text-sm text-gray-700 font-semibold">Status</label>
                                    <input type="text" name='status' className="w-full px-4 py-3 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 placeholder-gray-400 text-gray-900"/>
                                </div>
                                <div className="d-nc-item mb-2">
                                    <label htmlFor="" className="w-full text-sm text-gray-700 font-semibold">W9 on File</label>
                                    <input type="text" name='w9_on_file' className="w-full px-4 py-3 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 placeholder-gray-400 text-gray-900"/>
                                </div>
                                <div className="d-nc-item mb-2">
                                    <label htmlFor="" className="w-full text-sm text-gray-700 font-semibold">Tax</label>
                                    <input type="text" name='tax' className="w-full px-4 py-3 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 placeholder-gray-400 text-gray-900"/>
                                </div>
                                <div className="d-nc-item mb-2">
                                    <label htmlFor="" className="w-full text-sm text-gray-700 font-semibold">Description</label>
                                    <textarea name="description" id="" className="w-full h-40 px-4 py-3 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 placeholder-gray-400 text-gray-900"></textarea>
                                </div>
                                <div className="d-nc-item mb-2">
                                    <label htmlFor="" className="w-full text-sm text-gray-700 font-semibold">Notes</label>
                                    <textarea name="notes" id="" className="w-full h-40 px-4 py-3 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 placeholder-gray-400 text-gray-900"></textarea>
                                </div>
                            </div>
                        </div>
                        <div className="d-new-customer d-nc-right">
                            <div className="d-nc-group mb-3">
                                <div className="text-gray-700 font-bold text-xl">Vendor Contracts</div>
                                <div className="d-nc-item mb-2">
                                    <label htmlFor="" className="w-full text-sm text-gray-700 font-semibold">Contract Name</label>
                                    <input type="text" name="contract_name" className="w-full px-4 py-3 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 placeholder-gray-400 text-gray-900"/>
                                </div>
                                <div className="d-nc-item mb-2">
                                    <label htmlFor="" className="w-full text-sm text-gray-700 font-semibold">Contract Execution Date</label>
                                    <input type="date" name="start_date" className="w-full px-4 py-3 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 placeholder-gray-400 text-gray-900"/>
                                </div>
                                <div className="d-nc-item mb-2">
                                    <label htmlFor="" className="w-full text-sm text-gray-700 font-semibold">Contract Expiration Date</label>
                                    <input type="date" name="end_date" className="w-full px-4 py-3 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 placeholder-gray-400 text-gray-900"/>
                                </div>
                                <div className="d-nc-item mb-2">
                                    <label htmlFor="" className="w-full text-sm text-gray-700 font-semibold">Scope Of Work</label>
                                    <input type="text" name="scope_of_work" className="w-full px-4 py-3 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 placeholder-gray-400 text-gray-900"/>
                                </div>
                            </div>
                            <div className="d-nc-group mb-3">
                                <div className="text-gray-700 font-bold text-xl">Vendor Accounts</div>
                                <div className="d-nc-item mb-2">
                                    <label htmlFor="" className="w-full text-sm text-gray-700 font-semibold">Bank used for Payments</label>
                                    <input type="text" name="bank_used_for_payment" className="w-full px-4 py-3 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 placeholder-gray-400 text-gray-900"/>
                                </div>
                                <div className="d-nc-item mb-2">
                                    <label htmlFor="" className="w-full text-sm text-gray-700 font-semibold">GL Accounts</label>
                                    <input type="text" name="gl_account" className="w-full px-4 py-3 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 placeholder-gray-400 text-gray-900"/>
                                </div>
                                <div className="d-nc-item mb-2">
                                    <label htmlFor="" className="w-full text-sm text-gray-700 font-semibold">Contracting Entity</label>
                                    <input type="text" name="contracting_entity" className="w-full px-4 py-3 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 placeholder-gray-400 text-gray-900"/>
                                </div>
                                <div className="d-nc-item mb-2">
                                    <label htmlFor="" className="w-full text-sm text-gray-700 font-semibold">Spend Owner</label>
                                    <input type="text" name="spend_owner" className="w-full px-4 py-3 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 placeholder-gray-400 text-gray-900"/>
                                </div>
                                <div className="d-nc-item mb-2">
                                    <label htmlFor="" className="w-full text-sm text-gray-700 font-semibold">Spend Approver</label>
                                    <input type="text" name="spend_approver" className="w-full px-4 py-3 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 placeholder-gray-400 text-gray-900"/>
                                </div>
                                <div className="d-nc-item mb-2">
                                    <label htmlFor="" className="w-full text-sm text-gray-700 font-semibold">Primary Contact Name</label>
                                    <input type="text" name="primary_contact_name" className="w-full px-4 py-3 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 placeholder-gray-400 text-gray-900"/>
                                </div>
                                <div className="d-nc-item mb-2">
                                    <label htmlFor="" className="w-full text-sm text-gray-700 font-semibold">Primary Contact Email</label>
                                    <input type="text" name="primary_contact_email" className="w-full px-4 py-3 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 placeholder-gray-400 text-gray-900"/>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="modal-action mt-8">
                        <button type="button" className="btn" onClick={handleClose} disabled={isSubmitting}>Cancel</button>
                        <button type="submit" className="btn btn-primary" disabled={isSubmitting}>{isSubmitting && <span className="loading loading-spinner"></span>}Save</button>
                    </div>
                </form>
            </div>
            <form method="dialog" className="modal-backdrop"><button onClick={() => { if (!isSubmitting) { handleClose(); } }}>close</button></form>
        </dialog>
    );
});

AddVendorModal.displayName = 'AddVendorModal';

export default AddVendorModal;