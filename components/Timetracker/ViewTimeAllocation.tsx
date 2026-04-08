'use client';

import React, { useState, useEffect } from 'react';
import { getTimeBaseOnPercentage, hoursBetweenEpoc } from '@/lib/utility/convertions';

interface Allocation {
    hours: number;
    minutes: number;
    percentage: number;
    title: string;
    project: string;
    worktype: string;
    relationship: string;
    company: string;
    achievements: string[];
} 

interface Company {
    id: number;
    cname: string; // Based on TimeAllocation.tsx, the name property is cname
}

interface Project {
    id: number;
    name: string;
}

interface ViewTimeAllocationProps {
    allocationData: string;
    onAllocationChange: (allocations: Allocation[]) => void;
    totalDuration: { hours: number; minutes: number };
    companies: Company[];
    projects: Project[];
}

const ViewTimeAllocation: React.FC<ViewTimeAllocationProps> = ({ allocationData, onAllocationChange, totalDuration, companies, projects }) => {
    const [allocations, setAllocations] = useState<Allocation[]>([]);    
    const [totalHoursSpent, setTotalHoursSpent] = useState({ hours: 0, minutes: 0 });
    const [remainingPercentage, setRemainingPercentage] = useState(0);
    const [timeAllocationError, setTimeAllocationError] = useState(false);
    const [tagInputs, setTagInputs] = useState<Record<number, string>>({});

    // These would ideally come from a shared constants file
    const worklist = [
        {value: '1', label: 'Productive'},
        {value: '2', label: 'Meetings'},
        {value: '3', label: 'Emails'},
        {value: '4', label: 'Chats'},
    ];

    const relationship = [
        {value: '1', label: 'Clients'},
        {value: '2', label: 'Vendor'},
        {value: '3', label: 'Contractor'},
        {value: '4', label: 'Employee'},
    ];

    const createDefaultAllocation = () => {
        const defaultAllocation: Allocation = {
            hours: totalDuration.hours,
            minutes: totalDuration.minutes,
            percentage: 100,
            title: '',
            project: 'personal',
            worktype: '',
            relationship: '',
            company: 'personal',
            achievements: [],
        };
        setTotalHoursSpent(totalDuration);
        handleUpdate([defaultAllocation]);
    };

    useEffect(() => {
        if (allocationData) {
            try {
                const parsedData = JSON.parse(allocationData);
                if (Array.isArray(parsedData) && parsedData.length > 0) {
                    // Calculate total hours from the initial data to use for percentage calculations
                    const totalMinutes = parsedData.reduce((sum, item) => sum + (item.hours * 60) + (item.minutes || 0), 0);
                    const calculatedHours = { hours: Math.floor(totalMinutes / 60), minutes: totalMinutes % 60 };
                    setTotalHoursSpent(calculatedHours);
                    handleUpdate(parsedData);
                } else {
                    createDefaultAllocation();
                }
            } catch (error) {
                console.error("Failed to parse allocation data:", error);
                createDefaultAllocation();
            }
        }
    }, [allocationData, totalDuration]);

    const handleUpdate = (updatedAllocations: Allocation[]) => {
        setAllocations(updatedAllocations);
        onAllocationChange(updatedAllocations); // Pass updated data to the parent
        const totalPercentage = updatedAllocations.reduce((sum, item) => sum + item.percentage, 0);
        if (totalPercentage > 100) {
            setTimeAllocationError(true);
        } else {
            setTimeAllocationError(false);
            setRemainingPercentage(100 - totalPercentage);
        }
    };

    const updateField = (index: number, field: keyof Allocation, value: any) => {
        const updatedData = [...allocations];
        const itemToUpdate = { ...updatedData[index], [field]: value };

        // If percentage changes, recalculate hours and minutes for that item
        if (field === 'percentage') {
            const newTime = getTimeBaseOnPercentage(value, totalHoursSpent.hours, totalHoursSpent.minutes);
            itemToUpdate.hours = newTime.hours;
            itemToUpdate.minutes = newTime.minutes;
        }
        updatedData[index] = itemToUpdate;
        handleUpdate(updatedData);
    };

    const handleTagInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>, index: number) => {
        const currentTagInput = tagInputs[index] || '';
        if (e.key === 'Enter' && currentTagInput.trim() !== '') {
            e.preventDefault();
            const newTag = currentTagInput.trim();
            const currentTags = allocations[index].achievements || [];
            if (!currentTags.includes(newTag)) {
                updateField(index, 'achievements', [...currentTags, newTag]);
            }
            // Clear the input for this specific item
            setTagInputs(prev => ({ ...prev, [index]: '' }));
        }
    };

    const removeTag = (tagToRemove: string, index: number) => {
        const currentTags = allocations[index].achievements;
        updateField(index, 'achievements', currentTags.filter(tag => tag !== tagToRemove));
    };

    const allocateRemainingTime = () => {
        if (remainingPercentage <= 0) return;

        const newTime = getTimeBaseOnPercentage(remainingPercentage, totalHoursSpent.hours, totalHoursSpent.minutes);

        const newAllocation: Allocation = {
            hours: newTime.hours,
            minutes: newTime.minutes,
            percentage: remainingPercentage,
            title: '',
            project: 'personal',
            worktype: '',
            relationship: '',
            company: 'personal',
            achievements: [],
        };

        handleUpdate([...allocations, newAllocation]);
    };

    return (
        <div className="d-allocation-main">
            <div className="d-allocation-header flex items-center justify-between mb-4">
                <h3 className='font-bold text-lg'>Time Allocation</h3>
                { remainingPercentage > 0 && <button className="btn btn-sm" onClick={allocateRemainingTime}>Allocate remaining {remainingPercentage}%</button>}
            </div>
            {timeAllocationError &&
                <div role="alert" className="alert alert-error mb-4">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 shrink-0 stroke-current" fill="none" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <span>Error! Total allocation exceeds 100%.</span>
                </div>
            }
            <div className="d-allotment-item-list">
                {allocations.map((item, index) => (
                    <div className="d-allocation-item p-2 shadow rounded-md mb-4 bg-slate-100" key={index}>
                        <div className="d-allocation-time-inner">
                            <div className="d-loc-top grid grid-cols-12 gap-2 mb-2">
                                <div className="d-ati-main col-span-3">
                                    <input type="text" placeholder="Enter work description" className="input" value={item.title} onChange={(e) => updateField(index, 'title', e.target.value)} /> 
                                </div>
                                <div className="d-ati-percentage col-span-2 flex items-center gap-2">
                                    <input 
                                        type="range" 
                                        min={0} 
                                        max={100} 
                                        value={item.percentage} 
                                        onInput={(e: React.FormEvent<HTMLInputElement>) => updateField(index, 'percentage', Number(e.currentTarget.value))}
                                        className="range range-primary" 
                                    />
                                    <span className="font-mono font-semibold w-12 text-center">{item.percentage}%</span>
                                </div>
                                <div className="d-ati-hours col-span-1 flex items-center gap-2 justify-center">
                                    <div className="badge badge-success">
                                        <svg className="size-[1em]" viewBox="0 0 24 24"><g fill="currentColor" strokeLinejoin="miter" strokeLinecap="butt"><circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" strokeLinecap="square" strokeMiterlimit="10" strokeWidth="2"></circle><polyline points="7 13 10 16 17 8" fill="none" stroke="currentColor" strokeLinecap="square" strokeMiterlimit="10" strokeWidth="2"></polyline></g></svg>
                                        <span className="font-bold">{item.hours}:{item.minutes}</span>
                                    </div>
                                </div>
                                <div className="d-ati-options col-span-6">
                                    <div className="d-ati-ops-inner flex gap-2">
                                        <div className="d-ati-ops-item">
                                            <select className="select" value={item.worktype} onChange={(e) => updateField(index, 'worktype', e.target.value)}>
                                                <option disabled value="">Choose a Worktype</option>
                                                {worklist.map((w) => (
                                                    <option key={w.value} value={w.value}>{w.label}</option>
                                                ))}
                                            </select>
                                        </div>
                                        <div className="d-ati-ops-item">
                                            <select className="select" value={item.relationship} onChange={(e) => updateField(index, 'relationship', e.target.value)}>
                                                <option disabled value="">Choose a Relationship</option>
                                                {relationship.map((r) => (
                                                    <option key={r.value} value={r.value}>{r.label}</option>
                                                ))}
                                            </select>
                                        </div>
                                        <div className="d-ati-ops-item">
                                            <select className="select" value={item.company} onChange={(e) => updateField(index, 'company', e.target.value)} >
                                                <option value="" disabled>Choose a Company</option>
                                                {companies
                                                    .filter((company) => company.cname && company.cname.trim() !== '')
                                                    .map((company) => (
                                                        <option key={company.id} value={company.id}>{company.cname}</option>
                                                ))}
                                            </select>
                                        </div>
                                        <div className="d-ati-ops-item">
                                            <select className="select" value={item.project} onChange={(e) => updateField(index, 'project', e.target.value)}>
                                                <option value="" disabled>Choose a Project</option>
                                                {projects.map((project) => (
                                                    <option key={project.id} value={project.id}>{project.name}</option>
                                                ))}
                                            </select>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div className="d-loc-bottom">
                                <div className="form-control">
                                    <div className="flex flex-wrap items-center rounded-lg bg-base-100 gap-1 p-1">
                                        {item.achievements && item.achievements.map((tag: string, tagIndex: number) => (
                                            <div key={tagIndex} className="badge badge-neutral gap-1">
                                                {tag}
                                                <button onClick={() => removeTag(tag, index)} className="btn btn-xs btn-circle btn-ghost">✕</button>
                                            </div>
                                        ))}
                                        <input 
                                            type="text" 
                                            value={tagInputs[index] || ''}
                                            onChange={(e) => setTagInputs(prev => ({ ...prev, [index]: e.target.value }))}
                                            onKeyDown={(e) => handleTagInputKeyDown(e, index)}
                                            placeholder="Add Achievements..." 
                                            className="w-20 input input-sm flex-grow focus:bg-transparent focus:outline-none" />
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default ViewTimeAllocation;