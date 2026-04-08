import React from 'react';
import CompanyList from '@/components/Companies/CompanyList';
import { fetchCompanies, isTokenOlderThan12Hours} from '@/lib/data/company';
import { redirect } from 'next/navigation';

// Define a type for the company data for better type safety
interface Company {
    id: string;
    cname: string;
    cowner: string;
    created_at: string; // This might need adjustment based on API response
}

const CompanyPage = async () => {
    const limit = 5;
    let initialCompanies: Company[] = [];

    // Fetch initial projects for the company
    if (await isTokenOlderThan12Hours()) {
        redirect('/logout');
    }

    try {
        // Fetch the first page of companies on the server.
        const fetchedCompanyData = await fetchCompanies(1, limit);
        console.log(fetchedCompanyData.data)
        initialCompanies = fetchedCompanyData.data;
    } catch (error) {
        console.error("Failed to fetch initial companies on the server:", error);
        // Silently fail or handle as needed. The page will render with an empty list.
    }

    return (
        <CompanyList initialCompanies={initialCompanies} />
    );
};

export default CompanyPage; 