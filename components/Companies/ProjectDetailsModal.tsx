'use client';

import React, { useState, forwardRef, useImperativeHandle, useRef } from 'react';
import { Project, SuggestedUser, getSuggestedUsers, updateProject, addCollaborator } from '@/lib/data/project';
import { toast } from 'react-hot-toast';

export interface ProjectDetailsModalRef {
    showModal: (project: Project) => void;
}

interface ProjectDetailsModalProps {
    onProjectUpdated: (updatedProject: Project) => void;
}

const ProjectDetailsModal = forwardRef<ProjectDetailsModalRef, ProjectDetailsModalProps>(({ onProjectUpdated }, ref) => {
    const modalRef = useRef<HTMLDialogElement>(null);
    const [selectedProject, setSelectedProject] = useState<Project | null>(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [suggestedPeople, setSuggestedPeople] = useState<SuggestedUser[]>([]);
    const [isLoadingUsers, setIsLoadingUsers] = useState(false);

    useImperativeHandle(ref, () => ({
        showModal: (project) => {
            setSelectedProject(project);
            modalRef.current?.showModal();

            // No need for async here, let the effect handle fetching
        },
    }));

    React.useEffect(() => {
        const fetchUsers = async () => {
            if (selectedProject) {
                // Fetch users when modal opens
                setIsLoadingUsers(true);
                try {
                    const users = await getSuggestedUsers(selectedProject.companyid);
                    setSuggestedPeople(users);
                } catch (error: any) {
                    toast.error(error.message || 'Failed to load users.');
                    setSuggestedPeople([]); // Clear previous results on error
                } finally {
                    setIsLoadingUsers(false);
                }
            }
        };
        fetchUsers();
    }, [selectedProject]);

    const handleClose = () => {
        modalRef.current?.close();
        setSelectedProject(null);
        setSearchQuery(''); // Reset search on close
        setSuggestedPeople([]); // Clear suggested people on close
    };

    const handleFieldChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        if (!selectedProject) return;
        const { name, value } = e.target;
        setSelectedProject({ ...selectedProject, [name]: value });
    };

    const handleBlurSave = async (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        if (!selectedProject) return;
        

        const fieldName = e.target.name as keyof Project;

        // Proceed with saving the project

        const toastId = toast.loading('Saving...');
        try {
            const updatedProject = await updateProject(selectedProject.id, {
                proj_name: selectedProject.proj_name,
                proj_desc: selectedProject.proj_desc,
            });
            onProjectUpdated(updatedProject); // Update the list in the parent component
            toast.success('Project saved!', { id: toastId });
        } catch (error: any) {
            toast.error(error.message || 'Failed to save.', { id: toastId });
            // Optionally revert the change in UI if save fails
        }
    };

    const handleAddCollaborator = async (user: any) => {
        if (!selectedProject) return;
        console.log(user)

        // Construct a new collaborator object from the suggested user.
        // This ensures the structure matches what the collaborator list expects.
        const newCollaborator = {
            id: user.userid,
            fname: user.cpoptions.fname,
            lname: user.cpoptions.lname,
            email: user.cpoptions.email,
            abbreviation: `${user.cpoptions.fname?.[0] || ''}${user.cpoptions.lname?.[0] || ''}`.toUpperCase()
        };

        let baseCollaborators = [...selectedProject.proj_collaborator, newCollaborator]
        let userIdToSave:any = []
        baseCollaborators.map((collaborator: any, index: number) => {
            userIdToSave.push(collaborator.id)
        })

        const addCollabData = await addCollaborator(selectedProject.id, userIdToSave);
        console.log('collaboratros added', addCollabData)

        // In a real app, you would call an API here to add the collaborator.
        // For now, we'll just update the local state.
        setSelectedProject({
            ...selectedProject,
            proj_collaborator: [...selectedProject.proj_collaborator, newCollaborator],
        });
        setSearchQuery(''); // Clear search after adding
    };

    const filteredPeople = suggestedPeople.filter(person => {
        const isAlreadyCollaborator = selectedProject?.proj_collaborator.some(c => c.id === person.id);
        const matchesSearch = `${person.cpoptions.fname} ${person.cpoptions.lname}`.toLowerCase().includes(searchQuery.toLowerCase());
        return !isAlreadyCollaborator && matchesSearch;
    });

    // Mock data for time blocks. Replace this with `selectedProject.time_blocks` when available from your API.
    const mockTimeBlocks = [
        {
            id: 'tb-1',
            user: { fname: 'Bob', lname: 'Williams' },
            time_spent: 2.5, // in hours
            date: '2023-10-26',
        },
        {
            id: 'tb-2',
            user: { fname: 'Charlie', lname: 'Brown' },
            time_spent: 5,
            date: '2023-10-25',
        },
        {
            id: 'tb-3',
            user: { fname: 'Bob', lname: 'Williams' },
            time_spent: 3,
            date: '2023-10-24',
        },
    ];

    return (
        <dialog ref={modalRef} className="modal">
            <div className="modal-box w-7xl max-w-7xl h-[90vh] overflow-y-auto">
                <div className="modal-action mb-2 mt-1"><button className="btn" onClick={handleClose}>Close</button></div>
                {selectedProject && (
                    <div className='grid grid-cols-4'>
                        <div className='pr-5 col-span-3'>
                            <input
                                name="proj_name"
                                value={selectedProject.proj_name}
                                onChange={handleFieldChange}
                                onBlur={handleBlurSave}
                                className="input input-ghost w-full p-0 text-2xl font-bold h-auto mb-2"
                                placeholder="Project Name"
                            />
                            <textarea
                                name="proj_desc"
                                value={selectedProject.proj_desc}
                                onChange={handleFieldChange}
                                onBlur={handleBlurSave}
                                className="textarea textarea-ghost w-full p-0 pb-4 leading-normal"
                                placeholder="Project Description"
                            />
                            
                            
                        </div>
                        <div className='pl-8 border-l border-base-300'>
                            <div className='d-timeblock'>
                                <h2 className="font-semibold text-lg mb-3">Time Blocks</h2>
                                <div className="space-y-3 max-h-96 overflow-y-auto">
                                    {mockTimeBlocks.map((block) => {
                                        const initials = `${block.user.fname?.[0] || ''}${block.user.lname?.[0] || ''}`.toUpperCase();
                                        return (
                                            <div key={block.id} className="flex items-center justify-between p-3 bg-base-200 rounded-lg">
                                                <div className="flex items-center gap-3">
                                                    <div className="avatar avatar-placeholder">
                                                        <div className="bg-neutral text-neutral-content w-9 rounded-full">
                                                            <span className='text-bold'>{initials}</span>
                                                        </div>
                                                    </div>
                                                    <div>
                                                        <div className="font-bold">{block.user.fname} {block.user.lname}</div>
                                                        <div className="text-sm opacity-60">{new Date(block.date).toLocaleDateString()}</div>
                                                    </div>
                                                </div>
                                                <div className="font-semibold text-lg">{block.time_spent} hrs</div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                            <div className='d-collabs'>
                                <div className="flex justify-between items-center mt-6 mb-3">
                                    <h4 className="font-semibold text-lg">Collaborators</h4>
                                    <div className="dropdown dropdown-end dropdown-open:bg-none">
                                        <button tabIndex={0} className="btn btn-sm btn-outline btn-primary dropdown-open:bg-primary dropdown-open:text-primary-content">+ Add</button>
                                        <div tabIndex={0} className="dropdown-content z-[1] menu p-2 shadow bg-base-100 rounded-box w-64 mt-2">
                                            <input 
                                                type="text" 
                                                placeholder="Search people..." 
                                                className="input input-sm input-bordered w-full mb-2"
                                                value={searchQuery}
                                                onChange={(e) => setSearchQuery(e.target.value)}
                                            />
                                            <ul className="max-h-48 overflow-y-auto">
                                                {isLoadingUsers && <li className="menu-title"><span>Loading...</span></li>}
                                                {!isLoadingUsers && filteredPeople.length === 0 && <li className="menu-title"><span>No users found.</span></li>}
                                                {filteredPeople.map(person => (
                                                    <li key={person.id} onClick={() => handleAddCollaborator(person)}><a>{person.cpoptions.fname} {person.cpoptions.lname}</a></li>
                                                ))}
                                            </ul>
                                        </div>
                                    </div>
                                </div>
                                <div className="space-y-3 h-[60vh] overflow-y-auto">
                                    {selectedProject.proj_collaborator.map((collaborator: any, index: number) => {
                                        const initials = `${collaborator.fname?.[0] || ''}${collaborator.lname?.[0] || ''}`.toUpperCase();
                                        return (
                                            <div key={index} className="flex items-center gap-3">
                                                <div className="avatar avatar-placeholder">
                                                    <div className="bg-neutral text-neutral-content w-9 rounded-full">
                                                        <span className='text-bold'>{initials}</span>
                                                    </div>
                                                </div>
                                                <div>
                                                    <div className="font-bold">{collaborator.fname} {collaborator.lname}</div>
                                                    <div className="text-sm opacity-60">{collaborator.email}</div>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        </div>
                    </div>
                )}
                
            </div>
            <form method="dialog" className="modal-backdrop"><button onClick={handleClose}>close</button></form>
        </dialog>
    );
});

ProjectDetailsModal.displayName = 'ProjectDetailsModal';

export default ProjectDetailsModal;