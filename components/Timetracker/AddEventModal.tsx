'use client';

import React, { useState, useEffect, useMemo } from 'react'; // Import useMemo
import { toast } from 'react-hot-toast';
import { TimeAllocation as timeAloc } from '@/lib/store/store';
import { postTimeblock } from '@/lib/data/time-tracking';
import { hoursBetweenEpoc } from '@/lib/utility/convertions'; // Import hoursBetweenEpoc
import TimeAllocation from '@/components/Timetracker/TimeAllocation';
import { useShallow } from 'zustand/react/shallow'
import { SelectedTime } from '@/lib/store/store';

interface SlotInfo {
  start: Date;
  end: Date;
}

interface MyEvent {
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

interface AddEventModalProps {
  show: boolean;
  onClose: () => void;
  onSave: (event: MyEvent) => void;
  slotInfo: SlotInfo | null;
  companies: Company[];
  projects: Project[];
}

const AddEventModal: React.FC<AddEventModalProps> = ({ show, onClose, onSave, slotInfo, companies, projects }) => { // slotInfo is not directly used for state initialization anymore
  
  const [eventTitle, setEventTitle] = useState('');
  const [eventDesc, setEventDesc] = useState('');
  const [prodrating, setProdRating] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [timeStart, setTimeStart] = useState<Date | undefined>(slotInfo?.start);
  const [timeEnd, setTimeEnd] = useState<Date | undefined>(slotInfo?.end);

  const setSelectedTime = SelectedTime((state) => state.setTimes);

  const stars = [1, 2, 3, 4, 5];
  const timeAllocationData = timeAloc((state) => state.allocation);

  const displayHoursSpent = useMemo(() => {
    if (!timeStart || !timeEnd) return { hours: 0, minutes: 0 };
    setSelectedTime([timeStart, timeEnd, hoursBetweenEpoc(timeStart, timeEnd)])
    return hoursBetweenEpoc(timeStart, timeEnd);
  }, [timeStart, timeEnd]);

  // Reset form and initialize eventTitle when modal opens or closes
  useEffect(() => {
    if (show) {
      if (timeStart) {
        setEventTitle(timeStart.toLocaleString());
      }
      setTimeStart(slotInfo?.start);
      setTimeEnd(slotInfo?.end);
      setEventDesc('');
      setProdRating(0);
    } else { // Reset form when modal is closed
      setEventTitle('');
      setEventDesc('');
      setProdRating(0);
    }
  }, [show, slotInfo]);

  // Helper to format Date to 'yyyy-MM-ddTHH:mm' for input[type=datetime-local]
  const formatDateForInput = (date: Date | undefined) => {
    if (!date) return '';
    const d = new Date(date.getTime() - (date.getTimezoneOffset() * 60000));
    return d.toISOString().slice(0, 16);
  };

  const handleStartTimeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newStart = new Date(e.target.value);
    if (timeEnd && newStart >= timeEnd) {
      toast.error("Start time must be before end time.");
      return;
    }
    setTimeStart(newStart);
  };

  const handleEndTimeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newEnd = new Date(e.target.value);
    if (timeStart && newEnd <= timeStart) {
      toast.error("End time must be before start time.");
      return;
    }
    setTimeEnd(newEnd);
  };


  const handleSave = async () => {
    // Use local timeStart and timeEnd state
    if (!timeStart || !timeEnd) {
      toast.error('Timeblock start and end times are missing.');
      return;
    }
    const newEventData = {
      // This object structure is for the API call
      start: timeStart,
      end: timeEnd,
      title: eventTitle || timeStart.toLocaleString(), 
      desc: eventDesc,
      rating: prodrating,
      alocation: timeAllocationData,
    };

    setIsLoading(true);
    try {
      // Save timeblock to the backend
      const savedData = await postTimeblock(newEventData);
      console.log('show saved timeblock', savedData.data[0].id)
      let savedNewData = {...newEventData, id: savedData.data[0].id}

      // Prepare data for the parent component's state (calendar view)
      const dataForListing = {
        ...savedNewData,  
        alocation: JSON.stringify(timeAllocationData),
      };

      toast.success('Timeblock saved successfully!');
      onSave(dataForListing);
      onClose();
    } catch (error) {
      console.error("Failed to save timeblock:", error);
      toast.error('Failed to save timeblock. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <dialog className={`modal ${show ? 'modal-open' : ''}`}>
      <div className="modal-box w-full max-w-7xl">
        <h3 className="font-bold text-xl">Performance Tracker Entry</h3>
        <div className="d-pt-stats stats grid grid-cols-3 shadow mb-4">
          <div className="d-pt-stats-item stat col-span-2">
            <div className="stat-title">Timelog & Duration</div>
            <div className='grid grid-cols-3 gap-2'>
				<div>
					<div className="form-control">
						<label className="label py-0 block"><span className="label-text text-xs">Start Time</span></label>
						<input
							type="datetime-local"
							className="input input-bordered input-sm w-full"
							value={formatDateForInput(timeStart)}
							onChange={handleStartTimeChange}
							/>
					</div>
				</div>
				<div>
					<div className="form-control">
						<label className="label py-0 block"><span className="label-text text-xs">End Time</span></label>
						<input
							type="datetime-local"
							className="input input-bordered input-sm w-full"
							value={formatDateForInput(timeEnd)}
							onChange={handleEndTimeChange}
							/>
					</div>
				</div>
				<div className='flex items-center justify-center h-15'>
					<div className="text-2xl font-bold">
						{displayHoursSpent.hours}hr {displayHoursSpent.minutes}mins
					</div>
				</div>
			</div>
          </div>
          <div className="d-pt-stats-item stat">
            <div className="stat-title">Productivity Rating</div>
            <div className="stat-value">
              <div className="rating rating-lg">
                <input
                  type="radio"
                  name="rating-10"
                  className="rating-hidden"
                  value={0}
                  checked={prodrating === 0}
                  onChange={() => setProdRating(0)}
                />
                {stars.map((value) => (
                  <input
                    key={value}
                    type="radio"
                    name="rating-10"
                    className="mask mask-star-2 bg-orange-400"
                    value={value}
                    checked={prodrating === value}
                    onChange={() => setProdRating(value)}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
        <TimeAllocation companies={companies} projects={projects} />
        <div className="modal-action">
          <button className="btn" onClick={onClose} disabled={isLoading}>
            Cancel
          </button>
          <button className="btn btn-primary" onClick={handleSave} disabled={isLoading}>
            {isLoading ? (
              <>
                <span className="loading loading-spinner"></span>
                Saving...
              </>
            ) : 'Enter Timeblock'}
          </button>
        </div>
      </div>
    </dialog>
  );
};

export default AddEventModal;