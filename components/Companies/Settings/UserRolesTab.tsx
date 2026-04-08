'use client';

import React, { useState, useRef, useEffect } from 'react';
import toast from 'react-hot-toast';
import { createCompanyRole, getCompanyRoles, deleteCompanyRole, updateCompanyRole } from '@/lib/data/company';

export type Module = 'Super Admin' | 'Editor' | 'Viewer';

export interface Role {
    id: string;
    name: string;
    scope: Module[];
    status?: 'Active' | 'Inactive'; // Optional status, as it's not in all uses
}


const allModules: Module[] = ['Super Admin', 'Editor', 'Viewer'];

type CompanyDetails = {
    id: string;
    cname: string;
    cdesc: string;
    created_at: string;
    owner_info: any; // You can define a more specific type for owner_info if you know its structure
};

type CompanySettingsProps = {
    companyDetails: CompanyDetails | null;
};

const UserRolesTab = ({ companyDetails }: CompanySettingsProps) => {

    const [roles, setRoles] = useState<Role[]>([]);
    const [selectedRole, setSelectedRole] = useState<Role | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [deletingRoleId, setDeletingRoleId] = useState<string | null>(null);
    const [roleToDelete, setRoleToDelete] = useState<Role | null>(null);
    const deleteModalRef = useRef<HTMLDialogElement>(null);

    useEffect(() => {
        const fetchRoles = async () => {
            if (!companyDetails?.id) {
                setIsLoading(false);
                return;
            }

            setIsLoading(true);
            try {
                // Assuming getCompanyRoles handles the API call to GET /company/roles
                // and accepts companyid. We can add limit/skip later if pagination is needed.
                const fetchedRoles = await getCompanyRoles(companyDetails.id , 10, 0);
                console.log(fetchedRoles)
                // The API response seems to be { data: Role[] } based on createCompanyRole
                setRoles(fetchedRoles.data || []);
            } catch (error) {
                console.error("Failed to fetch roles:", error);
                toast.error(error instanceof Error ? error.message : "Could not fetch user roles.");
                setRoles([]); // Clear roles on error
            } finally {
                setIsLoading(false);
            }
        };

        fetchRoles();
    }, [companyDetails?.id]);

    // Form state for the modal
    const [roleName, setRoleName] = useState('');
    const [permissions, setPermissions] = useState<Module[]>([]);

    const roleModalRef = useRef<HTMLDialogElement>(null);

    const handleEditRoleClick = (role: Role) => {
        setSelectedRole(role);
        setRoleName(role.name);
        setPermissions(JSON.parse(role.scope as unknown as string) as Module[]);
        roleModalRef.current?.showModal();
    };

    const handleAddNewRoleClick = () => {
        setSelectedRole(null);
        setRoleName('');
        setPermissions([]);
        roleModalRef.current?.showModal();
    };

    const handleSaveRole = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setIsSaving(true);
        const toastId = toast.loading(selectedRole ? 'Updating role...' : 'Creating new role...');

        try {
            if (!companyDetails?.id) {
                throw new Error("Company ID is missing. Cannot save role.");
            }

            if (selectedRole) {
                // Update existing role
                const updatedRoleData = { name: roleName, scope: permissions };
                const updatedRole = await updateCompanyRole(selectedRole.id, updatedRoleData);

                // The API might return the full updated object or just a success message.
                // Assuming it returns the updated role object in `data`.
                const fetchedRoles = await getCompanyRoles(companyDetails.id , 10, 0);
                // The API response seems to be { data: Role[] } based on createCompanyRole
                setRoles(fetchedRoles.data || []);
                toast.success('Role updated successfully!', { id: toastId });

            } else {
                // Create new role
                const rolesToAdd = {
                    companyid: companyDetails.id,
                    roles: {
                        name: roleName,
                        scope: JSON.stringify(permissions),
                    }
                };

                const newRole = await createCompanyRole(rolesToAdd);

                // Assuming the API returns the created role with an ID in an array.
                const fetchedRoles = await getCompanyRoles(companyDetails.id , 10, 0);
                // The API response seems to be { data: Role[] } based on createCompanyRole
                setRoles(fetchedRoles.data || []);
                toast.success('Role created successfully!', { id: toastId });
            }

            roleModalRef.current?.close();
        } catch (error) {
            console.error("Failed to save role:", error);
            toast.error(error instanceof Error ? error.message : 'An unknown error occurred.', { id: toastId });
        } finally {
            setIsSaving(false);
        }
    };

    // const handleToggleRoleStatus = (roleId: string) => {
    //     setRoles(roles.map(role =>
    //         role.id === roleId ? { ...role, status: role.status === 'Active' ? 'Inactive' : 'Active' } : role
    //     ));
    // };

    const handleDeleteClick = (role: Role) => {
        setRoleToDelete(role);
        deleteModalRef.current?.showModal();
    };

    const handleConfirmDelete = async () => {
        if (!roleToDelete) {
            return;
        }

        setDeletingRoleId(roleToDelete.id);
        const toastId = toast.loading('Deleting role...');
        try {
            // Assuming deleteCompanyRole handles the API call to DELETE /company/roles/:roleid
            await deleteCompanyRole(roleToDelete.id);
            setRoles(prevRoles => prevRoles.filter(role => role.id !== roleToDelete.id));
            toast.success('Role deleted successfully!', { id: toastId });
        } catch (error) {
            console.error("Failed to delete role:", error);
            toast.error(error instanceof Error ? error.message : 'Could not delete role.', { id: toastId });
        } finally {
            setDeletingRoleId(null);
            setRoleToDelete(null);
            deleteModalRef.current?.close();
        }
    };

    const handlePermissionChange = (module: Module, isChecked: boolean) => {
        console.log(module)
        if (isChecked) {
            setPermissions(prev => [...prev, module]);
        } else {
            setPermissions(prev => prev.filter(p => p !== module));
        }
    };


    const statusBadge = (status: Role['status']) => {
        return status === 'Active' ? 'badge-success' : 'badge-ghost';
    };

    return (
        <div>
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-semibold">Manage User Roles</h2>
                <button className="btn btn-primary" onClick={handleAddNewRoleClick}>Add New Role</button>
            </div>
            {isLoading ? (
                <div className="text-center p-8">
                    <span className="loading loading-lg loading-spinner"></span>
                    <p>Loading roles...</p>
                </div>
            ) : roles.length === 0 ? (
                <div className="text-center p-8 border-2 border-dashed rounded-lg">
                    <h3 className="text-lg font-semibold">No User Roles Found</h3>
                    <p className="text-neutral-content mb-4">Get started by creating a new role for your company members.</p>
                    <button className="btn btn-primary btn-sm" onClick={handleAddNewRoleClick}>Create First Role</button>
                </div>
            ) : (
                <div className="overflow-x-auto">
                    <table className="table w-full">
                        {/* Table content here */}
                    </table>
                </div>
            )}

            <div className="overflow-x-auto">
                <table className="table w-full">
                    <thead><tr><th>Role Name</th><th>Permissions</th><th className="text-right">Actions</th></tr></thead>
                    <tbody>
                        {roles.map((role, index) => (
                            <tr key={index} className="hover">
                                <td className="font-bold">{role.name}</td>
                                {/* <td><span className={`badge ${statusBadge(role.status ?? 'Active')}`}>{role.status ?? 'Active'}</span></td> */}
                                <td className="text-xs max-w-md">{role.scope}</td>
                                <td className="text-right space-x-2">
                                    <button className="btn btn-ghost btn-xs" onClick={() => handleEditRoleClick(role)}>Edit</button>
                                    {deletingRoleId === role.id ? (
                                        <span className="loading loading-spinner loading-xs text-error mx-2"></span>
                                    ) : (
                                        <button className="btn btn-ghost btn-xs text-error" onClick={() => handleDeleteClick(role)} disabled={!!deletingRoleId}>
                                            Delete
                                        </button>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Role Add/Edit Modal */}
            <dialog ref={roleModalRef} className="modal">
                <div className="modal-box w-11/12 max-w-2xl">
                    <h3 className="font-bold text-lg mb-4">{selectedRole ? 'Edit Role' : 'Add New Role'}</h3>
                    <form onSubmit={handleSaveRole}>
                        <div className="form-control w-full mb-4">
                            <label className="label"><span className="label-text">Role Name</span></label>
                            <input
                                type="text"
                                placeholder="e.g., Accountant"
                                value={roleName}
                                onChange={(e) => setRoleName(e.target.value)}
                                className="input input-bordered w-full"
                                required
                            />
                        </div>
                        <div className="form-control w-full mb-4">
                            <label className="label"><span className="label-text">Access Level (Permissions)</span></label>
                            <div className="grid grid-cols-2 gap-2 p-4 border rounded-lg bg-base-200">
                                {allModules.map(module => (
                                    <label key={module} className="label cursor-pointer">
                                        <input
                                            type="checkbox"
                                            checked={permissions.includes(module)}
                                            onChange={(e) => handlePermissionChange(module, e.target.checked)}
                                            className="checkbox checkbox-primary"
                                        />
                                        <span className="label-text">{module}</span>
                                    </label>
                                ))}
                            </div>
                        </div>
                        <div className="modal-action mt-6">
                            <button type="button" className="btn" onClick={() => roleModalRef.current?.close()} disabled={isSaving}>Cancel</button>
                            <button type="submit" className="btn btn-primary" disabled={isSaving}>{isSaving ? <span className="loading loading-spinner"></span> : 'Save Role'}</button>
                        </div>
                    </form>
                </div>
                <form method="dialog" className="modal-backdrop"><button>close</button></form>
            </dialog>

            {/* Delete Confirmation Modal */}
            <dialog ref={deleteModalRef} className="modal">
                <div className="modal-box">
                    <h3 className="font-bold text-lg">Confirm Deletion</h3>
                    <p className="py-4">Are you sure you want to delete the role "<strong>{roleToDelete?.name}</strong>"? This action cannot be undone.</p>
                    <div className="modal-action">
                        <button className="btn" onClick={() => deleteModalRef.current?.close()} disabled={!!deletingRoleId}>
                            Cancel
                        </button>
                        <button className="btn btn-error" onClick={handleConfirmDelete} disabled={!!deletingRoleId}>
                            {deletingRoleId ? <span className="loading loading-spinner"></span> : 'Delete Role'}
                        </button>
                    </div>
                </div>
                <form method="dialog" className="modal-backdrop"><button>close</button></form>
            </dialog>
        </div>
    );
};

export default UserRolesTab;