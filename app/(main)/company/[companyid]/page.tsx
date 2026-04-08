import React from 'react';
import CompanyDashboard from '@/components/Companies/CompanyDashboard';
import { fetchCompanyDetails, fetchCompanyTimesheets, fetchCompanyProfiles, fetchCompanyCustomers, fetchCompanyVendors } from '@/lib/data/company';
import { getProjects } from '@/lib/data/project';

type Props = {
  params: Promise<{ companyid: string }>;
};

const ok = <T,>(result: PromiseSettledResult<T>, fallback: T): T =>
    result.status === 'fulfilled' ? result.value : fallback;

const CompanyInnerPage = async ({ params }: Props) => {
    const { companyid } = await params;

    const [detailsRes, timesheetsRes, peopleRes, customersRes, vendorsRes, projectsRes] =
        await Promise.allSettled([
            fetchCompanyDetails(companyid),
            fetchCompanyTimesheets(companyid),
            fetchCompanyProfiles(companyid, 0, 100),
            fetchCompanyCustomers(companyid),
            fetchCompanyVendors(companyid),
            getProjects(companyid, 100, 0),
        ]);

    const companyDetails = ok(detailsRes,    { data: null }).data;
    const timesheets     = ok(timesheetsRes, { data: [] }).data ?? [];
    const people         = ok(peopleRes,     { data: [] }).data ?? [];
    const customers      = ok(customersRes,  { data: [] }).data ?? [];
    const vendors        = ok(vendorsRes,    { data: [] }).data ?? [];
    const projects       = ok(projectsRes,   []) ?? [];

    // Log any failures so they're visible in server logs
    [detailsRes, timesheetsRes, peopleRes, customersRes, vendorsRes, projectsRes].forEach((r, i) => {
        if (r.status === 'rejected') {
            const names = ['details', 'timesheets', 'people', 'customers', 'vendors', 'projects'];
            console.error(`[dashboard] failed to load ${names[i]}:`, r.reason);
        }
    });

    return (
        <CompanyDashboard
            company={companyDetails}
            timesheet={timesheets}
            people={people}
            customers={customers}
            vendors={vendors}
            projects={projects}
        />
    );
};

export default CompanyInnerPage;
