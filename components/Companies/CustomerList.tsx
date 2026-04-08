'use client';

import React, { useState, useRef } from 'react';
import toast from 'react-hot-toast';
import AddCustomerModal from './AddCustomerModal';
import CustomerForm from './CustomerForm';
import CompanyMenu from './CompanyMenu';
import { updateCompanyCustomer, deleteCompanyCustomer } from '@/lib/data/company';

export interface Customer {
    id: string;
    companyid: string;
    customer_desc: string;
    customer_notes: string;
    customer_personal: {
        name: string;
        aka: string;
        country: string;
        state: string;
        link_to_folder: string;
        other: string;
    };
    customer_options: {
        revenue_type: string;
        billing_frequency: string;
        status: 'Active' | 'Inactive' | 'Pending';
    };
    customer_contract: {
        start_date: string;
        end_date: string;
        relationship_manager: string;
    };
    external_contract: {
        contact_name: string;
        contact_email: string;
        contact_phone: string;
    };
}

interface CustomerListProps {
    initialCustomers: Customer[];
    companyId: string;
}

const CustomerList: React.FC<CustomerListProps> = ({ initialCustomers, companyId }) => {
    const [view, setView] = useState('list');
    const [customers, setCustomers] = useState<Customer[]>(initialCustomers);
    const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
    const [isSaving, setIsSaving] = useState(false);
    const [customerToDelete, setCustomerToDelete] = useState<Customer | null>(null);
    const [deletingCustomerId, setDeletingCustomerId] = useState<string | null>(null);
    const modalRef = useRef<HTMLDialogElement>(null);
    const deleteModalRef = useRef<HTMLDialogElement>(null);

    const handleEditClick = (customer: Customer) => {
        setSelectedCustomer(customer);
        modalRef.current?.showModal();
    };

    const handleCloseModal = () => {
        modalRef.current?.close();
        setSelectedCustomer(null);
    };

    const handleUpdateCustomer = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!selectedCustomer) return;

        const formData = new FormData(e.currentTarget);
        // Construct the nested object structure your API expects
        const updatedCustomerData = {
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
                status: formData.get('status') as Customer['customer_options']['status'],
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
        const toastId = toast.loading('Updating customer...');

        try {
            const result = await updateCompanyCustomer(selectedCustomer.id, updatedCustomerData);
            const updatedCustomer = result.data[0]; // Assuming API returns { data: Customer }
            console.log(updatedCustomer)

            setCustomers(prev => prev.map(c => (c.id === updatedCustomer.id ? updatedCustomer : c)));
            toast.success('Customer updated successfully!', { id: toastId });
            handleCloseModal();
        } catch (error) {
            console.error("Failed to update customer:", error);
            toast.error(error instanceof Error ? error.message : 'Could not update customer.', { id: toastId });
        } finally {
            setIsSaving(false);
        }
    };

    const handleAddCustomer = (newCustomer: Customer) => {
        setCustomers(prev => [newCustomer, ...prev]);
    };

    const handleDeleteClick = (customer: Customer) => {
        setCustomerToDelete(customer);
        deleteModalRef.current?.showModal();
    };

    const handleConfirmDelete = async () => {
        if (!customerToDelete) return;

        setDeletingCustomerId(customerToDelete.id);
        const toastId = toast.loading('Deleting customer...');

        try {
            await deleteCompanyCustomer(customerToDelete.id);
            setCustomers(prev => prev.filter(c => c.id !== customerToDelete.id));
            toast.success('Customer deleted successfully!', { id: toastId });
        } catch (error) {
            console.error("Failed to delete customer:", error);
            toast.error(error instanceof Error ? error.message : 'Could not delete customer.', { id: toastId });
        } finally {
            setDeletingCustomerId(null);
            setCustomerToDelete(null);
            deleteModalRef.current?.close();
        }
    };

    const statusBadge = (status: Customer['customer_options']['status']) => {
        switch (status) {
            case 'Active': return 'badge-success';
            case 'Inactive': return 'badge-error';
            case 'Pending': return 'badge-warning';
            default: return 'badge-ghost';
        }
    };

    return (
        <div className="p-4 md:p-8">
            <CompanyMenu />
            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between md:items-center mb-6 gap-4">
                <h1 className="text-3xl font-bold">Customers</h1>
                <div className="flex items-center gap-4">
                    <AddCustomerModal companyId={companyId} onAddCustomer={handleAddCustomer} />
                    <div className="join">
                        <button className={`join-item btn ${view === 'list' ? 'btn-active' : ''}`} onClick={() => setView('list')}>List</button>
                        <button className={`join-item btn ${view === 'grid' ? 'btn-active' : ''}`} onClick={() => setView('grid')}>Grid</button>
                    </div>
                </div>
            </div>

            {/* Content */}
            {view === 'grid' ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                    {customers.map(customer => (
                        <div key={customer.id} className="card bg-base-100 shadow-xl">
                            {/* <figure className="px-10 pt-10">
                                <div className="avatar">
                                    <div className="w-24 rounded-full ring ring-primary ring-offset-base-100 ring-offset-2">
                                        <img src={customer.imageUrl} alt={customer.name} />
                                    </div>
                                </div>
                            </figure> */}
                            <div className="card-body items-center text-center">
                                <h2 className="card-title">{customer.customer_personal.name}</h2>
                                <p className="text-sm text-base-content/60">{customer.customer_personal.aka}</p>
                                <div className={`badge ${statusBadge(customer.customer_options.status)}`}>{customer.customer_options.status}</div>
                                <div className="card-actions mt-4">
                                    <button className="btn btn-primary btn-sm" onClick={() => handleEditClick(customer)}>Edit Details</button>
                                    <button className="btn btn-error btn-sm btn-outline" onClick={() => handleDeleteClick(customer)}>Delete</button>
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
                                <th>Customer Name</th>
                                <th>Primary Contact</th>
                                <th>Status</th>
                                <th>Contract End</th>
                                <th></th>
                            </tr>
                        </thead>
                        <tbody>
                            {customers.map(customer => (
                                <tr key={customer.id} className="hover">
                                    <td>
                                        <div className="flex items-center gap-3">
                                            {/* <div className="avatar"><div className="mask mask-squircle w-12 h-12"><img src={customer.imageUrl} alt={customer.name} /></div></div> */}
                                            <div>
                                                <div className="font-bold">{customer.customer_personal.name}</div>
                                                <div className="text-sm opacity-50">{customer.customer_personal.aka}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td>
                                        {customer.external_contract.contact_name}
                                        <br />
                                        <span className="badge badge-ghost badge-sm">{customer.external_contract.contact_email}</span>
                                    </td>
                                    <td><span className={`badge ${statusBadge(customer.customer_options.status)}`}>{customer.customer_options.status}</span></td>
                                    <td>{new Date(customer.customer_contract.end_date).toLocaleDateString()}</td>
                                    <th className="space-x-2 text-right">
                                        <button className="btn btn-ghost btn-xs" onClick={() => handleEditClick(customer)}>Details</button>
                                        {deletingCustomerId === customer.id ? (
                                            <span className="loading loading-spinner loading-xs text-error"></span>
                                        ) : (
                                            <button className="btn btn-ghost btn-xs text-error" onClick={() => handleDeleteClick(customer)} disabled={!!deletingCustomerId}>
                                                Delete
                                            </button>
                                        )}
                                    </th>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {/* Edit Customer Modal */}
            <dialog ref={modalRef} className="modal">
                <div className="modal-box w-11/12 max-w-4xl">
                    {selectedCustomer && (
                        <CustomerForm onSubmit={handleUpdateCustomer} onClose={handleCloseModal} customer={selectedCustomer} isEdit={true} isSaving={isSaving} />
                    )}
                </div>
                <form method="dialog" className="modal-backdrop"><button onClick={handleCloseModal}>close</button></form>
            </dialog>

            {/* Delete Confirmation Modal */}
            <dialog ref={deleteModalRef} className="modal">
                <div className="modal-box">
                    <h3 className="font-bold text-lg">Confirm Deletion</h3>
                    <p className="py-4">Are you sure you want to delete the customer "<strong>{customerToDelete?.customer_personal.name}</strong>"? This action cannot be undone.</p>
                    <div className="modal-action">
                        <button className="btn" onClick={() => deleteModalRef.current?.close()} disabled={!!deletingCustomerId}>
                            Cancel
                        </button>
                        <button className="btn btn-error" onClick={handleConfirmDelete} disabled={!!deletingCustomerId}>
                            {deletingCustomerId ? <span className="loading loading-spinner"></span> : 'Delete Customer'}
                        </button>
                    </div>
                </div>
                <form method="dialog" className="modal-backdrop"><button>close</button></form>
            </dialog>
        </div>
    );
};

export default CustomerList;