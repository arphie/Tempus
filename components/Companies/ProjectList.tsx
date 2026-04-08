'use client';

import React, { useState, useRef, useMemo } from 'react';
import { Toaster, toast } from 'react-hot-toast';
import { Project, deleteProject } from '@/lib/data/project';
import Link from 'next/link';
import { format, parseISO } from 'date-fns';
import AddProjectModal, { AddProjectModalRef } from './AddProjectModal';
import CompanyMenu from './CompanyMenu';

interface ProjectListProps {
    initialData: Project[];
    companyId: string;
}

const CARD_COLORS = ['primary', 'secondary', 'accent', 'info', 'success', 'warning', 'error'];

function formatDate(dateStr: string): string {
    try {
        return format(parseISO(dateStr), 'MMM d, yyyy');
    } catch {
        try {
            return format(new Date(dateStr), 'MMM d, yyyy');
        } catch {
            return dateStr;
        }
    }
}

const ProjectList: React.FC<ProjectListProps> = ({ initialData, companyId }) => {
    const [projects, setProjects] = useState<Project[]>(initialData);
    const [search, setSearch] = useState('');
    const [isDeleting, setIsDeleting] = useState(false);
    const [itemToDelete, setItemToDelete] = useState<Project | null>(null);

    const addModalRef = useRef<AddProjectModalRef>(null);
    const deleteModalRef = useRef<HTMLDialogElement>(null);

    const handleProjectAdded = (newProject: Project) => {
        setProjects(prev => [newProject, ...prev]);
    };

    const handleDeleteClick = (project: Project) => {
        setItemToDelete(project);
        deleteModalRef.current?.showModal();
    };

    const handleCloseDeleteModal = () => {
        deleteModalRef.current?.close();
        setItemToDelete(null);
    };

    const handleConfirmDelete = async () => {
        if (!itemToDelete) return;
        setIsDeleting(true);
        const toastId = toast.loading('Deleting project...');
        try {
            await deleteProject(itemToDelete.id);
            setProjects(prev => prev.filter(p => p.id !== itemToDelete.id));
            toast.success('Project deleted.', { id: toastId });
            handleCloseDeleteModal();
        } catch (error: any) {
            toast.error(error.message || 'Failed to delete project.', { id: toastId });
        } finally {
            setIsDeleting(false);
        }
    };

    const filtered = useMemo(() => {
        const q = search.toLowerCase();
        if (!q) return projects;
        return projects.filter(p =>
            p.proj_name.toLowerCase().includes(q) ||
            p.proj_desc?.toLowerCase().includes(q) ||
            `${p.proj_owner.fname} ${p.proj_owner.lname}`.toLowerCase().includes(q)
        );
    }, [projects, search]);

    // Stats
    const totalCollaborators = useMemo(() => {
        const ids = new Set<string>();
        projects.forEach(p => p.proj_collaborator.forEach((c: any) => ids.add(c.id ?? c.email ?? JSON.stringify(c))));
        return ids.size;
    }, [projects]);

    const thisMonth = useMemo(() => {
        const now = new Date();
        return projects.filter(p => {
            try {
                const d = new Date(p.created_at);
                return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth();
            } catch { return false; }
        }).length;
    }, [projects]);

    const avgTeam = projects.length === 0
        ? 0
        : Math.round(projects.reduce((sum, p) => sum + p.proj_collaborator.length, 0) / projects.length);

    return (
        <div className="min-h-screen">
            <Toaster position="top-right" />
            <div className="max-w-7xl mx-auto p-4 md:p-6 space-y-6">

                <CompanyMenu />

                {/* Header */}
                <div className="flex items-center justify-between flex-wrap gap-3">
                    <div>
                        <h1 className="text-2xl font-bold">Projects</h1>
                        <p className="text-sm text-base-content/50 mt-0.5">
                            {projects.length} project{projects.length !== 1 ? 's' : ''} in this company
                        </p>
                    </div>
                    <button className="btn btn-primary btn-sm" onClick={() => addModalRef.current?.showModal()}>
                        + New Project
                    </button>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div className="stat bg-base-100 rounded-xl shadow-sm p-4">
                        <div className="stat-title text-xs">Total Projects</div>
                        <div className="stat-value text-2xl">{projects.length}</div>
                    </div>
                    <div className="stat bg-base-100 rounded-xl shadow-sm p-4">
                        <div className="stat-title text-xs">Collaborators</div>
                        <div className="stat-value text-2xl">{totalCollaborators}</div>
                    </div>
                    <div className="stat bg-base-100 rounded-xl shadow-sm p-4">
                        <div className="stat-title text-xs">New This Month</div>
                        <div className="stat-value text-2xl">{thisMonth}</div>
                    </div>
                    <div className="stat bg-base-100 rounded-xl shadow-sm p-4">
                        <div className="stat-title text-xs">Avg Team Size</div>
                        <div className="stat-value text-2xl">{avgTeam}</div>
                    </div>
                </div>

                {/* Search */}
                <div>
                    <input
                        type="text"
                        className="input input-bordered w-full max-w-sm"
                        placeholder="Search projects..."
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                    />
                </div>

                {/* Project Cards */}
                {filtered.length === 0 ? (
                    <div className="card bg-base-100 shadow-sm">
                        <div className="card-body text-center py-12 text-base-content/40">
                            <p className="text-3xl mb-2">🗂️</p>
                            <p className="text-sm">
                                {search ? 'No projects match your search.' : 'No projects yet. Create your first one!'}
                            </p>
                        </div>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {filtered.map((project, i) => {
                            const color = CARD_COLORS[i % CARD_COLORS.length];
                            const collabs = project.proj_collaborator ?? [];
                            return (
                                <div
                                    key={project.id}
                                    className="card bg-base-100 shadow-sm hover:shadow-md transition-shadow"
                                    style={{ borderTop: `4px solid var(--color-${color})` }}
                                >
                                    <div className="card-body p-4 gap-2">
                                        <div className="flex items-start justify-between gap-2">
                                            <h3 className="font-semibold text-base leading-tight">{project.proj_name}</h3>
                                            <button
                                                className="btn btn-ghost btn-xs text-error shrink-0"
                                                onClick={() => handleDeleteClick(project)}
                                                title="Delete project"
                                            >
                                                ✕
                                            </button>
                                        </div>

                                        <p className="text-sm text-base-content/60 line-clamp-2">{project.proj_desc}</p>

                                        <div className="text-xs text-base-content/50">
                                            Owner: {project.proj_owner.fname} {project.proj_owner.lname}
                                        </div>

                                        {collabs.length > 0 && (
                                            <div className="avatar-group -space-x-3 rtl:space-x-reverse">
                                                {collabs.slice(0, 5).map((c: any, idx: number) => {
                                                    const initials = `${c.fname?.[0] ?? ''}${c.lname?.[0] ?? ''}`.toUpperCase() || '?';
                                                    return (
                                                        <div
                                                            key={idx}
                                                            className="avatar avatar-placeholder"
                                                            title={`${c.fname ?? ''} ${c.lname ?? ''}`.trim()}
                                                        >
                                                            <div className="bg-neutral text-neutral-content w-7 rounded-full text-xs">
                                                                <span>{initials}</span>
                                                            </div>
                                                        </div>
                                                    );
                                                })}
                                                {collabs.length > 5 && (
                                                    <div className="avatar avatar-placeholder">
                                                        <div className="bg-neutral text-neutral-content w-7 rounded-full text-xs">
                                                            <span>+{collabs.length - 5}</span>
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        )}

                                        <div className="flex items-center justify-between mt-1">
                                            <span className="text-xs text-base-content/40">
                                                Created {formatDate(project.created_at)}
                                            </span>
                                            <Link
                                                href={`/company/${companyId}/projects/${project.id}`}
                                                className="btn btn-xs btn-ghost text-primary"
                                                onClick={e => e.stopPropagation()}
                                            >
                                                Open →
                                            </Link>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* Delete Confirmation Modal */}
            <dialog ref={deleteModalRef} className="modal">
                <div className="modal-box">
                    <h3 className="font-bold text-lg">Confirm Deletion</h3>
                    <p className="py-4">
                        Are you sure you want to delete{' '}
                        <span className="font-semibold">{itemToDelete?.proj_name}</span>?
                        This action cannot be undone.
                    </p>
                    <div className="modal-action">
                        <button className="btn btn-ghost" onClick={handleCloseDeleteModal} disabled={isDeleting}>
                            Cancel
                        </button>
                        <button className="btn btn-error" onClick={handleConfirmDelete} disabled={isDeleting}>
                            {isDeleting ? <><span className="loading loading-spinner loading-xs" />Deleting...</> : 'Delete'}
                        </button>
                    </div>
                </div>
                <form method="dialog" className="modal-backdrop">
                    <button onClick={handleCloseDeleteModal}>close</button>
                </form>
            </dialog>

            <AddProjectModal ref={addModalRef} companyId={companyId} onProjectAdded={handleProjectAdded} />
        </div>
    );
};

export default ProjectList;
