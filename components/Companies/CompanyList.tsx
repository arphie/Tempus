'use client';

import React, { useState, useEffect } from 'react';
import GridView from '@/components/Companies/GridView';
import ListView from '@/components/Companies/ListView';
import AddCompanyModal from '@/components/Companies/AddCompanyModal';
import { Toaster } from 'react-hot-toast';

interface Company {
    id: string;
    cname: string;
    cowner: string;
    created_at: string;
}

interface CompanyListProps {
    initialCompanies: Company[];
}

const VIEW_STORAGE_KEY = 'companies_view_preference';

const CompanyList: React.FC<CompanyListProps> = ({ initialCompanies }) => {
    const [view, setView] = useState<'grid' | 'list'>('grid');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [companies, setCompanies] = useState(initialCompanies);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const saved = localStorage.getItem(VIEW_STORAGE_KEY);
        if (saved === 'list' || saved === 'grid') {
            setView(saved);
        }
        setIsLoading(false);
    }, []);

    const handleViewChange = (newView: 'grid' | 'list') => {
        setView(newView);
        localStorage.setItem(VIEW_STORAGE_KEY, newView);
    };

    const handleCompanyCreate = () => {
        setTimeout(() => {
            window.location.reload();
        }, 1000);
    };

    if (isLoading) {
        return (
            <div className="flex justify-center items-center h-[calc(100vh-10rem)]">
                <span className="loading loading-spinner loading-lg"></span>
            </div>
        );
    }

    return (
        <div className="p-4 md:p-8">
            {/* Page Header */}
            <div className="flex flex-col md:flex-row justify-between md:items-center mb-8 gap-4">
                <div className="flex items-center gap-3">
                    <h1 className="text-3xl font-bold text-base-content">My Companies</h1>
                    <span className="badge badge-neutral badge-lg">{companies.length}</span>
                </div>
                <div className="flex items-center gap-3">
                    <button
                        className="btn btn-outline btn-sm"
                        onClick={() => setIsModalOpen(true)}
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-4">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                        </svg>
                        Add Company
                    </button>
                    {/* View Toggle */}
                    <div className="join">
                        <button
                            className={`join-item btn btn-sm ${view === 'grid' ? 'btn-primary' : 'btn-ghost'}`}
                            onClick={() => handleViewChange('grid')}
                            aria-label="Grid view"
                            title="Grid view"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-4">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6A2.25 2.25 0 0 1 6 3.75h2.25A2.25 2.25 0 0 1 10.5 6v2.25a2.25 2.25 0 0 1-2.25 2.25H6A2.25 2.25 0 0 1 3.75 8.25V6ZM3.75 15.75A2.25 2.25 0 0 1 6 13.5h2.25a2.25 2.25 0 0 1 2.25 2.25v2.25A2.25 2.25 0 0 1 8.25 21H6a2.25 2.25 0 0 1-2.25-2.25v-2.25ZM13.5 6A2.25 2.25 0 0 1 15.75 3.75h2.25A2.25 2.25 0 0 1 20.25 6v2.25A2.25 2.25 0 0 1 18 10.5h-2.25A2.25 2.25 0 0 1 13.5 8.25V6ZM13.5 15.75A2.25 2.25 0 0 1 15.75 13.5h2.25a2.25 2.25 0 0 1 2.25 2.25v2.25a2.25 2.25 0 0 1-2.25 2.25h-2.25a2.25 2.25 0 0 1-2.25-2.25v-2.25Z" />
                            </svg>
                        </button>
                        <button
                            className={`join-item btn btn-sm ${view === 'list' ? 'btn-primary' : 'btn-ghost'}`}
                            onClick={() => handleViewChange('list')}
                            aria-label="List view"
                            title="List view"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-4">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
                            </svg>
                        </button>
                    </div>
                </div>
            </div>

            {/* Empty State */}
            {companies.length === 0 ? (
                <div className="hero min-h-[40vh] bg-base-200 rounded-box">
                    <div className="hero-content text-center">
                        <div className="max-w-md">
                            <div className="flex justify-center mb-6">
                                <div className="bg-base-300 rounded-full p-6">
                                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-12 text-base-content/40">
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 21h16.5M4.5 3h15M5.25 3v18m13.5-18v18M9 6.75h1.5m-1.5 3h1.5m-1.5 3h1.5m3-6H15m-1.5 3H15m-1.5 3H15M9 21v-3.375c0-.621.504-1.125 1.125-1.125h3.75c.621 0 1.125.504 1.125 1.125V21" />
                                    </svg>
                                </div>
                            </div>
                            <h2 className="text-2xl font-bold text-base-content">No companies yet</h2>
                            <p className="text-base-content/60 mt-2">You are not affiliated with any company.</p>
                            <button
                                className="btn btn-primary mt-6"
                                onClick={() => setIsModalOpen(true)}
                            >
                                Create your first company
                            </button>
                        </div>
                    </div>
                </div>
            ) : (
                <>
                    {view === 'grid' && <GridView data={companies} />}
                    {view === 'list' && <ListView data={companies} />}
                </>
            )}

            <AddCompanyModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSuccess={handleCompanyCreate}
            />
            <Toaster position="top-right" />
        </div>
    );
};

export default CompanyList;
