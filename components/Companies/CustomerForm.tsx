'use client';

import React, { useState, useEffect } from 'react';
import { Customer } from './CustomerList';

interface CustomerFormProps {
    onSubmit: (e: React.FormEvent<HTMLFormElement>) => void;
    onClose: () => void;
    customer?: Customer | null;
    isEdit: boolean;
    isSaving?: boolean;
}

const CustomerForm: React.FC<CustomerFormProps> = ({ onSubmit, onClose, customer, isEdit, isSaving = false }) => {
    const [formData, setFormData] = useState({
        name: '',
        aka: '',
        country: '',
        state: '',
        link_to_folder: '',
        other: '',
        description: '',
        notes: '',
        revenue_type: '',
        billing_frequency: '',
        status: '',
        contract_start_date: '',
        contract_end_date: '',
        relationship_manager: '',
        external_contact_name: '',
        external_contact_email: '',
        external_contact_phone: '',
    });

    useEffect(() => {
        if (isEdit && customer) {
            setFormData({
                name: customer.customer_personal?.name || '',
                aka: customer.customer_personal?.aka || '',
                country: customer.customer_personal?.country || '',
                state: customer.customer_personal?.state || '',
                link_to_folder: customer.customer_personal?.link_to_folder || '',
                other: customer.customer_personal?.other || '',
                description: customer.customer_desc || '',
                notes: customer.customer_notes || '',
                revenue_type: customer.customer_options?.revenue_type || '',
                billing_frequency: customer.customer_options?.billing_frequency || '',
                status: customer.customer_options?.status || '',
                contract_start_date: customer.customer_contract?.start_date?.split('T')[0] || '',
                contract_end_date: customer.customer_contract?.end_date?.split('T')[0] || '',
                relationship_manager: customer.customer_contract?.relationship_manager || '',
                external_contact_name: customer.external_contract?.contact_name || '',
                external_contact_email: customer.external_contract?.contact_email || '',
                external_contact_phone: customer.external_contract?.contact_phone || '',
            });
        }
    }, [customer, isEdit]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const formTitle = isEdit ? `Edit Customer: ${formData.name || customer?.customer_personal.name}` : 'Add New Customer';
    const submitButtonText = isEdit ? 'Save Changes' : 'Add Customer';

    return (
        <form onSubmit={onSubmit} className="py-1">
            <h3 className="font-bold text-lg mb-4">{formTitle}</h3>
            <div className="grid gap-2">
                <div className="d-new-customer-form grid grid-cols-2 gap-4">
                    <div className="d-new-customer d-nc-left">
                        <div className="d-nc-group">
                            <div className="text-gray-700 font-bold text-xl">Personal Information</div>
                            <div className="d-nc-item mb-2">
                                <label htmlFor="" className="w-full text-sm text-gray-700 font-semibold">Name</label>
                                <input type="text" name="name" value={formData.name} onChange={handleChange} className="w-full px-4 py-3 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 placeholder-gray-400 text-gray-900"/>
                            </div>
                            <div className="d-nc-item mb-2">
                                <label htmlFor="" className="w-full text-sm text-gray-700 font-semibold">Aka</label>
                                <input type="text" name="aka" value={formData.aka} onChange={handleChange} className="w-full px-4 py-3 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 placeholder-gray-400 text-gray-900"/>
                            </div>
                            <div className="d-nc-item mb-2">
                                <label htmlFor="" className="w-full text-sm text-gray-700 font-semibold">Country</label>
                                <input type="text" name="country" value={formData.country} onChange={handleChange} className="w-full px-4 py-3 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 placeholder-gray-400 text-gray-900"/>
                            </div>
                            <div className="d-nc-item mb-2">
                                <label htmlFor="" className="w-full text-sm text-gray-700 font-semibold">State</label>
                                <input type="text" name="state" value={formData.state} onChange={handleChange} className="w-full px-4 py-3 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 placeholder-gray-400 text-gray-900"/>
                            </div>
                            <div className="d-nc-item mb-2">
                                <label htmlFor="" className="w-full text-sm text-gray-700 font-semibold">Link to folder</label>
                                <input type="text" name="link_to_folder" value={formData.link_to_folder} onChange={handleChange} className="w-full px-4 py-3 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 placeholder-gray-400 text-gray-900"/>
                            </div>
                            <div className="d-nc-item mb-2">
                                <label htmlFor="" className="w-full text-sm text-gray-700 font-semibold">Other</label>
                                <input type="text" name="other" value={formData.other} onChange={handleChange} className="w-full px-4 py-3 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 placeholder-gray-400 text-gray-900"/>
                            </div>
                            <div className="d-nc-item mb-2">
                                <label htmlFor="" className="w-full text-sm text-gray-700 font-semibold">Description</label>
                                <textarea name="description" id="" value={formData.description} onChange={handleChange} className="w-full h-40 px-4 py-3 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 placeholder-gray-400 text-gray-900"></textarea>
                            </div>
                            <div className="d-nc-item mb-2">
                                <label htmlFor="" className="w-full text-sm text-gray-700 font-semibold">Notes</label>
                                <textarea name="notes" value={formData.notes} onChange={handleChange} className="w-full h-40 px-4 py-3 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 placeholder-gray-400 text-gray-900"></textarea>
                            </div>
                        </div>
                    </div>
                    <div className="d-new-customer d-nc-right">
                        <div className="d-nc-group mb-3">
                            <div className="text-gray-700 font-bold text-xl">Customer Options</div>
                            <div className="d-nc-item mb-2">
                                <label htmlFor="" className="w-full text-sm text-gray-700 font-semibold">Revenue Type</label>
                                <input type="text" name="revenue_type" value={formData.revenue_type} onChange={handleChange} className="w-full px-4 py-3 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 placeholder-gray-400 text-gray-900"/>
                            </div>
                            <div className="d-nc-item mb-2">
                                <label htmlFor="" className="w-full text-sm text-gray-700 font-semibold">Billing Frequency</label>
                                <input type="text" name="billing_frequency" value={formData.billing_frequency} onChange={handleChange} className="w-full px-4 py-3 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 placeholder-gray-400 text-gray-900"/>
                            </div>
                            <div className="d-nc-item mb-2">
                                <label htmlFor="" className="w-full text-sm text-gray-700 font-semibold">Status</label>
                                <input type="text" name="status" value={formData.status} onChange={handleChange} className="w-full px-4 py-3 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 placeholder-gray-400 text-gray-900"/>
                            </div>
                        </div>
                        <div className="d-nc-group mb-3">
                            <div className="text-gray-700 font-bold text-xl">Customer Contract</div>
                            <div className="d-nc-item mb-2">
                                <label htmlFor="" className="w-full text-sm text-gray-700 font-semibold">Start Date</label>
                                <input type="date" name="contract_start_date" value={formData.contract_start_date} onChange={handleChange} className="w-full px-4 py-3 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 placeholder-gray-400 text-gray-900"/>
                            </div>
                            <div className="d-nc-item mb-2">
                                <label htmlFor="" className="w-full text-sm text-gray-700 font-semibold">End Date</label>
                                <input type="date" name="contract_end_date" value={formData.contract_end_date} onChange={handleChange} className="w-full px-4 py-3 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 placeholder-gray-400 text-gray-900"/>
                            </div>
                            <div className="d-nc-item mb-2">
                                <label htmlFor="" className="w-full text-sm text-gray-700 font-semibold">Relationship Manager</label>
                                <input type="text" name="relationship_manager" value={formData.relationship_manager} onChange={handleChange} className="w-full px-4 py-3 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 placeholder-gray-400 text-gray-900"/>
                            </div>
                        </div>
                        <div className="d-nc-group">
                            <div className="text-gray-700 font-bold text-xl">External Contract</div>
                            <div className="d-nc-item mb-2">
                                <label htmlFor="" className="w-full text-sm text-gray-700 font-semibold">Contact Name</label>
                                <input type="text" name="external_contact_name" value={formData.external_contact_name} onChange={handleChange} className="w-full px-4 py-3 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 placeholder-gray-400 text-gray-900"/>
                            </div>
                            <div className="d-nc-item mb-2">
                                <label htmlFor="" className="w-full text-sm text-gray-700 font-semibold">Contact Email</label>
                                <input type="text" name="external_contact_email" value={formData.external_contact_email} onChange={handleChange} className="w-full px-4 py-3 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 placeholder-gray-400 text-gray-900"/>
                            </div>
                            <div className="d-nc-item mb-2">
                                <label htmlFor="" className="w-full text-sm text-gray-700 font-semibold">Contact Phone</label>
                                <input type="text" name="external_contact_phone" value={formData.external_contact_phone} onChange={handleChange} className="w-full px-4 py-3 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 placeholder-gray-400 text-gray-900"/>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <div className="modal-action mt-6">
                <button type="button" className="btn" onClick={onClose} disabled={isSaving}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={isSaving}>
                    {isSaving ? <span className="loading loading-spinner"></span> : submitButtonText}
                </button>
            </div>
        </form>
    );
};

export default CustomerForm;