'use client';

import React, { useState, useRef } from 'react';
import { toast } from 'react-hot-toast';
// import Papa from 'papaparse';
// import * as XLSX from 'xlsx';

interface FileUploaderProps {
    onUpload: (data: any[]) => void;
    title?: string;
    description?: string;
}

const MAX_FILE_SIZE_MB = 10;
const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024;
const ACCEPTED_FILE_TYPES = [
    '.csv',
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
];

// const FileUploader: React.FC<FileUploaderProps> = ({ 
//     onUpload, 
//     title = "Upload your file", 
//     description = `Please upload a CSV or Excel file. Max size: ${MAX_FILE_SIZE_MB}MB.` 
// }) => {
//     // const [isParsing, setIsParsing] = useState(false);
//     // const fileInputRef = useRef<HTMLInputElement>(null);

//     // const resetFileInput = () => {
//     //     if (fileInputRef.current) {
//     //         fileInputRef.current.value = '';
//     //     }
//     // };

//     // const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
//     //     const file = event.target.files?.[0];

//     //     if (!file) {
//     //         return;
//     //     }

//     //     // Validation 1: File Type
//     //     const fileExtension = `.${file.name.split('.').pop()?.toLowerCase()}`;
//     //     if (!ACCEPTED_FILE_TYPES.includes(file.type) && !file.name.endsWith('.csv')) {
//     //         toast.error('Invalid file type. Please upload a CSV or Excel file.');
//     //         resetFileInput();
//     //         return;
//     //     }

//     //     // Validation 2: File Size
//     //     if (file.size > MAX_FILE_SIZE_BYTES) {
//     //         toast.error(`File is too large. Maximum size is ${MAX_FILE_SIZE_MB}MB.`);
//     //         resetFileInput();
//     //         return;
//     //     }

//     //     parseFile(file);
//     // };

//     // const parseFile = (file: File) => {
//     //     setIsParsing(true);
//     //     const reader = new FileReader();

//     //     reader.onload = (e) => {
//     //         try {
//     //             const data = e.target?.result;
//     //             let jsonData: any[] = [];

//     //             if (file.name.endsWith('.csv')) {
//     //                 const result = Papa.parse(data as string, { header: true, skipEmptyLines: true });
//     //                 jsonData = result.data;
//     //             } else { // .xls or .xlsx
//     //                 const workbook = XLSX.read(data, { type: 'binary' });
//     //                 const sheetName = workbook.SheetNames[0];
//     //                 const worksheet = workbook.Sheets[sheetName];
//     //                 jsonData = XLSX.utils.sheet_to_json(worksheet);
//     //             }
                
//     //             toast.success(`Successfully parsed ${jsonData.length} rows.`);
//     //             onUpload(jsonData); // Pass the array to the parent component

//     //         } catch (error) {
//     //             console.error("File parsing error:", error);
//     //             toast.error('There was an error parsing the file.');
//     //         } finally {
//     //             setIsParsing(false);
//     //             resetFileInput();
//     //         }
//     //     };

//     //     reader.onerror = () => {
//     //         toast.error('Failed to read the file.');
//     //         setIsParsing(false);
//     //         resetFileInput();
//     //     };

//     //     if (file.name.endsWith('.csv')) {
//     //         reader.readAsText(file);
//     //     } else {
//     //         reader.readAsBinaryString(file);
//     //     }
//     // };

//     // return (
//     //     <div className="card bg-base-100 shadow-xl">
//     //         <div className="card-body">
//     //             <h2 className="card-title">{title}</h2>
//     //             <p>{description}</p>
//     //             <div className="form-control w-full max-w-xs mt-4">
//     //                 <input
//     //                     ref={fileInputRef}
//     //                     type="file"
//     //                     className="file-input file-input-bordered w-full"
//     //                     accept={ACCEPTED_FILE_TYPES.join(',')}
//     //                     onChange={handleFileChange}
//     //                     disabled={isParsing}
//     //                 />
//     //             </div>
//     //             {isParsing && (
//     //                 <div className="mt-4 flex items-center gap-2">
//     //                     <span className="loading loading-spinner loading-sm"></span>
//     //                     <span>Parsing file...</span>
//     //                 </div>
//     //             )}
//     //         </div>
//     //     </div>
//     // );
// };

// export default FileUploader;