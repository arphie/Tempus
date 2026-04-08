'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { Toaster, toast } from 'react-hot-toast';
import EditTimeModal from './EditTimeModal';
import ViewTimeAllocation from './ViewTimeAllocation';
import { hoursBetweenEpoc } from '@/lib/utility/convertions'; 
import { updateTimeblock, deleteTimeblock } from '@/lib/data/time-tracking';

interface MyEvent {
  id: string; // Assuming the event object has an ID for updates
  title: string;
  start: Date;
  end: Date;
  desc: string;
  rating: number;
  alocation: string;
}

interface Company {
  id: number;
  cname: string;
}

interface Project {
  id: number;
  name: string;
}

interface ViewEventModalProps {
  show: boolean;
  onClose: () => void;
  event: MyEvent | null;
  onUpdateSuccess: () => void; // To refetch events after update
  companies: Company[];
  projects: Project[];
}

const ViewEventModal: React.FC<ViewEventModalProps> = ({ show, onClose, event, onUpdateSuccess, companies, projects }) => {
	const [isClient, setIsClient] = useState(false);
	const [isLoading, setIsLoading] = useState(false);
	const [currentAllocations, setCurrentAllocations] = useState<any[]>([]);
	const [editableTitle, setEditableTitle] = useState('');
	const [editableStart, setEditableStart] = useState<Date | null>(null);
	const [editableEnd, setEditableEnd] = useState<Date | null>(null);
	const [editableDesc, setEditableDesc] = useState('');
	const [startDateStr, setStartDateStr] = useState('');
	const [showConfirmDeleteModal, setShowConfirmDeleteModal] = useState(false);
	const [showEditTimeModal, setShowEditTimeModal] = useState(false);
	const [prodrating, setProdRating] = useState(0);

	const hoursSpent = useMemo(() => {
		if (!editableStart || !editableEnd) return { hours: 0, minutes: 0 };
		return hoursBetweenEpoc(editableStart, editableEnd);
	}, [editableStart, editableEnd]);



	useEffect(() => {
		setIsClient(true);
	}, []);

  useEffect(() => {
		const initialize = () => {
			if (event) {
				setEditableStart(new Date(event.start));
				setEditableEnd(new Date(event.end));
				setEditableTitle(event.title);
				setEditableDesc(event.desc || ''); // Ensure desc is not null/undefined
				setProdRating(event.rating);
		
				try {
					// Safely parse allocation data
					const parsedAllocations = event.alocation ? JSON.parse(event.alocation) : [];
					setCurrentAllocations(parsedAllocations);
				} catch (error) {
					console.error("Failed to parse allocation JSON:", error);
					setCurrentAllocations([]); // Reset to empty array on error
				}
		
				const dateObject = new Date(event.start); // This can still be used for the initial string display
				setStartDateStr(dateObject.toDateString());
			} else {
				// Reset when there's no event (modal is closed)
				setEditableStart(null);
				setEditableEnd(null);
				setEditableTitle('');
				setEditableDesc('');
				setProdRating(0);
				setCurrentAllocations([]);
			}
		}
		initialize();
  }, [event]);

	const handleTimeUpdate = (newStart: Date, newEnd: Date) => {
		setEditableStart(newStart);
		setEditableEnd(newEnd);

	};

  if (!event) {
    return null;
  }

  const handleUpdate = async () => {
    if (!event) return;

    /**
     * Recalculates the hours and minutes for each allocation based on its percentage
     * of the total duration.
     * @param allocations The array of allocation objects.
     * @param totalDuration An object with the total hours and minutes.
     * @returns A new array of allocations with recalculated times.
     */
    const recalculateAllocationTimes = (allocations: any[], totalDuration: { hours: number, minutes: number }) => {
      const totalMinutes = totalDuration.hours * 60 + totalDuration.minutes;

      return allocations.map(alloc => {
        // Ensure percentage is a number before calculating
        if (typeof alloc.percentage !== 'number') {
          return { ...alloc, hours: 0, minutes: 0 };
        }

        const allocationMinutes = totalMinutes * (alloc.percentage / 100);
        const hours = Math.floor(allocationMinutes / 60);
        const minutes = Math.round(allocationMinutes % 60);

        return { ...alloc, hours, minutes };
      });
    };

    const finalAllocations = recalculateAllocationTimes(currentAllocations, hoursSpent);
    event.alocation = JSON.stringify(finalAllocations);


    const dataToUpdate = {
      id: event.id,
      title: editableTitle,
      start: editableStart,
      end: editableEnd,
      accomplishments: editableDesc, // Assuming 'desc' maps to 'accomplishments'
      hoursspent: hoursSpent,
      prodrating: prodrating,
      designation: finalAllocations // Use the recalculated allocations
    };

    setIsLoading(true);
    try {
      await updateTimeblock(dataToUpdate);
      toast.success('Timeblock updated successfully!');
      onUpdateSuccess(); // Trigger refetch in the parent component
      onClose();
    } catch (error) {
      console.error("Failed to update timeblock:", error);
      toast.error('Failed to update timeblock. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!event) return;
    // Just open the confirmation modal
    setShowConfirmDeleteModal(true);
  };

  const confirmDelete = async () => {
    if (!event) return;

    setShowConfirmDeleteModal(false); // Close confirmation modal
    setIsLoading(true);
    try {
      await deleteTimeblock(event.id);
      toast.success('Timeblock deleted successfully!');
      onUpdateSuccess(); // Refetch events to update the calendar
      onClose(); // Close the main ViewEventModal
    } catch (error) {
      console.error("Failed to delete timeblock:", error);
      toast.error('Failed to delete timeblock. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <dialog className={`modal ${show ? 'modal-open' : ''}`}>
      <div className="modal-box w-full max-w-7xl">
        <h3 className="font-bold text-xl">Performance Tracker Entry</h3>
        <div className="d-pt-stats stats grid grid-cols-3 shadow mb-4">
          <div className="stat">
						<div className="stat-title">Timelog & Duration</div>
						<div className="stat-value text-lg">
							{editableStart ? editableStart.toDateString() : '...'}
						</div>
						<div className="stat-desc">
							{hoursSpent.hours}hr {hoursSpent.minutes}mins
						</div>
						<div className="stat-actions">
							<button className="btn btn-xs btn-outline" onClick={() => setShowEditTimeModal(true)}>
								Edit Time
							</button>
						</div>
					</div>

          <div className="stat">
            <div className="stat-title">Productivity Rating</div>
            <div className="stat-value">
              <div className="rating rating-lg">
                {[1, 2, 3, 4, 5].map((value) => (
                  <input
                    key={value}
                    type="radio"
                    name="rating-view"
                    className="mask mask-star-2 bg-orange-400"
                    value={value}
                    checked={prodrating == value}
                    onChange={() => setProdRating(value)}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
        <div className='d-timeblock-main-info mb-2'>
          {/* <div className='d-tmi-item'>
            <label className="input w-full">
              <strong>Title</strong>
              <input type="text" className="grow" placeholder="Enter Timeblock Title" value={editableTitle} onChange={(e) => setEditableTitle(e.target.value)} maxLength={65535} />
              <span className="badge badge-error badge-xs">Required</span>
            </label>
          </div> 
          <div className='d-tmi-item'>
            <fieldset className="fieldset w-full">
              <legend className="fieldset-legend">Note</legend>
              <textarea className="textarea h-16 w-full" placeholder="Bio" value={editableDesc} onChange={(e) => setEditableDesc(e.target.value)}></textarea>
            </fieldset>
          </div> */}
        </div>
        <ViewTimeAllocation 
          allocationData={event.alocation}
          onAllocationChange={setCurrentAllocations} 
          totalDuration={hoursSpent}
          companies={companies}
          projects={projects}
        />
        <div className="modal-action">
          <button className="btn btn-error" onClick={handleDelete} disabled={isLoading}>Delete</button>
          <div className="flex-grow"></div> {/* This will push the buttons apart */}
          <button className="btn" onClick={onClose} disabled={isLoading}>Close</button>          
          <button className="btn btn-primary" onClick={handleUpdate} disabled={isLoading}>
            {isLoading ? (
              <>
                <span className="loading loading-spinner"></span>
                Saving...
              </>
            ) : 'Update'}
          </button>
        </div>
      </div>

      {editableStart && editableEnd && (
				<EditTimeModal
					isOpen={showEditTimeModal}
					onClose={() => setShowEditTimeModal(false)}
					onSave={handleTimeUpdate}
					initialStart={editableStart}
					initialEnd={editableEnd}
				/>
			)}
      {/* Confirmation Modal for Delete */}
      <dialog className={`modal ${showConfirmDeleteModal ? 'modal-open' : ''}`}>
        <div className="modal-box">
          <h3 className="font-bold text-lg">Confirm Deletion</h3>
          <p className="py-4">Are you sure you want to delete this timeblock? This action cannot be undone.</p>
          <div className="modal-action">
            <button className="btn" onClick={() => setShowConfirmDeleteModal(false)}>Cancel</button>
            <button className="btn btn-error" onClick={confirmDelete}>
              Delete
            </button>
          </div>
        </div>
      </dialog>
    </dialog>
  );
};

export default ViewEventModal;