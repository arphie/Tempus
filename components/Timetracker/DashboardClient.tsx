'use client';

import React, { useState, useCallback, useEffect } from 'react';
import { Toaster } from 'react-hot-toast';
import { Calendar, dateFnsLocalizer, Views, View } from 'react-big-calendar';
import { format, parse, startOfWeek, getDay, endOfWeek, startOfMonth, endOfMonth, eachDayOfInterval } from 'date-fns';
import {enUS} from 'date-fns/locale/en-US';
import 'react-big-calendar/lib/css/react-big-calendar.css';

import PageTitle from '@/components/PageTitle';
import AddEventModal from '@/components/Timetracker/AddEventModal';
import { TimeAllocation as timeAloc } from '@/lib/store/store';
import ViewEventModal from '@/components/Timetracker/ViewEventModal';
import { SelectedTime } from '@/lib/store/store';

import { fetchTimeblocks } from '@/lib/data/time-tracking';
import { hoursBetweenEpoc } from '@/lib/utility/convertions';

// Setup the localizer by providing the functions we imported from date-fns
const locales = {
  'en-US': enUS,
};
const localizer = dateFnsLocalizer({
  format,
  parse,
  startOfWeek,
  getDay,
  locales,
});

interface Company {
  id: number;
  cname: string;
}

interface Project {
  id: number;
  name: string;
}

interface MyEvent {
  title: string;
  start: Date;
  end: Date;
  desc: string;
  rating: number;
  alocation: string;
}

interface SelectedTimeBlock {
	id: string,
	title: string;
	start: Date;
	end: Date;
	desc: string;
	rating: number;
	alocation: string;
}


interface SlotInfo {
  start: Date;
  end: Date;
}

interface DashboardClientProps {
	companies: Company[];
	projects: Project[];
}

