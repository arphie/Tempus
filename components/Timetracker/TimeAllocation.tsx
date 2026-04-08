'use client';

import React, { useEffect, useState } from "react";
import { SelectedTime } from "@/lib/store/store";
import { TimeAllocation as timeAloc } from "@/lib/store/store";
import { getTimeBaseOnPercentage } from "@/lib/utility/convertions";
import { emit } from "process";
import { set } from "date-fns";
import { time } from "console";

interface Allocation {
    hours: number,
    minutes: number,
    percentage: number,
    title: string,
    project: string,
    worktype: string,
    relationship: string,
    company: string,
    achievements: any
} 

interface Project {
    id: number;
    name: string;
}

interface TimeAllocationProps {
    companies:any[];
    projects: Project[];
}

const TimeAllocation: React.FC<TimeAllocationProps> = ({ companies, projects }) => {
    // Correctly destructure useState to get the value and the setter function
    const hoursSpent = SelectedTime((state) => state.hoursSpent)
    const allocatedData = timeAloc((state) => state.allocation)
    const setAllocatedTime = timeAloc((state) => state.allocate)
    const updateAllocationData = timeAloc((state) => state.updateAllocation)
    const resetAllocatedData = timeAloc((state) => state.resetAllocation)

    // Calculate the duration using our new utility function
    const [allocationData, setAllocationData] = useState<Allocation[]>([]);
    const [remainingPercentage, setRemainingPercentage] = useState(0);
    const [timeAllocationError, setTimeAllocationError] = useState(false)


    useEffect(() => {
        resetAllocatedData()
        const initialData = {
            hours: hoursSpent.hours,
            minutes: hoursSpent.minutes,
            percentage: 100,
            title: '',
            project: '',
            worktype: '',
            relationship: '',
            company: '',
            achievements: []
        }
        setAllocationData([initialData])
        setAllocatedTime(initialData)
    }, [hoursSpent])

    // State to manage the percentage value from the range slider
    const [tagInputs, setTagInputs] = useState<Record<number, string>>({});

    const worklist = [
        {value: '1', label: 'Productive'},
        {value: '2', label: 'Meetings'},
        {value: '3', label: 'Emails'},
        {value: '4', label: 'Chats'},
    ]

    const relationship = [
        {value: '1', label: 'Clients'},
        {value: '2', label: 'Vendor'},
        {value: '3', label: 'Contractor'},
        {value: '4', label: 'Employee'},
    ]

    const handleTagInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>, index: number) => {
        const currentTagInput = tagInputs[index] || '';
        if (e.key === 'Enter' && currentTagInput.trim() !== '') {
            e.preventDefault();
            const newTag = currentTagInput.trim();
            const dataToUpdate = { ...allocatedData[index] };
            const currentTags = dataToUpdate.achievements || [];

            // Add the new tag if it's not already in the list for that item
            if (!currentTags.includes(newTag)) {
                dataToUpdate.achievements = [...currentTags, newTag];
                updateAllocationData(index, dataToUpdate);
            }
            setTagInputs(prev => ({ ...prev, [index]: '' })); // Clear the input field for this specific item
        }
    };

    const removeTag = (tagToRemove: string, index: number) => {
        const updatedData = [...allocatedData];
        const dataToUpdate = updatedData[index];
        dataToUpdate.achievements = dataToUpdate.achievements.filter((tag: string) => tag !== tagToRemove);
        updateAllocationData(index, dataToUpdate)
    };

    const updateAllotmenetTitle = (title: string, index: number) => {
        const updatedData = [...allocatedData];
        const dataToUpdate = updatedData[index];
        dataToUpdate.title = title;
        updateAllocationData(index, dataToUpdate)
    }

    const updateWorkType = (worktype: string, index: number) => {
        const updatedData = [...allocatedData];
        const dataToUpdate = updatedData[index];
        dataToUpdate.worktype = worktype;
        updateAllocationData(index, dataToUpdate)
    }

    const updateRelationship = (relationship: string, index: number) => {
        const updatedData = [...allocatedData];
        const dataToUpdate = updatedData[index];
        dataToUpdate.relationship = relationship;
        updateAllocationData(index, dataToUpdate)
    }

    const updateCompany = (company: string, index: number) => {
        const updatedData = [...allocatedData];
        const dataToUpdate = updatedData[index];
        dataToUpdate.company = company;
        updateAllocationData(index, dataToUpdate)
    }

    const updateProject = (project: string, index: number) => {
        const updatedData = [...allocatedData];
        const dataToUpdate = updatedData[index];
        dataToUpdate.project = project;
        updateAllocationData(index, dataToUpdate)
    }

    const updatePercentage = (event: React.FormEvent<HTMLInputElement>, index: number) => {
        const formpercentage = event.currentTarget.value;
        const updatedData = [...allocatedData];
        const dataToUpdate = updatedData[index];
        dataToUpdate.percentage = Number(formpercentage);
        let selectedHours = getTimeBaseOnPercentage(Number(formpercentage), hoursSpent.hours, hoursSpent.minutes)
        dataToUpdate.hours = selectedHours.hours;
        dataToUpdate.minutes = selectedHours.minutes;

        // get remaning percentage
        let TotalPerc = 0;
        updatedData.map((item, index) => {
            TotalPerc += item.percentage;
        })
        if(TotalPerc > 100){
            event.preventDefault();
            setTimeAllocationError(true)
            return false;
        } else {
            setTimeAllocationError(false)
            setRemainingPercentage(100 - TotalPerc);
            updateAllocationData(index, dataToUpdate)
        }
         
    }

    const allocateRemainigTime = () => {
        let selectedHours = getTimeBaseOnPercentage(remainingPercentage, hoursSpent.hours, hoursSpent.minutes)
        console.log(selectedHours)
        const initialData = {
            hours: selectedHours.hours,
            minutes: selectedHours.minutes,
            percentage: remainingPercentage,
            title: '',
            project: '',
            worktype: '',
            relationship: '',
            company: '',
            achievements: []
        }
        setAllocatedTime(initialData)
        setRemainingPercentage(0);
    }



    return (
        <div className="d-allocation-main">
            <div className="d-allocation-header flex items-center justify-between mb-4">
                <h3 className='font-bold text-lg'>Time Allocation </h3>
                { remainingPercentage > 0 && <button className="btn" onClick={() => { allocateRemainigTime() }}>Allocate the remaining {remainingPercentage}%</button>}
                
            </div>

            {timeAllocationError &&
                <div role="alert" className="alert alert-error">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 shrink-0 stroke-current" fill="none" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <span>Error! Not enough time to allocate.</span>
                </div>
            }
            
            <div className="d-allotment-item-list">
                {allocatedData.map((item:any, index:number) => {
                    return (
                        <div className="d-allocation-item p-2 shadow rounded-md mb-4 bg-slate-100" key={index}>
                            <div className="d-allocation-time-inner">
                                <div className="d-loc-top grid grid-cols-12 gap-2 mb-2">
                                    <div className="d-ati-main col-span-3">
                                        <input type="text" placeholder="Enter work description" className="input" onChange={(e) => { updateAllotmenetTitle(e.target.value, index)}} /> 
                                    </div>
                                    <div className="d-ati-percentage col-span-2 flex items-center gap-2">
                                        <input 
                                            type="range" 
                                            min={0} 
                                            max={100} 
                                            value={item.percentage} 
                                            onInput={(e: React.FormEvent<HTMLInputElement>) => updatePercentage(e, index)}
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
                                                <select defaultValue="Choose a Worktype" className="select" onChange={(e) => {updateWorkType(e.target.value, index) }}>
                                                    <option disabled={true}>Choose a Worktype</option>
                                                    {worklist.map((item, index) => (
                                                        <option key={index} value={item.value}>{item.label}</option>
                                                    ))}
                                                </select>
                                            </div>
                                            <div className="d-ati-ops-item">
                                                <select defaultValue="Choose a Relationshio" className="select" onChange={(e) => { updateRelationship(e.target.value, index) }}>
                                                    <option disabled={true}>Choose a Relationshio</option>
                                                    {relationship.map((item, index) => (
                                                        <option key={index} value={item.value}>{item.label}</option>
                                                    ))}
                                                </select>
                                            </div>
                                            <div className="d-ati-ops-item">
                                                <select defaultValue="" className="select" onChange={(e) => { updateCompany(e.target.value, index) }}>
                                                    <option value="" disabled>Choose a Company</option>
                                                    {companies.filter((company) => company.cname && company.cname.trim() !== '')
                                                        .map((company) => (
                                                            <option key={company.id} value={company.id}>{company.cname}</option>
                                                        ))}
                                                </select>
                                            </div>
                                            <div className="d-ati-ops-item">
                                                <select defaultValue="" className="select" onChange={(e) => { updateProject(e.target.value, index) }}>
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
                                        <div className="flex flex-wrap items-center rounded-lg bg-base-100 gap-1">
                                            {item.achievements.map((tag: string, tagIndex: number) => (
                                                <div key={tagIndex} className="badge badge-neutral gap-1">
                                                    {tag}
                                                    <button onClick={() => removeTag(tag, index)} className="btn btn-xs btn-circle btn-ghost">✕</button>
                                                </div>
                                            ))}
                                            <input 
                                                type="text" 
                                                value={tagInputs[index] || ''}
                                                onChange={(e) => setTagInputs(prev => ({ ...prev, [index]: e.target.value }))}
                                                onKeyDown={(e) => { handleTagInputKeyDown(e, index) }}
                                                placeholder="Add Achievements..." 
                                                className="w-20 input flex-grow focus:bg-transparent focus:outline-none" />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )
                })}
            </div>
        </div>
    )
}

export default TimeAllocation;