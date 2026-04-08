'use client';

import React, { useRef, useState } from 'react';
import toast from 'react-hot-toast';
import CustomerForm from './CustomerForm';
import { Customer } from './CustomerList';
import { createCompanyCustomer } from '@/lib/data/company';

interface AddCustomerModalProps {
    companyId: string;
    onAddCustomer: (newCustomer: Customer) => void;
}

const AddCustomerModal: React.FC<AddCustomerModalProps> = ({ companyId, onAddCustomer }) => {
    const modalRef = useRef<HTMLDialogElement>(null);
    const [isSaving, setIsSaving] = useState(false);

    const handleOpen = () => modalRef.current?.showModal();
    const handleClose = () => modalRef.current?.close();

    const handleSave = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const formData = new FormData(e.currentTarget);
        const newCustomer = {
            customer_desc: formData.get('description') as string,
            customer_notes: formData.get('notes') as string,
            customer_personal: {
                name: formData.get('name') as string,
                aka: formData.get('aka') as string,
                country: formData.get('country') as string,
                state: formData.get('state') as string,
                link_to_folder: formData.get('link_to_folder') as string,
                other: formData.get('other') as string,
            },
            customer_options: {
                revenue_type: formData.get('revenue_type') as string,
                billing_frequency: formData.get('billing_frequency') as string,
                status: formData.get('status') as string,
            },
            customer_contract: {
                start_date: formData.get('contract_start_date') as string,
                end_date: formData.get('contract_end_date') as string,
                relationship_manager: formData.get('relationship_manager') as string,
            },
            external_contract: {
                contact_name: formData.get('external_contact_name') as string,
                contact_email: formData.get('external_contact_email') as string,
                contact_phone: formData.get('external_contact_phone') as string,
            }
        };

        setIsSaving(true);
        const toastId = toast.loading('Adding new customer...');

        try {
            const result = await createCompanyCustomer(companyId, newCustomer);
            onAddCustomer(result.data); // Assuming API returns { data: Customer }
            toast.success('Customer added successfully!', { id: toastId });
            handleClose();
        } catch (error) {
            console.error("Failed to add customer:", error);
            toast.error(error instanceof Error ? error.message : 'Could not add customer.', { id: toastId });
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <>
            <button className="btn btn-primary" onClick={handleOpen}>Add New Customer</button>
            <dialog ref={modalRef} className="modal">
                <div className="modal-box w-11/12 max-w-4xl">
                    <CustomerForm onSubmit={handleSave} onClose={handleClose} isSaving={isSaving} isEdit={false} />
                </div>
                <form method="dialog" className="modal-backdrop"><button onClick={handleClose}>close</button></form>
            </dialog>
        </>
    );
};


export default AddCustomerModal;