const DashboardClient: React.FC<DashboardClientProps> = ({ companies, projects }) => {
	const [events, setEvents] = useState<MyEvent[]>([]);
	const [showModal, setShowModal] = useState(false);
	const [selectedSlot, setSelectedSlot] = useState<SlotInfo | null>(null);
	const [showViewModal, setShowViewModal] = useState(false);
	const [selectedEvent, setSelectedEvent] = useState<SelectedTimeBlock | null>(null);
	const [currentDate, setCurrentDate] = useState(new Date());
	const [currentView, setCurrentView] = useState<View>(Views.WEEK);

	const setSelectedTime = SelectedTime((state) => state.setTimes);
	const resetAllocatedData = timeAloc((state) => state.resetAllocation)

	const fetchEvents = useCallback(async (rangeStart:any, rangeEnd:any) => {
		

		const fetchedEvents = await fetchTimeblocks(rangeStart, rangeEnd);
		console.log('running in fetchEvents')
		if (fetchedEvents) {
			const processedEvents = fetchedEvents.data.map((event: any) => ({
				...event,
				start: new Date(event.event_start),
				end: new Date(event.event_end),
				title: event.title,
				rating: event.prodrating,
				alocation: event.alocation,
			}));
			setEvents(processedEvents);
			console.log('Fetched events:', processedEvents);
		}
	}, []);
	
	useEffect(() => {
		let rangeStart, rangeEnd;
		if (currentView === Views.WEEK) {
			rangeStart = startOfWeek(currentDate, { weekStartsOn: 0 });
			rangeEnd = endOfWeek(currentDate, { weekStartsOn: 0 });
		} else if (currentView === Views.MONTH) {
			rangeStart = startOfMonth(currentDate);
			rangeEnd = endOfMonth(currentDate);
		} else {
			// Default or other views
			rangeStart = startOfWeek(currentDate, { weekStartsOn: 0 });
			rangeEnd = endOfWeek(currentDate, { weekStartsOn: 0 });
		}

		fetchEvents(rangeStart, rangeEnd);
	}, [currentDate, currentView, fetchEvents]);
	

	// This function is called when a user clicks and drags on the calendar
	const handleSelectSlot = useCallback(
		({ start, end }: SlotInfo) => {
			const hourSpentByCalculation = hoursBetweenEpoc(start, end)
			resetAllocatedData();
			setSelectedTime([start, end, hourSpentByCalculation])
			setSelectedSlot({ start, end });
			setShowModal(true);
		},
		[setSelectedTime, resetAllocatedData]
	);

	const handleSelectEvent = useCallback((event: MyEvent) => {
		let baseevent = JSON.parse(JSON.stringify(event));
		if("designation" in baseevent){
			baseevent.alocation = baseevent.designation
		}

		if("prodrating" in baseevent){
			baseevent.rating = baseevent.prodrating
		}
		
		setSelectedEvent(baseevent);
		setShowViewModal(true);
	}, []);

	const closeViewModal = () => {
		setShowViewModal(false);
		setSelectedEvent(null);
	};

	const handleNavigate = (newDate: Date) => {
		// const fetchNewEventsOnNavi = async (date: Date) => {
		// 	const firstDate = startOfWeek(date, { weekStartsOn: 0 });
		// 	const lastDate = endOfWeek(date, { weekStartsOn: 0 });

		// 	const fetchedEvents = await fetchTimeblocks(firstDate, lastDate);
		// 	console.log('running in handleNavigate')
		// 	if (fetchedEvents) {
		// 		const processedEvents = fetchedEvents.data.map((event: any) => ({
		// 			...event,
		// 			start: new Date(event.start),
		// 			end: new Date(event.end),
		// 			title: event.title,
		// 			rating: event.prodrating,
		// 			alocation: event.alocation,
		// 		}));
		// 		console.log('Fetched events:', processedEvents);
		// 		setEvents(processedEvents);
		// 	}
		// }
		const firstDate = startOfWeek(newDate, { weekStartsOn: 0 });
		const lastDate = endOfWeek(newDate, { weekStartsOn: 0 });

		// fetchNewEventsOnNavi(newDate);
		fetchEvents(firstDate, lastDate)
		setCurrentDate(newDate);
	};

	const handleViewChange = (newView: View) => {
		console.log('View changed to:', newView);
		// When changing view, we often want to reset to today's date in that new view
		setCurrentDate(new Date()); 
		setCurrentView(newView);
	};

	const handleUpdateSuccess = () => {
		// Refetch the events to show the updated data
		
		const firstDate = startOfWeek(currentDate, { weekStartsOn: 0 });
		const lastDate = endOfWeek(currentDate, { weekStartsOn: 0 });
		fetchEvents(firstDate, lastDate)
	}

	const handleSaveNewEvent = (newEvent: MyEvent) => {
		setEvents((prevEvents) => [...prevEvents, newEvent]);
		// The modal will close itself, but we reset the slot selection here
		setSelectedSlot(null);
	};

	const closeModal = () => {
		setShowModal(false);
		setSelectedSlot(null);
	};

	const formats = {
        dayFormat: (date: any, culture: any, localizer: any) => localizer.format(date, 'MMM dd', culture)+" | "+localizer.format(date, 'eee', culture), // Short day name (e.g., Mon, Tue)
        dayRangeHeaderFormat: ({ start, end }: any, culture: any, localizer: any) => localizer.format(start, 'MMMM dd', culture) + ' - ' + localizer.format(end, 'MMMM dd', culture), // Month and day range,
        monthHeaderFormat: (date: any, culture: any, localizer: any) => localizer.format(date, 'MMMM yyyy', culture), // Month and year
        timeGutterFormat: (date: any, culture: any, localizer: any) => {
            return localizer.format(date, 'h a', culture)
        },
    }

	return (
		<div className="p-4 md:p-8">
			<PageTitle title="My Timeblock" subtitle="Click and drag to create an event" />
			<div className="h-[80vh] bg-base-100 p-4 rounded-lg shadow-lg">
			<Calendar
				localizer={localizer}
				events={events}
				startAccessor="start"
				endAccessor="end"
				defaultView={Views.WEEK}
				view={currentView}
				date={currentDate}
				timeslots={4}
				step={15}
				selectable
				onSelectSlot={handleSelectSlot}
				onNavigate={handleNavigate}
				onView={handleViewChange}
				onSelectEvent={handleSelectEvent}
				style={{ height: '100%' }}
				formats={formats}
				views={[Views.WEEK, Views.MONTH]}
			/>
			</div>

			<AddEventModal
				show={showModal}
				onClose={closeModal}
				onSave={handleSaveNewEvent}
				slotInfo={selectedSlot}
				companies={companies}
				projects={projects}
			/>

			<ViewEventModal
				show={showViewModal}
				onClose={closeViewModal}
				event={selectedEvent}
				onUpdateSuccess={handleUpdateSuccess}
				companies={companies}
				projects={projects}
			/>
			<Toaster position="top-right" />
		</div>
	);
};

export default DashboardClient;