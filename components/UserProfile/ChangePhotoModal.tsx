'use client';

import React, { useState, useRef, useEffect } from 'react';
import { uploadProfilePhoto } from '@/lib/data/user-module';
import toast from 'react-hot-toast';

interface ChangePhotoModalProps {
    isOpen: boolean;
    onClose: () => void;
    onPhotoUpload: (newImageUrl: string) => void;
}

const ChangePhotoModal: React.FC<ChangePhotoModalProps> = ({ isOpen, onClose, onPhotoUpload }) => {
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const dialogRef = useRef<HTMLDialogElement>(null);

    useEffect(() => {
        const dialog = dialogRef.current;
        if (isOpen) {
            dialog?.showModal();
        } else {
            dialog?.close();
        }
    }, [isOpen]);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setSelectedFile(e.target.files[0]);
        }
    };

    const handleUpload = async () => {
        if (!selectedFile) {
            toast.error('Please select a file first.');
            return;
        }

        setIsLoading(true);
        try {
            // Call the API to upload the photo
            const newImageUrl = await uploadProfilePhoto(selectedFile);
            onPhotoUpload(newImageUrl); // Pass the new URL to the parent component
            toast.success('Photo uploaded successfully!');
            onClose(); // Close the modal on success
        } catch (error: any) {
            // Handle errors, e.g., show an alert to the user
            toast.error(`Upload failed: ${error.message}`);
        } finally {
            // Ensure loading state is turned off
            setIsLoading(false);
        }
    };

    return (
        <dialog ref={dialogRef} className="modal" onClose={onClose}>
            <div className="modal-box">
                <h3 className="font-bold text-lg">Upload New Profile Photo</h3>
                <div className="py-4">
                    <input type="file" accept="image/*" onChange={handleFileChange} className="file-input file-input-bordered w-full" />
                </div>
                <div className="modal-action">
                    <button className="btn" onClick={onClose} disabled={isLoading}>Cancel</button>
                    <button className="btn btn-primary" onClick={handleUpload} disabled={!selectedFile || isLoading}>
                        {isLoading && <span className="loading loading-spinner"></span>}
                        {isLoading ? 'Uploading...' : 'Upload'}
                    </button>
                </div>
            </div>
        </dialog>
    );
};

export default ChangePhotoModal;