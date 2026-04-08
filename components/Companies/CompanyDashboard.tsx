import React from 'react';
import CompanyMenu from './CompanyMenu';
import Link from 'next/link';

interface Company {
    id: string;
    cname: string;
    cdesc: string;
    coptions: any;
    caddress?: string;
    cphone?: string;
    clogo?: string;
    created_at: string;
    owner_info: { fname: string; lname: string; email: string; };
}

interface CompanyDashboardProps {
    company: Company | null;
    timesheet: any[];
    people: any[];
    customers: any[];
    vendors: any[];
    projects: any[];
}

const CompanyDashboard: React.FC<CompanyDashboardProps> = ({ company, timesheet, people, customers, vendors, projects }) => {
    if (!company) {
        return (
            <div className="p-8 text-center">
                <h1 className="text-2xl font-bold">Company not found</h1>
                <p>The company you are looking for does not exist.</p>
            </div>
        );
    }

    // Timesheet calculations
    const totalHours = timesheet.reduce((sum, log) => sum + (parseInt(log.hour) || 0), 0);
    const totalMins = timesheet.reduce((sum, log) => sum + (parseInt(log.mins) || 0), 0);
    const displayHours = totalHours + Math.floor(totalMins / 60);
    const displayMins = totalMins % 60;
    const recentLogs = timesheet.slice(0, 5);

    // Customer stats
    const activeCustomers = customers.filter(c => c.customer_options?.status === 'Active').length;
    const pendingCustomers = customers.filter(c => c.customer_options?.status === 'Pending').length;

    // Vendor stats
    const activeVendors = vendors.filter(v => v.vendor_personal?.status === 'Active').length;
    const pendingVendors = vendors.filter(v => v.vendor_personal?.status === 'Pending').length;

    // People stats
    const activePeople = people.filter(p => p.cpstatus === 'active').length;

    return (
        <div className="p-4 md:p-6">
            <CompanyMenu />

            {/* Company Header Card */}
            <div className="card bg-base-100 shadow-md mt-4 mb-6">
                <div className="card-body p-5">
                    <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center">
                        {company.clogo ? (
                            <div className="avatar">
                                <div className="w-16 h-16 rounded-xl ring ring-base-300 ring-offset-base-100 ring-offset-1">
                                    <img src={company.clogo} alt={company.cname} className="object-cover" />
                                </div>
                            </div>
                        ) : (
                            <div className="avatar placeholder">
                                <div className="bg-primary text-primary-content rounded-xl w-16 h-16">
                                    <span className="text-2xl font-bold">{company.cname.charAt(0).toUpperCase()}</span>
                                </div>
                            </div>
                        )}
                        <div className="flex-1 min-w-0">
                            <h1 className="text-2xl font-bold">{company.cname}</h1>
                            {company.cdesc && <p className="text-base-content/70 text-sm mt-0.5">{company.cdesc}</p>}
                            <div className="flex flex-wrap gap-x-4 gap-y-1 mt-1.5 text-sm text-base-content/60">
                                <span>
                                    Owner:{' '}
                                    <span className="font-medium text-base-content/80">
                                        {company.owner_info.fname} {company.owner_info.lname}
                                    </span>
                                </span>
                                {company.caddress && (
                                    <span>
                                        Address:{' '}
                                        <span className="font-medium text-base-content/80">{company.caddress}</span>
                                    </span>
                                )}
                                {company.cphone && (
                                    <span>
                                        Phone:{' '}
                                        <span className="font-medium text-base-content/80">{company.cphone}</span>
                                    </span>
                                )}
                            </div>
                        </div>
                        <Link href={`/company/${company.id}/settings`} className="btn btn-sm btn-ghost shrink-0">
                            Edit Details
                        </Link>
                    </div>
                </div>
            </div>

            {/* Stats Row */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                <div className="stat bg-base-100 shadow rounded-box p-4">
                    <div className="stat-figure text-primary">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                    </div>
                    <div className="stat-title text-xs">Hours Logged</div>
                    <div className="stat-value text-primary text-3xl">{displayHours}h</div>
                    <div className="stat-desc">{displayMins}m · {timesheet.length} entries</div>
                </div>
                <div className="stat bg-base-100 shadow rounded-box p-4">
                    <div className="stat-figure text-secondary">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                    </div>
                    <div className="stat-title text-xs">People</div>
                    <div className="stat-value text-secondary text-3xl">{people.length}</div>
                    <div className="stat-desc">{activePeople} active</div>
                </div>
                <div className="stat bg-base-100 shadow rounded-box p-4">
                    <div className="stat-figure text-accent">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                        </svg>
                    </div>
                    <div className="stat-title text-xs">Customers</div>
                    <div className="stat-value text-accent text-3xl">{customers.length}</div>
                    <div className="stat-desc">{activeCustomers} active</div>
                </div>
                <div className="stat bg-base-100 shadow rounded-box p-4">
                    <div className="stat-figure text-success">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                        </svg>
                    </div>
                    <div className="stat-title text-xs">Projects</div>
                    <div className="stat-value text-success text-3xl">{projects.length}</div>
                    <div className="stat-desc">{vendors.length} vendors</div>
                </div>
            </div>

            {/* Main Content Grid */}
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">

                {/* Timesheet Overview — spans 2 cols */}
                <div className="xl:col-span-2">
                    <div className="card shadow-lg overflow-hidden border border-purple-100">
                        {/* Vibrant gradient header */}
                        <div className="bg-gradient-to-r from-violet-500 via-purple-500 to-indigo-500 px-6 py-5">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <div className="bg-white/20 rounded-xl p-2">
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                        </svg>
                                    </div>
                                    <h2 className="text-lg font-bold text-white">Timesheet Overview</h2>
                                </div>
                                <div className="bg-white/20 backdrop-blur-sm text-white text-sm font-semibold px-4 py-1.5 rounded-full border border-white/30">
                                    {displayHours}h {displayMins}m logged
                                </div>
                            </div>
                            {/* Mini stat row */}
                            <div className="flex gap-4 mt-4">
                                <div className="bg-white/15 rounded-xl px-4 py-2 flex-1 text-center">
                                    <p className="text-white/70 text-xs uppercase tracking-wide">Total Hours</p>
                                    <p className="text-white font-bold text-xl">{displayHours}<span className="text-sm font-normal">h</span></p>
                                </div>
                                <div className="bg-white/15 rounded-xl px-4 py-2 flex-1 text-center">
                                    <p className="text-white/70 text-xs uppercase tracking-wide">Minutes</p>
                                    <p className="text-white font-bold text-xl">{displayMins}<span className="text-sm font-normal">m</span></p>
                                </div>
                                <div className="bg-white/15 rounded-xl px-4 py-2 flex-1 text-center">
                                    <p className="text-white/70 text-xs uppercase tracking-wide">Entries</p>
                                    <p className="text-white font-bold text-xl">{timesheet.length}</p>
                                </div>
                            </div>
                        </div>

                        {/* Log entries */}
                        <div className="card-body bg-base-100 p-4">
                            {recentLogs.length > 0 ? (
                                <div className="space-y-2">
                                    {recentLogs.map((log: any, index: number) => {
                                        const colors = [
                                            'from-violet-400 to-purple-500',
                                            'from-indigo-400 to-blue-500',
                                            'from-pink-400 to-rose-500',
                                            'from-amber-400 to-orange-500',
                                            'from-teal-400 to-emerald-500',
                                        ];
                                        const gradient = colors[index % colors.length];
                                        const initials = `${log.fname?.charAt(0) ?? '?'}${log.lname?.charAt(0) ?? ''}`;
                                        return (
                                            <div key={index} className="flex items-start gap-3 p-3 rounded-xl border border-base-200 hover:border-purple-200 hover:bg-purple-50/40 transition-all">
                                                <div className={`shrink-0 w-9 h-9 rounded-full bg-gradient-to-br ${gradient} flex items-center justify-center text-white text-xs font-bold shadow-sm`}>
                                                    {initials}
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <p className="font-semibold text-sm truncate">{log.desc}</p>
                                                    <p className="text-xs text-base-content/50">{log.fname} {log.lname}</p>
                                                    {log.achievements && (
                                                        <p className="text-xs text-base-content/40 mt-0.5 truncate">
                                                            {Array.isArray(log.achievements) ? log.achievements.join(', ') : log.achievements}
                                                        </p>
                                                    )}
                                                </div>
                                                <div className="shrink-0 bg-gradient-to-r from-violet-500 to-indigo-500 text-white text-xs font-bold px-3 py-1 rounded-full shadow-sm">
                                                    {log.hour}h {log.mins}m
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            ) : (
                                <div className="text-center py-10 text-base-content/40">
                                    <div className="w-16 h-16 mx-auto mb-3 rounded-full bg-gradient-to-br from-violet-100 to-indigo-100 flex items-center justify-center">
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-violet-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                        </svg>
                                    </div>
                                    <p className="text-sm font-medium text-base-content/50">No timelogs recorded yet.</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Projects Overview */}
                <div>
                    <div className="card bg-base-100 shadow-md h-full">
                        <div className="card-body">
                            <div className="flex items-center justify-between mb-2">
                                <h2 className="card-title text-lg">Projects</h2>
                                <Link href={`/company/${company.id}/projects`} className="btn btn-xs btn-ghost">View all</Link>
                            </div>
                            <div className="grid grid-cols-3 gap-2 mb-4">
                                <div className="bg-success/10 rounded-lg p-2 text-center">
                                    <div className="text-2xl font-bold text-success">{projects.length}</div>
                                    <div className="text-xs text-base-content/60 mt-0.5">Active</div>
                                </div>
                                <div className="bg-warning/10 rounded-lg p-2 text-center">
                                    <div className="text-2xl font-bold text-warning">—</div>
                                    <div className="text-xs text-base-content/60 mt-0.5">Overdue</div>
                                </div>
                                <div className="bg-error/10 rounded-lg p-2 text-center">
                                    <div className="text-2xl font-bold text-error">—</div>
                                    <div className="text-xs text-base-content/60 mt-0.5">Blocked</div>
                                </div>
                            </div>
                            {projects.length > 0 ? (
                                <ul className="space-y-1.5">
                                    {projects.slice(0, 6).map((proj: any) => (
                                        <li key={proj.id} className="flex items-center gap-2 text-sm p-2 hover:bg-base-200 rounded-lg transition-colors">
                                            <div className="w-2 h-2 rounded-full bg-success shrink-0"></div>
                                            <span className="truncate font-medium flex-1">{proj.proj_name}</span>
                                            {proj.proj_owner && (
                                                <span className="text-xs text-base-content/40 shrink-0">{proj.proj_owner.fname}</span>
                                            )}
                                        </li>
                                    ))}
                                    {projects.length > 6 && (
                                        <p className="text-xs text-base-content/50 text-center pt-1">+{projects.length - 6} more projects</p>
                                    )}
                                </ul>
                            ) : (
                                <p className="text-sm text-center text-base-content/50 py-6">No projects yet.</p>
                            )}
                        </div>
                    </div>
                </div>

                {/* People Overview */}
                <div>
                    <div className="card bg-base-100 shadow-md">
                        <div className="card-body">
                            <div className="flex items-center justify-between mb-3">
                                <h2 className="card-title text-base">People</h2>
                                <Link href={`/company/${company.id}/people`} className="btn btn-xs btn-ghost">View all</Link>
                            </div>
                            <div className="flex gap-2 mb-3">
                                <div className="badge badge-success badge-sm">{activePeople} Active</div>
                                <div className="badge badge-ghost badge-sm">{people.length - activePeople} Other</div>
                            </div>
                            {people.length > 0 ? (
                                <div className="space-y-2">
                                    {people.slice(0, 4).map((person: any) => (
                                        <div key={person.id} className="flex items-center gap-3 p-1.5 hover:bg-base-200 rounded-lg transition-colors">
                                            {person.profile_image ? (
                                                <div className="avatar">
                                                    <div className="w-8 h-8 rounded-full">
                                                        <img src={person.profile_image} alt={person.fname} />
                                                    </div>
                                                </div>
                                            ) : (
                                                <div className="avatar placeholder">
                                                    <div className="bg-neutral text-neutral-content rounded-full w-8 h-8">
                                                        <span className="text-xs">{person.fname?.charAt(0)}{person.lname?.charAt(0)}</span>
                                                    </div>
                                                </div>
                                            )}
                                            <div className="flex-1 min-w-0">
                                                <p className="text-sm font-medium truncate">{person.fname} {person.lname}</p>
                                                <p className="text-xs text-base-content/50 truncate">{person.email}</p>
                                            </div>
                                            <div className={`badge badge-xs shrink-0 ${person.cpstatus === 'active' ? 'badge-success' : 'badge-ghost'}`}>
                                                {person.cpstatus || 'member'}
                                            </div>
                                        </div>
                                    ))}
                                    {people.length > 4 && (
                                        <p className="text-xs text-base-content/50 text-center pt-1">+{people.length - 4} more members</p>
                                    )}
                                </div>
                            ) : (
                                <p className="text-sm text-center text-base-content/50 py-6">No team members yet.</p>
                            )}
                        </div>
                    </div>
                </div>

                {/* Customers Overview */}
                <div>
                    <div className="card bg-base-100 shadow-md">
                        <div className="card-body">
                            <div className="flex items-center justify-between mb-3">
                                <h2 className="card-title text-base">Customers</h2>
                                <Link href={`/company/${company.id}/customers`} className="btn btn-xs btn-ghost">View all</Link>
                            </div>
                            <div className="flex flex-wrap gap-2 mb-3">
                                <div className="badge badge-success badge-sm">{activeCustomers} Active</div>
                                <div className="badge badge-warning badge-sm">{pendingCustomers} Pending</div>
                                <div className="badge badge-ghost badge-sm">{customers.length - activeCustomers - pendingCustomers} Other</div>
                            </div>
                            {customers.length > 0 ? (
                                <ul className="space-y-1.5">
                                    {customers.slice(0, 4).map((cust: any) => (
                                        <li key={cust.id} className="flex items-center gap-2 text-sm p-2 hover:bg-base-200 rounded-lg transition-colors">
                                            <div className="w-2 h-2 rounded-full bg-accent shrink-0"></div>
                                            <span className="truncate flex-1 font-medium">
                                                {cust.customer_personal?.name || cust.customer_desc || 'Unnamed'}
                                            </span>
                                            <span className={`badge badge-xs shrink-0 ${
                                                cust.customer_options?.status === 'Active' ? 'badge-success' :
                                                cust.customer_options?.status === 'Pending' ? 'badge-warning' : 'badge-ghost'
                                            }`}>
                                                {cust.customer_options?.status}
                                            </span>
                                        </li>
                                    ))}
                                    {customers.length > 4 && (
                                        <p className="text-xs text-base-content/50 text-center pt-1">+{customers.length - 4} more customers</p>
                                    )}
                                </ul>
                            ) : (
                                <p className="text-sm text-center text-base-content/50 py-6">No customers yet.</p>
                            )}
                        </div>
                    </div>
                </div>

                {/* Contractors & Vendors Overview */}
                <div>
                    <div className="card bg-base-100 shadow-md">
                        <div className="card-body">
                            <div className="flex items-center justify-between mb-3">
                                <h2 className="card-title text-base">Contractors & Vendors</h2>
                                <Link href={`/company/${company.id}/contractors-vendors`} className="btn btn-xs btn-ghost">View all</Link>
                            </div>
                            <div className="flex gap-2 mb-3">
                                <div className="badge badge-success badge-sm">{activeVendors} Active</div>
                                <div className="badge badge-warning badge-sm">{pendingVendors} Pending</div>
                                <div className="badge badge-ghost badge-sm">{vendors.length - activeVendors - pendingVendors} Other</div>
                            </div>
                            {vendors.length > 0 ? (
                                <ul className="space-y-1.5">
                                    {vendors.slice(0, 4).map((vendor: any) => (
                                        <li key={vendor.id} className="flex items-center gap-2 text-sm p-2 hover:bg-base-200 rounded-lg transition-colors">
                                            <div className="w-2 h-2 rounded-full bg-info shrink-0"></div>
                                            <span className="truncate flex-1 font-medium">
                                                {vendor.vendor_personal?.name || vendor.vendor_desc || 'Unnamed'}
                                            </span>
                                            <span className={`badge badge-xs shrink-0 ${
                                                vendor.vendor_personal?.status === 'Active' ? 'badge-success' :
                                                vendor.vendor_personal?.status === 'Pending' ? 'badge-warning' : 'badge-ghost'
                                            }`}>
                                                {vendor.vendor_personal?.status}
                                            </span>
                                        </li>
                                    ))}
                                    {vendors.length > 4 && (
                                        <p className="text-xs text-base-content/50 text-center pt-1">+{vendors.length - 4} more</p>
                                    )}
                                </ul>
                            ) : (
                                <p className="text-sm text-center text-base-content/50 py-6">No contractors or vendors yet.</p>
                            )}
                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
};

export default CompanyDashboard;
