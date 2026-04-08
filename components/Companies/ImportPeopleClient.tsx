'use client';

import CompanyMenu from './CompanyMenu';
// import FileUploader from "@/components/Companies/FileUploader";

const ImportPeopleClient = () => {

    const handleDataUpload = (data: any[]) => {
        console.log("--- Parsed File Content ---");
        console.log(data);
        console.log("---------------------------");
        // Here, you can process the array of data,
        // for example, by sending it to your backend API.
    };

    return (
        <div className="p-4 md:p-8">
            <CompanyMenu />
            <h1 className="text-3xl font-bold mb-6">Import Poeple</h1>
            {/* <FileUploader onUpload={handleDataUpload} /> */}
        </div>
    );
}

export default ImportPeopleClient;