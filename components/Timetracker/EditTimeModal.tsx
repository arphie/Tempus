'use client';

import React, { useState, useEffect, useRef } from 'react';
import { format, parse } from 'date-fns';

interface EditTimeModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (newStart: Date, newEnd: Date) => void;
    initialStart: Date;
    initialEnd: Date;
}

const EditTimeModal: React.FC<EditTimeModalProps> = ({ isOpen, onClose, onSave, initialStart, initialEnd }) => {
    const [date, setDate] = useState('');
    const [startTime, setStartTime] = useState('');
    const [endTime, setEndTime] = useState('');
    const dialogRef = useRef<HTMLDialogElement>(null);

    useEffect(() => {
        if (isOpen) {
            // Format initial dates into string for input fields
            setDate(format(initialStart, 'yyyy-MM-dd'));
            setStartTime(format(initialStart, 'HH:mm'));
            setEndTime(format(initialEnd, 'HH:mm'));
            dialogRef.current?.showModal();
        } else {
            dialogRef.current?.close();
        }
    }, [isOpen, initialStart, initialEnd]);

    const handleSave = () => {
        // Combine date and time strings and parse them back into Date objects
        const newStart = parse(`${date} ${startTime}`, 'yyyy-MM-dd HH:mm', new Date());
        const newEnd = parse(`${date} ${endTime}`, 'yyyy-MM-dd HH:mm', new Date());

        if (newStart >= newEnd) {
            alert('End time must be after start time.');
            return;
        }

        onSave(newStart, newEnd);
        onClose();
    };

    return (
        <dialog ref={dialogRef} className="modal" onClose={onClose}>
            <div className="modal-box">
                <h3 className="font-bold text-lg">Edit Timelog and Duration</h3>
                <div className="py-4 space-y-4">
                    <label className="form-control w-full">
                        <div className="label">
                            <span className="label-text">Date</span>
                        </div>
                        <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="input input-bordered w-full" />
                    </label>
                    <div className="flex gap-4">
                        <label className="form-control w-full">
                            <div className="label">
                                <span className="label-text">Start Time</span>
                            </div>
                            <input type="time" value={startTime} onChange={(e) => setStartTime(e.target.value)} className="input input-bordered w-full" />
                        </label>
                        <label className="form-control w-full">
                            <div className="label">
                                <span className="label-text">End Time</span>
                            </div>
                            <input type="time" value={endTime} onChange={(e) => setEndTime(e.target.value)} className="input input-bordered w-full" />
                        </label>
                    </div>
                </div>
                <div className="modal-action">
                    <button className="btn" onClick={onClose}>Cancel</button>
                    <button className="btn btn-primary" onClick={handleSave}>Save Changes</button>
                </div>
            </div>
        </dialog>
    );
};

export default EditTimeModal;