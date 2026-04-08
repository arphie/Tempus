import CompanySettings from "@/components/Companies/CompanySettings";
import { fetchCompanyDetails, isTokenOlderThan12Hours} from '@/lib/data/company';
import { redirect } from 'next/navigation';

// It's a good practice to use object destructuring for props
type Props = {
  params: Promise<{ companyid: string }>;
};

// React components should be in PascalCase
const CompanySettingsPage = async ({ params }: Props) => {
    let companyDetails = null;
    const { companyid } = await params;

    // Fetch initial projects for the company
    if (await isTokenOlderThan12Hours()) {
        redirect('/logout');
    }

    try {
        const response = await fetchCompanyDetails(companyid);
        companyDetails = response.data; // Assuming the details are in a 'data' property
    } catch (error) {
        console.error("Failed to fetch company details:", error);
        // You could render an error component here or return a message
    }
    
    return (
        <CompanySettings companyDetails={companyDetails} />
    )
}

export default CompanySettingsPage;