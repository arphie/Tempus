import { hoursBetweenEpoc } from "../utility/convertions";
import api, { setAuthToken } from "../api";

const apiURL = process.env.NEXT_PUBLIC_API_BASE_URL;

/** ------------------- BOF Saveing Timeblock ------------------- */
interface Allocation {
    achievements: string[],
    company: string,
    hours: number,
    minutes: number,
    percentage: number,
    project: string,
    relationship: string,
    title: string,
    worktype: string
}

interface Timeblock {
    start: Date,
    end: Date,
    title: string,
    desc: string,
    rating: number,
    alocation: Allocation[]
}

export async function postTimeblock(params:Timeblock) {
    // Retrieve the token from localStorage right before making the API call.
    // This function is called from a Client Component, so it only needs to check localStorage.
    if (typeof window !== 'undefined') {
        const token = localStorage.getItem('authToken');
        if (token) { 
            setAuthToken(token);
        }
    }
    // calculate hours spent
    const hourspent = hoursBetweenEpoc(params.start, params.end)

    console.log(params.start +" ~ "+params.end)

    // build params to save on endpoint
    let dataToSave = {
		title: params.title,
		start: params.start,
		end: params.end,
		accomplishments: null,
		hoursspent: hourspent,
		prodrating: params.rating,
		tagtoclient: null,
		tagtodepartment: null,
		project: null,
		designation: params.alocation
    }

    // post to endpoint
    try {
        const response = await api.post('/timelog/new', dataToSave);
        return response.data;
    } catch (error) {
        console.error('Error saving timeblock:', error);
        throw error;
    }
}

/** ------------------------ EOF Saving Timeblock ------------------- */

/** ------------------- BOF Fetching Timeblocks ------------------- */
export async function fetchTimeblocks(startDate: Date, endDate: Date) {
    // Retrieve the token from localStorage right before making the API call.
    // This function is now client-side only to avoid bundling server-only code.
    if (typeof window !== 'undefined') {
        const token = localStorage.getItem('authToken');
        if (token) { 
            setAuthToken(token);
        }
    }

    try {
        const response = await api.post('/timelog/list', {
            erange: {
                estart: startDate.toISOString(),
                eend: endDate.toISOString()
            }
        });
        return response.data;
    }   catch (error) { 
        console.error('Error fetching timeblocks:', error);
        throw error;
    }
}
/** ------------------------ EOF Fetching Timeblocks ------------------- */

/** ------------------- BOF Update Timeblock ------------------- */

export async function updateTimeblock(dataToUpdate: any) {
    // Retrieve the token from localStorage right before making the API call.
    // This function is called from a Client Component, so it only needs to check localStorage.
    if (typeof window !== 'undefined') {
        const token = localStorage.getItem('authToken');
        if (token) { 
            setAuthToken(token);
        }
    }

    // post to endpoint
    try {
        const response = await api.put('/timelog/update', dataToUpdate);
        return response.data;
    } catch (error) {
        console.error('Error updating timeblock:', error);
        throw error;
    }
}
/** ------------------- EOF Update Timeblock ------------------- */

/** ------------------- BOF Delete Timeblock ------------------- */

export async function deleteTimeblock(timeblockid: string) {
    // Retrieve the token from localStorage right before making the API call.
    // This function is called from a Client Component, so it only needs to check localStorage.
    if (typeof window !== 'undefined') {
        const token = localStorage.getItem('authToken');
        if (token) { 
            setAuthToken(token);
        }
    }

    try {
        // The endpoint likely expects the ID in the request body for deletion.
        const response = await api.delete('/timelog/delete', { params: { id: timeblockid } });
        return response.data;
    } catch (error) {
        console.error('Error deleting timeblock:', error);
        throw error;
    }
}
/** ------------------- EOF Delete Timeblock ------------------- */