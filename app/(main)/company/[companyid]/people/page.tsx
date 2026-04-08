import React from 'react';
import PeopleList from '@/components/Companies/PeopleList';
import { fetchCompanyProfiles, isTokenOlderThan12Hours } from '@/lib/data/company';
import { redirect } from 'next/navigation';

interface User {
    id: string;
    companyid: string,
    userroles: string;
    accesstype: string;
    cpoptions: string;
    cpstatus: string;
    created_at: string;
    userid: string;
    fname: string;
    lname: string;
    email: string;
    profile_image: string | null;
}

type Props = {
  params: Promise<{ companyid: string }>;
};

const CompanyPeoplePage = async ({ params }: Props) => {
    const { companyid } = await params;
    let initialUsers: User[] = [];
    const limit = 50;
    const offset = 0;

    // Fetch initial projects for the company
    if (await isTokenOlderThan12Hours()) {
        redirect('/logout');
    }

    try {
        const response = await fetchCompanyProfiles(companyid, offset, limit);
        // Assuming the API returns an array of users in a 'data' property
        initialUsers = response.data; 
    } catch (error) {
        console.error("Failed to fetch company profiles:", error);
        // Render with an empty list if the API call fails
    }

    return <PeopleList initialUsers={initialUsers} companyId={companyid} />;
};

export default CompanyPeoplePage;