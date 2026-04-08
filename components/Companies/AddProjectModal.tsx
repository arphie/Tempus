'use client';

import React, { useState, forwardRef, useImperativeHandle, useRef } from 'react';
import { toast } from 'react-hot-toast';
import { createProject, Project } from '@/lib/data/project';

interface AddProjectModalProps {
    companyId: string;
    onProjectAdded: (newProject: Project) => void;
}

export interface AddProjectModalRef {
    showModal: () => void;
}

const AddProjectModal = forwardRef<AddProjectModalRef, AddProjectModalProps>(({ companyId, onProjectAdded }, ref) => {
    const modalRef = useRef<HTMLDialogElement>(null);
    const [isSaving, setIsSaving] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        description: '',
        owner: '',
    });

    useImperativeHandle(ref, () => ({
        showModal: () => {
            modalRef.current?.showModal();
        },
    }));

    const handleClose = () => {
        modalRef.current?.close();
        setFormData({ name: '', description: '', owner: '' }); // Reset form
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSaving(true);
        const toastId = toast.loading('Creating project...');

        try {
            const newProjectData = { ...formData, companyId, collaborators: [] }; // Collaborators can be added later
            const result = await createProject(newProjectData);
            onProjectAdded(result.data);
            toast.success('Project created successfully!', { id: toastId });
            handleClose();
        } catch (error: any) {
            toast.error(error.message || 'Failed to create project.', { id: toastId });
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <dialog ref={modalRef} className="modal">
            <div className="modal-box">
                <h3 className="font-bold text-lg">Add New Project</h3>
                <form onSubmit={handleSubmit} className="py-4 space-y-4">
                    <div>
                        <label className="text-sm font-bold">Project Name</label>
                        <input type="text" name="name" placeholder="Project Name" value={formData.name} onChange={handleChange} className="input input-bordered w-full" required />
                    </div>
                    <div className=''>
                        <label className="text-sm font-bold">Project Description</label>
                        <textarea name="description" placeholder="Description" value={formData.description} onChange={handleChange} className="textarea textarea-bordered w-full" required />
                    </div>
                    {/* <input type="text" name="owner" placeholder="Owner Name" value={formData.owner} onChange={handleChange} className="input input-bordered w-full" required /> */}
                    <div className="modal-action">
                        <button type="button" className="btn" onClick={handleClose} disabled={isSaving}>Cancel</button>
                        <button type="submit" className="btn btn-primary" disabled={isSaving}>
                            {isSaving ? 'Saving...' : 'Create Project'}
                        </button>
                    </div>
                </form>
            </div>
            <form method="dialog" className="modal-backdrop"><button onClick={handleClose}>close</button></form>
        </dialog>
    );
});

AddProjectModal.displayName = 'AddProjectModal';
export default AddProjectModal;