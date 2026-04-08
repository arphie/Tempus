'use client';
import React from 'react';
import Link from 'next/link';

interface Company {
    id: string;
    cname: string;
    cowner: string;
    created_at: string;
}

interface GridViewProps {
    data: Company[];
}

function getInitials(name: string): string {
    const words = name.trim().split(/\s+/);
    if (words.length >= 2) {
        return (words[0][0] + words[1][0]).toUpperCase();
    }
    return name.slice(0, 2).toUpperCase();
}

function formatDate(dateStr: string): string {
    try {
        return new Date(dateStr).toLocaleDateString(undefined, {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
        });
    } catch {
        return dateStr;
    }
}

const GridView: React.FC<GridViewProps> = ({ data }) => {
    const compact = data.length >= 6;

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {data.map((company) => (
                <div
                    key={company.id}
                    className={`card bg-base-100 shadow-md hover:shadow-xl transition-all duration-200 ${compact ? 'card-compact' : ''}`}
                >
                    <div className="card-body">
                        {/* Avatar + Name */}
                        <div className="flex items-start gap-4">
                            <div className="avatar avatar-placeholder">
                                <div className="bg-primary text-primary-content rounded-lg w-14 h-14 shrink-0">
                                    <span className="text-lg font-bold">{getInitials(company.cname)}</span>
                                </div>
                            </div>
                            <div className="min-w-0 flex-1">
                                <h2 className="card-title text-base-content font-bold truncate leading-tight">
                                    {company.cname}
                                </h2>
                                {/* Owner */}
                                <div className="flex items-center gap-1 mt-1 text-sm text-base-content/70">
                                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-3.5 shrink-0">
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z" />
                                    </svg>
                                    <span className="truncate">{company.cowner}</span>
                                </div>
                            </div>
                        </div>

                        <div className="divider my-2"></div>

                        {/* Date */}
                        <div className="flex items-center gap-1.5 text-sm text-base-content/60">
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-3.5 shrink-0">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 0 1 2.25-2.25h13.5A2.25 2.25 0 0 1 21 7.5v11.25m-18 0A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75m-18 0v-7.5A2.25 2.25 0 0 1 5.25 9h13.5A2.25 2.25 0 0 1 21 11.25v7.5" />
                            </svg>
                            <span>Joined {formatDate(company.created_at)}</span>
                        </div>

                        {/* Action */}
                        <div className="card-actions justify-end mt-2">
                            <Link href={`/company/${company.id}`} passHref>
                                <button className="btn btn-primary btn-sm w-full">
                                    Open Details
                                </button>
                            </Link>
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );
};

export default GridView;
