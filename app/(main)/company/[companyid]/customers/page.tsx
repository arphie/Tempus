import React from 'react';
import CustomerList from '@/components/Companies/CustomerList';
import { fetchCompanyCustomers, isTokenOlderThan12Hours } from '@/lib/data/company';
import { redirect } from 'next/navigation';

type Props = {
  params: Promise<{ companyid: string }>;
};


const CompanyCustomersPage = async ({ params }: Props) => {
  const { companyid } = await params;
  // Fetch initial projects for the company
  if (await isTokenOlderThan12Hours()) {
      redirect('/logout');
  }
  
  // Fetch customers from the API using the companyid from the URL
  // The 'data' property is assumed based on the structure of other API calls.
  // If the API returns the array directly, you can use `const customers = await fetchCompanyCustomers...`
  const { data: customers } = await fetchCompanyCustomers(companyid);
  console.log('Fetched customers:', customers);

  // The CustomerList component will now receive the dynamically fetched customers.
  return <CustomerList initialCustomers={customers || []} companyId={companyid} />;
};

export default CompanyCustomersPage;