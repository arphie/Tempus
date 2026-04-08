"use client";

import { useEffect, useState } from 'react';

const HeaderClock = () => {

    const [time, setTime] = useState<string>("");

    useEffect(() => {
        // Define formatters once inside useEffect to save memory
        const dateOptions: Intl.DateTimeFormatOptions = { 
            month: 'long', 
            day: '2-digit', 
            year: 'numeric', 
            timeZone: 'UTC' 
        };
        
        const timeOptions: Intl.DateTimeFormatOptions = { 
            hour: '2-digit', 
            minute: '2-digit', 
            second: '2-digit',
            hour12: true, 
            timeZone: 'UTC' 
        };

        const updateClock = () => {
            console.log('tikcing')
            const now = new Date();
            const dateStr = now.toLocaleDateString('en-US', dateOptions);
            const timeStr = now.toLocaleTimeString('en-US', timeOptions).toLowerCase();
            setTime(`${dateStr} ${timeStr} UTC`);
        };

        // Run once immediately so it's not blank for the first second
        updateClock();

        const timer = setInterval(updateClock, 1000);
        return () => clearInterval(timer);
    }, []);
    
    return (
        <div className='d-header-time badge badge-success mt-3'>{time}</div>
    )
}

export default HeaderClock;