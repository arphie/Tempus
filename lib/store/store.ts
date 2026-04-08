import { create } from 'zustand'

/** --------- BOF handle change of time -------------- */
interface selectedTime {
    timeStart: Date|null,
    timeEnd: Date|null,
    hoursSpent: {
        hours: number,
        minutes: number
    }
    setTimes: (times: [Date, Date, {hours: number, minutes: number}]) => void,
    clearTimes: () => void
}

export const SelectedTime = create<selectedTime>((set, get) => ({
    timeStart: null,
    timeEnd: null,
    hoursSpent: {
        hours: 0,
        minutes: 0
    },
    setTimes: (times) => {
        const [newTimeStart, newTimeEnd, newHoursSpent] = times;
        set((state) => {
            // Check if hoursSpent actually changed to maintain referential integrity
            const isSameHours = 
                state.hoursSpent.hours === newHoursSpent.hours && 
                state.hoursSpent.minutes === newHoursSpent.minutes;

            return {
                timeStart: newTimeStart,
                timeEnd: newTimeEnd,
                // Keep the old object reference if values are identical
                hoursSpent: isSameHours ? state.hoursSpent : newHoursSpent,
            };
        });
    },
    clearTimes: () => set({ timeStart: null, timeEnd: null, hoursSpent: { hours: 0, minutes: 0 } }),
}))

/** --------- EOF handle change of time -------------- */

/** --------- BOF storage of Allocation -------------- */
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

interface TimeAllocatiionData {
  allocation: Allocation[],
  allocate: (allocationData: Allocation) => void,
  updateAllocation: (indexToUpdate: number, updatedData: Allocation) => void,
  disallocate: (indexToRemove: number) => void,
  resetAllocation: () => void
}

export const TimeAllocation = create<TimeAllocatiionData>((set) => ({
    allocation: [],
    // add allocation
    allocate: (allocationData) => set((state) => {
        return {allocation: [...state.allocation, allocationData]}
    }),
    updateAllocation: (indexToUpdate, updatedData) => set((state) => {
        const updatedAllocation = [...state.allocation];
        updatedAllocation[indexToUpdate] = updatedData;
        return { allocation: updatedAllocation };
    }),
    // remove allocation by array index
    disallocate: (indexToRemove) =>
    set((state) => ({ 
      // Use filter to create a new array without the matching ID
      allocation: state.allocation.filter((_, index) => index !== indexToRemove),
    })),
    resetAllocation: () => set({ allocation: [] }),
}))
/** --------- EOF storage of Allocation -------------- */

/** --------- BOF edit time --------------- */

/** --------- EOF edit time --------------- */