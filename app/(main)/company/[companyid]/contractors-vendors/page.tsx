import ContractorVendorList from "@/components/Companies/ContractorVendorList";
import { fetchCompanyVendors, isTokenOlderThan12Hours } from "@/lib/data/company";
import { redirect } from 'next/navigation';

type Props = {
  params: Promise<{ companyid: string }>;
};

const ContractorsVendors = async ({ params }: Props) => {
    const { companyid } = await params;
    // Fetch initial projects for the company
    if (await isTokenOlderThan12Hours()) {
        redirect('/logout');
    }

    // Fetch vendors from the API using the companyid from the URL
    // Assuming the API returns { data: Vendor[] }
    const { data: vendors } = await fetchCompanyVendors(companyid);

    return (
        <ContractorVendorList companyid={companyid} initialData={vendors || []} />
    )
}

export default ContractorsVendors; 