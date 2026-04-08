'use client';

import React, { useState, useEffect, useRef } from 'react';
import toast, { Toaster } from 'react-hot-toast';
import { updateCompanyDetails } from '@/lib/data/company';

function resizeImageToBase64(file: File, maxSize = 256, quality = 0.85): Promise<string> {
    return new Promise((resolve, reject) => {
        const img = new Image();
        const objectUrl = URL.createObjectURL(file);
        img.onload = () => {
            URL.revokeObjectURL(objectUrl);
            const ratio = Math.min(maxSize / img.width, maxSize / img.height, 1);
            const canvas = document.createElement('canvas');
            canvas.width = Math.round(img.width * ratio);
            canvas.height = Math.round(img.height * ratio);
            canvas.getContext('2d')?.drawImage(img, 0, 0, canvas.width, canvas.height);
            resolve(canvas.toDataURL('image/jpeg', quality));
        };
        img.onerror = reject;
        img.src = objectUrl;
    });
}

type CompanyDetails = {
    id: string;
    cname: string;
    cdesc: string;
    caddress?: string;
    cphone?: string;
    clogo?: string;
    created_at: string;
    owner_info: any;
};

type CompanySettingsProps = {
    companyDetails: CompanyDetails | null;
};

const CompanyDetailsTab = ({ companyDetails }: CompanySettingsProps) => {
    const [companyName, setCompanyName] = useState('');
    const [companyDescription, setCompanyDescription] = useState('');
    const [companyAddress, setCompanyAddress] = useState('');
    const [companyPhone, setCompanyPhone] = useState('');
    const [companyLogo, setCompanyLogo] = useState('');
    const [logoPreview, setLogoPreview] = useState<string | null>(null);
    const [isUploadingLogo, setIsUploadingLogo] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (companyDetails) {
            setCompanyName(companyDetails.cname || '');
            setCompanyDescription(companyDetails.cdesc || '');
            setCompanyAddress(companyDetails.caddress || '');
            setCompanyPhone(companyDetails.cphone || '');
            setCompanyLogo(companyDetails.clogo || '');
            setLogoPreview(companyDetails.clogo || null);
        }
    }, [companyDetails]);

    const handleLogoFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file || !companyDetails) return;
        if (!file.type.startsWith('image/')) {
            toast.error('Please select an image file.');
            return;
        }
        setIsUploadingLogo(true);
        try {
            const base64 = await resizeImageToBase64(file);
            await updateCompanyDetails(companyDetails.id, {
                cname: companyName,
                cdesc: companyDescription,
                caddress: companyAddress,
                cphone: companyPhone,
                clogo: base64,
            });
            setCompanyLogo(base64);
            setLogoPreview(base64);
            toast.success('Logo updated!');
        } catch (error: any) {
            toast.error(`Failed to upload logo: ${error.message}`);
            if (fileInputRef.current) fileInputRef.current.value = '';
        } finally {
            setIsUploadingLogo(false);
        }
    };

    const handleRemoveLogo = async () => {
        if (!companyDetails) return;
        setIsUploadingLogo(true);
        try {
            await updateCompanyDetails(companyDetails.id, {
                cname: companyName,
                cdesc: companyDescription,
                caddress: companyAddress,
                cphone: companyPhone,
                clogo: '',
            });
            setLogoPreview(null);
            setCompanyLogo('');
            if (fileInputRef.current) fileInputRef.current.value = '';
            toast.success('Logo removed.');
        } catch (error: any) {
            toast.error(`Failed to remove logo: ${error.message}`);
        } finally {
            setIsUploadingLogo(false);
        }
    };

    const handleSaveChanges = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!companyDetails) return;
        setIsSaving(true);
        try {
            await updateCompanyDetails(companyDetails.id, {
                cname: companyName,
                cdesc: companyDescription,
                caddress: companyAddress,
                cphone: companyPhone,
                clogo: companyLogo,
            });
            toast.success('Company details updated successfully!');
        } catch (error: any) {
            toast.error(`Error: ${error.message}`);
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div>
            <Toaster position="top-right" />
            <h2 className="text-xl font-semibold mb-4">Update Company Details</h2>
            <form onSubmit={handleSaveChanges} className="space-y-5 max-w-xl">

                {/* Company Logo */}
                <div>
                    <label className="label-text font-medium block mb-2">Company Logo</label>
                    <div className="flex items-center gap-4">
                        <div className="shrink-0">
                            {logoPreview ? (
                                <div className="avatar">
                                    <div className="w-16 h-16 rounded-xl ring ring-base-300 ring-offset-base-100 ring-offset-1">
                                        <img src={logoPreview} alt="Company logo preview" className="object-cover" />
                                    </div>
                                </div>
                            ) : (
                                <div className="avatar placeholder">
                                    <div className="bg-base-300 text-base-content/40 rounded-xl w-16 h-16">
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                        </svg>
                                    </div>
                                </div>
                            )}
                        </div>
                        <div className="flex flex-col gap-2">
                            <label className={`btn btn-sm btn-outline w-fit ${isUploadingLogo ? 'btn-disabled' : ''}`}>
                                {isUploadingLogo
                                    ? <><span className="loading loading-spinner loading-xs"></span> Uploading...</>
                                    : 'Change Logo'
                                }
                                <input
                                    ref={fileInputRef}
                                    type="file"
                                    accept="image/*"
                                    onChange={handleLogoFileChange}
                                    className="hidden"
                                    disabled={isUploadingLogo}
                                />
                            </label>
                            {logoPreview && !isUploadingLogo && (
                                <button type="button" onClick={handleRemoveLogo} className="btn btn-xs btn-ghost text-error w-fit">
                                    Remove logo
                                </button>
                            )}
                            <p className="text-xs text-base-content/50">PNG, JPG — resized to 256px on upload</p>
                        </div>
                    </div>
                </div>

                <div className="divider my-2"></div>

                {/* Company Name */}
                <div className="form-control">
                    <label htmlFor="companyName" className="label-text font-medium mb-1 block">Company Name</label>
                    <input
                        id="companyName"
                        type="text"
                        value={companyName}
                        onChange={(e) => setCompanyName(e.target.value)}
                        className="input input-bordered w-full"
                        required
                    />
                </div>

                {/* Company Description */}
                <div className="form-control">
                    <label htmlFor="companyDescription" className="label-text font-medium mb-1 block">Company Description</label>
                    <textarea
                        id="companyDescription"
                        value={companyDescription}
                        onChange={(e) => setCompanyDescription(e.target.value)}
                        className="textarea textarea-bordered h-24 w-full"
                    />
                </div>

                {/* Company Address */}
                <div className="form-control">
                    <label htmlFor="companyAddress" className="label-text font-medium mb-1 block">Company Address</label>
                    <textarea
                        id="companyAddress"
                        value={companyAddress}
                        onChange={(e) => setCompanyAddress(e.target.value)}
                        className="textarea textarea-bordered h-20 w-full"
                        placeholder="123 Main St, City, State, ZIP"
                    />
                </div>

                {/* Company Phone */}
                <div className="form-control">
                    <label htmlFor="companyPhone" className="label-text font-medium mb-1 block">
                        Company Phone
                        <span className="text-base-content/40 font-normal ml-1">(optional)</span>
                    </label>
                    <input
                        id="companyPhone"
                        type="tel"
                        value={companyPhone}
                        onChange={(e) => setCompanyPhone(e.target.value)}
                        className="input input-bordered w-full"
                        placeholder="+1 (555) 000-0000"
                    />
                </div>

                <button type="submit" className="btn btn-primary mt-2" disabled={isSaving}>
                    {isSaving && <span className="loading loading-spinner"></span>}
                    {isSaving ? 'Saving...' : 'Save Changes'}
                </button>
            </form>
        </div>
    );
};

export default CompanyDetailsTab;
