'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Toaster, toast } from 'react-hot-toast';
import AddVendorModal from './AddVendorModal';
import CompanyMenu from './CompanyMenu';
import { updateCompanyVendor, deleteCompanyVendor } from '@/lib/data/company';

// I've added the 'notes' field as requested.
export interface ContractorVendor {
    id: string;
    vendor_desc: string;
    vendor_notes: string;
    vendor_personal: {
        name: string;
        aka: string;
        country: string;
        link_to_folder: string;
        status: 'Active' | 'Inactive' | 'Pending';
        w9_on_file: boolean;
        scope_of_work: string;
        tax: string;
    };
    vendor_options: {
        primary_contact_name: string;
        primary_contact_email: string;
        spend_owner: string;
        spend_approver: string;
	};
    vendor_contract: {
        contract_name: string;
        start_date: string;
        end_date: string;
	};
    vendor_accounts: {
        bank_used_for_payment: string;
        gl_account: string;
        contracting_entity: string;
    };
}

interface ContractorVendorListProps {
    initialData: ContractorVendor[];
    companyid: string;
}

const ContractorVendorList: React.FC<ContractorVendorListProps> = ({ initialData, companyid }) => {
    const [view, setView] = useState('list');
    const [items, setItems] = useState<ContractorVendor[]>(initialData);
    const [selectedItem, setSelectedItem] = useState<ContractorVendor | null>(null);
    const [isSaving, setIsSaving] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);
    const [itemToDelete, setItemToDelete] = useState<ContractorVendor | null>(null);
    const [editFormData, setEditFormData] = useState<any>({});

    const editModalRef = useRef<HTMLDialogElement>(null);
    const addModalRef = useRef<HTMLDialogElement>(null);
    const deleteModalRef = useRef<HTMLDialogElement>(null);

    const handleEditClick = (item: ContractorVendor) => {
        setSelectedItem(item);
        editModalRef.current?.showModal();
    };

    const handleDeleteClick = (item: ContractorVendor) => {
        setItemToDelete(item);
        deleteModalRef.current?.showModal();
    };

    // Populate form when an item is selected for editing
    useEffect(() => {
        if (selectedItem) {
            setEditFormData({
                name: selectedItem.vendor_personal.name,
                aka: selectedItem.vendor_personal.aka,
                link_to_folder: selectedItem.vendor_personal.link_to_folder,
                country: selectedItem.vendor_personal.country,
                status: selectedItem.vendor_personal.status,
                w9_on_file: selectedItem.vendor_personal.w9_on_file,
                tax: selectedItem.vendor_personal.tax,
                description: selectedItem.vendor_desc,
                notes: selectedItem.vendor_notes,
                contract_name: selectedItem.vendor_contract.contract_name,
                start_date: selectedItem.vendor_contract.start_date.split('T')[0],
                end_date: selectedItem.vendor_contract.end_date.split('T')[0],
                scope_of_work: selectedItem.vendor_personal.scope_of_work,
                bank_used_for_payment: selectedItem.vendor_accounts.bank_used_for_payment,
                gl_account: selectedItem.vendor_accounts.gl_account,
                contracting_entity: selectedItem.vendor_accounts.contracting_entity,
                spend_owner: selectedItem.vendor_options.spend_owner,
                spend_approver: selectedItem.vendor_options.spend_approver,
                primary_contact_name: selectedItem.vendor_options.primary_contact_name,
                primary_contact_email: selectedItem.vendor_options.primary_contact_email,
            });
        }
    }, [selectedItem]);

    const handleFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value, type } = e.target;
        const isCheckbox = type === 'checkbox';
        // @ts-ignore
        const val = isCheckbox ? e.target.checked : value;
        setEditFormData((prev: any) => ({ ...prev, [name]: val }));
    };

    const handleCloseModal = () => {
        editModalRef.current?.close();
        setSelectedItem(null);
    };

    const handleSave = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!selectedItem) return;

        setIsSaving(true);
        const toastId = toast.loading('Saving changes...');

        const updatedVendorData = {
            vendor_desc: editFormData.description,
            vendor_notes: editFormData.notes,
            vendor_personal: {
                name: editFormData.name,
                aka: editFormData.aka,
                country: editFormData.country,
                link_to_folder: editFormData.link_to_folder,
                status: editFormData.status,
                w9_on_file: editFormData.w9_on_file,
                scope_of_work: editFormData.scope_of_work,
                tax: editFormData.tax,
            },
            vendor_options: {
                primary_contact_name: editFormData.primary_contact_name,
                primary_contact_email: editFormData.primary_contact_email,
                spend_owner: editFormData.spend_owner,
                spend_approver: editFormData.spend_approver,
            },
            vendor_contract: {
                contract_name: editFormData.contract_name,
                start_date: editFormData.start_date,
                end_date: editFormData.end_date,
            },
            vendor_accounts: {
                bank_used_for_payment: editFormData.bank_used_for_payment,
                gl_account: editFormData.gl_account,
                contracting_entity: editFormData.contracting_entity,
            },
        };

        try {
            const result = await updateCompanyVendor(selectedItem.id, updatedVendorData);
            console.log(result.data)
            setItems(items.map(c => c.id === result.data.id ? result.data : c));
            toast.success('Vendor updated successfully!', { id: toastId });
            handleCloseModal();
        } catch (error: any) {
            toast.error(error.message || 'Failed to update vendor.', { id: toastId });
        } finally {
            setIsSaving(false);
        }
    };

    const handleCloseDeleteModal = () => {
        deleteModalRef.current?.close();
        setItemToDelete(null);
    };

    const handleConfirmDelete = async () => {
        if (!itemToDelete) return;

        setIsDeleting(true);
        const toastId = toast.loading('Deleting vendor...');

        try {
            await deleteCompanyVendor(itemToDelete.id);
            setItems(items.filter(item => item.id !== itemToDelete.id));
            toast.success('Vendor deleted successfully!', { id: toastId });
            handleCloseDeleteModal();
        } catch (error: any) {
            toast.error(error.message || 'Failed to delete vendor.', { id: toastId });
        } finally {
            setIsDeleting(false);
        }
    };


    const handleVendorAdded = (newVendor: ContractorVendor) => {
        setItems(prevItems => [newVendor, ...prevItems]);
    };

    const statusBadge = (status: ContractorVendor['vendor_personal']['status']) => {
        switch (status) {
            case 'Active': return 'badge-success';
            case 'Inactive': return 'badge-error';
            case 'Pending': return 'badge-warning';
            default: return 'badge-ghost';
        }
    };

    return (
        <div className="p-4 md:p-8">
            <Toaster position="top-right" />
            <CompanyMenu />
            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between md:items-center mb-6 gap-4">
                <h1 className="text-3xl font-bold">Contractors & Vendors</h1>
                <div className="flex items-center gap-4">
                    <button className="btn btn-primary" onClick={() => addModalRef.current?.showModal()}>Add New</button>
                    <div className="join">
                        <button className={`join-item btn ${view === 'list' ? 'btn-active' : ''}`} onClick={() => setView('list')}>List</button>
                        <button className={`join-item btn ${view === 'grid' ? 'btn-active' : ''}`} onClick={() => setView('grid')}>Grid</button>
                    </div>
                </div>
            </div>

            {/* Content */}
            {view === 'grid' ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                    {items.map(item => (
                        <div key={item.id} className="card bg-base-100 shadow-xl">
                            {/* <figure className="px-10 pt-10">
                                <div className="avatar">
                                    <div className="w-24 rounded-full ring ring-primary ring-offset-base-100 ring-offset-2">
                                        <img src={item.imageUrl} alt={item.name} />
                                    </div>
                                </div>
                            </figure> */}
                            <div className="card-body items-center text-center">
                                <h2 className="card-title">{item.vendor_personal.name}</h2>
                                <p className="text-sm text-base-content/60">{item.vendor_personal.aka}</p>
                                <div className={`badge ${statusBadge(item.vendor_personal.status)}`}>{item.vendor_personal.status}</div>
                                <div className="card-actions mt-4 flex gap-2">
                                    <button className="btn btn-primary btn-sm" onClick={() => handleEditClick(item)}>Edit Details</button>
                                    <button className="btn btn-error btn-outline btn-sm" onClick={() => handleDeleteClick(item)}>Delete</button>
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
                                <th>Primary Contact</th>
                                <th>Status</th>
                                <th>Contract End</th>
                                <th></th>
                            </tr>
                        </thead>
                        <tbody>
                            {items.map(item => (
                                <tr key={item.id} className="hover">
                                    <td>
                                        <div className="flex items-center gap-3">
                                            {/* <div className="avatar placeholder">
                                                <div className="bg-neutral text-neutral-content rounded-full w-12">
                                                    <span>{item.name.charAt(0)}</span>
                                                </div>
                                            </div> */}
                                            <div>
                                                <div className="font-bold">{item.vendor_personal.name}</div>
                                                <div className="text-sm opacity-50">{item.vendor_personal.aka}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td>
                                        {item.vendor_options.primary_contact_name}
                                        <br />
                                        <span className="badge badge-ghost badge-sm">{item.vendor_options.primary_contact_email}</span>
                                    </td>
                                    <td><span className={`badge ${statusBadge(item.vendor_personal.status)}`}>{item.vendor_personal.status}</span></td>
                                    <td>{new Date(item.vendor_contract.end_date).toLocaleDateString()}</td>
                                    <td className='text-right'>
                                        <button className="btn btn-ghost btn-xs" onClick={() => handleEditClick(item)}>Details</button>
                                        <button className="btn btn-ghost btn-xs text-error" onClick={() => handleDeleteClick(item)}>Delete</button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {/* Edit Modal */}
            <dialog ref={editModalRef} className="modal">
                <div className="modal-box w-11/12 max-w-4xl">
                    <h3 className="font-bold text-lg mb-4">Edit Details: {selectedItem?.vendor_personal.name}</h3>
                    {selectedItem && (
                        <form onSubmit={handleSave} className="py-4">
                            <div className="d-new-customer-form grid grid-cols-2 gap-4">
                                <div className="d-new-customer d-nc-left">
                                    <div className="d-nc-group">
                                        <div className="text-gray-700 font-bold text-xl">Vendor Information</div>
                                        <div className="d-nc-item mb-2">
                                            <label htmlFor="" className="w-full text-sm text-gray-700 font-semibold">Name</label>
                                            <input type="text" name='name' value={editFormData.name || ''} onChange={handleFormChange} className="w-full px-4 py-3 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 placeholder-gray-400 text-gray-900"/>
                                        </div>
                                        <div className="d-nc-item mb-2">
                                            <label htmlFor="" className="w-full text-sm text-gray-700 font-semibold">Aka</label>
                                            <input type="text" name='aka' value={editFormData.aka || ''} onChange={handleFormChange} className="w-full px-4 py-3 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 placeholder-gray-400 text-gray-900"/>
                                        </div>
                                        <div className="d-nc-item mb-2">
                                            <label htmlFor="" className="w-full text-sm text-gray-700 font-semibold">Link to folder</label>
                                            <input type="text" name='link_to_folder' value={editFormData.link_to_folder || ''} onChange={handleFormChange} className="w-full px-4 py-3 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 placeholder-gray-400 text-gray-900"/>
                                        </div>
                                        <div className="d-nc-item mb-2">
                                            <label htmlFor="" className="w-full text-sm text-gray-700 font-semibold">Country</label>
                                            <input type="text" name='country' value={editFormData.country || ''} onChange={handleFormChange} className="w-full px-4 py-3 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 placeholder-gray-400 text-gray-900"/>
                                        </div>
                                        <div className="d-nc-item mb-2">
                                            <label htmlFor="" className="w-full text-sm text-gray-700 font-semibold">Status</label>
                                            <input type="text" name='status' value={editFormData.status || ''} onChange={handleFormChange} className="w-full px-4 py-3 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 placeholder-gray-400 text-gray-900"/>
                                        </div>
                                        <div className="d-nc-item mb-2">
                                            <label htmlFor="" className="w-full text-sm text-gray-700 font-semibold">W9 on File</label>
                                            <input type="text" name='w9_on_file' value={editFormData.w9_on_file || ''} onChange={handleFormChange} className="w-full px-4 py-3 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 placeholder-gray-400 text-gray-900"/>
                                        </div>
                                        <div className="d-nc-item mb-2">
                                            <label htmlFor="" className="w-full text-sm text-gray-700 font-semibold">Tax</label>
                                            <input type="text" name='tax' value={editFormData.tax || ''} onChange={handleFormChange} className="w-full px-4 py-3 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 placeholder-gray-400 text-gray-900"/>
                                        </div>
                                        <div className="d-nc-item mb-2">
                                            <label htmlFor="" className="w-full text-sm text-gray-700 font-semibold">Description</label>
                                            <textarea name="description" id="" value={editFormData.description || ''} onChange={handleFormChange} className="w-full h-40 px-4 py-3 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 placeholder-gray-400 text-gray-900"></textarea>
                                        </div>
                                        <div className="d-nc-item mb-2">
                                            <label htmlFor="" className="w-full text-sm text-gray-700 font-semibold">Notes</label>
                                            <textarea name="notes" id="" value={editFormData.notes || ''} onChange={handleFormChange} className="w-full h-40 px-4 py-3 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 placeholder-gray-400 text-gray-900"></textarea>
                                        </div>
                                    </div>
                                </div>
                                <div className="d-new-customer d-nc-right">
                                    <div className="d-nc-group mb-3">
                                        <div className="text-gray-700 font-bold text-xl">Vendor Contracts</div>
                                        <div className="d-nc-item mb-2">
                                            <label htmlFor="" className="w-full text-sm text-gray-700 font-semibold">Contract Name</label>
                                            <input type="text" name="contract_name" value={editFormData.contract_name || ''} onChange={handleFormChange} className="w-full px-4 py-3 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 placeholder-gray-400 text-gray-900"/>
                                        </div>
                                        <div className="d-nc-item mb-2">
                                            <label htmlFor="" className="w-full text-sm text-gray-700 font-semibold">Contract Execution Date</label>
                                            <input type="date" name="start_date" value={editFormData.start_date || ''} onChange={handleFormChange} className="w-full px-4 py-3 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 placeholder-gray-400 text-gray-900"/>
                                        </div>
                                        <div className="d-nc-item mb-2">
                                            <label htmlFor="" className="w-full text-sm text-gray-700 font-semibold">Contract Expiration Date</label>
                                            <input type="date" name="end_date" value={editFormData.end_date || ''} onChange={handleFormChange} className="w-full px-4 py-3 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 placeholder-gray-400 text-gray-900"/>
                                        </div>
                                        <div className="d-nc-item mb-2">
                                            <label htmlFor="" className="w-full text-sm text-gray-700 font-semibold">Scope Of Work</label>
                                            <input type="text" name="scope_of_work" value={editFormData.scope_of_work || ''} onChange={handleFormChange} className="w-full px-4 py-3 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 placeholder-gray-400 text-gray-900"/>
                                        </div>
                                    </div>
                                    <div className="d-nc-group mb-3">
                                        <div className="text-gray-700 font-bold text-xl">Vendor Accounts</div>
                                        <div className="d-nc-item mb-2">
                                            <label htmlFor="" className="w-full text-sm text-gray-700 font-semibold">Bank used for Payments</label>
                                            <input type="text" name="bank_used_for_payment" value={editFormData.bank_used_for_payment || ''} onChange={handleFormChange} className="w-full px-4 py-3 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 placeholder-gray-400 text-gray-900"/>
                                        </div>
                                        <div className="d-nc-item mb-2">
                                            <label htmlFor="" className="w-full text-sm text-gray-700 font-semibold">GL Accounts</label>
                                            <input type="text" name="gl_account" value={editFormData.gl_account || ''} onChange={handleFormChange} className="w-full px-4 py-3 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 placeholder-gray-400 text-gray-900"/>
                                        </div>
                                        <div className="d-nc-item mb-2">
                                            <label htmlFor="" className="w-full text-sm text-gray-700 font-semibold">Contracting Entity</label>
                                            <input type="text" name="contracting_entity" value={editFormData.contracting_entity || ''} onChange={handleFormChange} className="w-full px-4 py-3 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 placeholder-gray-400 text-gray-900"/>
                                        </div>
                                        <div className="d-nc-item mb-2">
                                            <label htmlFor="" className="w-full text-sm text-gray-700 font-semibold">Spend Owner</label>
                                            <input type="text" name="spend_owner" value={editFormData.spend_owner || ''} onChange={handleFormChange} className="w-full px-4 py-3 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 placeholder-gray-400 text-gray-900"/>
                                        </div>
                                        <div className="d-nc-item mb-2">
                                            <label htmlFor="" className="w-full text-sm text-gray-700 font-semibold">Spend Approver</label>
                                            <input type="text" name="spend_approver" value={editFormData.spend_approver || ''} onChange={handleFormChange} className="w-full px-4 py-3 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 placeholder-gray-400 text-gray-900"/>
                                        </div>
                                        <div className="d-nc-item mb-2">
                                            <label htmlFor="" className="w-full text-sm text-gray-700 font-semibold">Primary Contact Name</label>
                                            <input type="text" name="primary_contact_name" value={editFormData.primary_contact_name || ''} onChange={handleFormChange} className="w-full px-4 py-3 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 placeholder-gray-400 text-gray-900"/>
                                        </div>
                                        <div className="d-nc-item mb-2">
                                            <label htmlFor="" className="w-full text-sm text-gray-700 font-semibold">Primary Contact Email</label>
                                            <input type="text" name="primary_contact_email" value={editFormData.primary_contact_email || ''} onChange={handleFormChange} className="w-full px-4 py-3 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 placeholder-gray-400 text-gray-900"/>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div className="modal-action mt-6">
                                <button type="button" className="btn" onClick={handleCloseModal} disabled={isSaving}>Cancel</button>
                                <button type="submit" className="btn btn-primary" disabled={isSaving}>
                                    {isSaving ? (
                                        <>
                                            <span className="loading loading-spinner"></span>
                                            Saving...
                                        </>
                                    ) : 'Save Changes'}
                                </button>
                            </div>
                        </form>
                    )}
                </div>
                <form method="dialog" className="modal-backdrop"><button onClick={handleCloseModal}>close</button></form>
            </dialog>

            {/* Delete Confirmation Modal */}
            <dialog ref={deleteModalRef} className="modal">
                <div className="modal-box">
                    <h3 className="font-bold text-lg">Confirm Deletion</h3>
                    <p className="py-4">Are you sure you want to delete <span className="font-semibold">{itemToDelete?.vendor_personal.name}</span>? This action cannot be undone.</p>
                    <div className="modal-action">
                        <button className="btn" onClick={handleCloseDeleteModal} disabled={isDeleting}>Cancel</button>
                        <button className="btn btn-error" onClick={handleConfirmDelete} disabled={isDeleting}>
                            {isDeleting ? (
                                <>
                                    <span className="loading loading-spinner"></span>
                                    Deleting...
                                </>
                            ) : 'Delete'}
                        </button>
                    </div>
                </div>
                <form method="dialog" className="modal-backdrop"><button onClick={handleCloseDeleteModal}>close</button></form>
            </dialog>

            <AddVendorModal ref={addModalRef} companyId={companyid} onVendorAdded={handleVendorAdded} />
        </div>
    );
};

export default ContractorVendorList;