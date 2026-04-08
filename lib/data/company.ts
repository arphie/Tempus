import { isValid } from "date-fns";
import api, { setAuthToken } from "../api";
import { AxiosError } from "axios";
import { jwtDecode } from "jwt-decode";
// import { cookies } from "next/headers";

/**
 * Handles authentication by retrieving the token from cookies (server-side)
 * or localStorage (client-side) and setting it for API requests.
 */
async function handleAuth() {
    let token: string | undefined | null = null;
    // Check if we are on the server or client
    if (typeof window === 'undefined') {
        // Server-side: dynamically import and use cookies
        const cookieStore = await import('next/headers').then(mod => mod.cookies());
        token = cookieStore.get('authToken')?.value;
    } else {
        // Client-side: use localStorage
        token = localStorage.getItem('authToken');
    }
    
    if (token) { 
        setAuthToken(token);
    }
}

export async function handleAuthBS() {
    await handleAuth();
}

/**
 * Sets up Axios interceptors to handle responses and errors globally.
 * This should be called once when the api instance is created.
 * @param apiInstance The Axios instance to attach the interceptor to.
 */
export function setupInterceptors(apiInstance: any) {
    apiInstance.interceptors.response.use(
        (response: any) => response, // Directly return successful responses
        (error: AxiosError) => {
            // Check if we are on the client side and the error is a 400 Bad Request
            if (typeof window !== 'undefined' && error.response?.status === 400) {
                // Redirect to logout page
                // This is often used when a token is invalid or expired
                window.location.href = '/logout';
            }
            
            // It's important to reject the promise so that individual
            // try/catch blocks in components can still handle other errors.
            return Promise.reject(error);
        }
    );
}

/**
 * Checks if a JWT was issued more than 12 hours ago.
 * @param token The JWT token string.
 * @returns `true` if the token is 12 hours or older, or if the token is invalid/missing. Otherwise, `false`.
 */
export async function isTokenOlderThan12Hours(): Promise<boolean> {
    let token: string | undefined | null = null;
    // Check if we are on the server or client
    if (typeof window === 'undefined') {
        // Server-side: dynamically import and use cookies
        const cookieStore = await import('next/headers').then(mod => mod.cookies());
        token = cookieStore.get('authToken')?.value;
    } else {
        // Client-side: use localStorage
        token = localStorage.getItem('authToken');
    }

    if (!token) {
        return true; // Treat no token as an "old" token.
    }

    try {
        // Decode the token to get the 'iat' (issued at) claim.
        const decodedToken: { iat?: number } = jwtDecode(token);
        const issuedAt = decodedToken.iat;

        if (!issuedAt) {
            console.warn("Token does not have an 'iat' (issued at) claim. Treating as old.");
            return true;
        }

        // 'iat' is in seconds, convert to milliseconds for comparison with Date.now().
        const issuedAtMs = issuedAt * 1000;
        const nowMs = Date.now();
        const ageMs = nowMs - issuedAtMs;

        // 12 hours in milliseconds.
        const twelveHoursInMs = 12 * 60 * 60 * 1000;

        return ageMs >= twelveHoursInMs;

    } catch (error) {
        console.error("Failed to decode token, treating as old:", error);
        return true; // If token is malformed, treat it as old/invalid.
    }
}

interface CompanyData {
    name: string;
    invitedUsers: string[];
}

interface CompanyDetails {
    cname: string;
    cdesc: string;
    caddress?: string;
    cphone?: string;
    clogo?: string;
}



/**
 * Creates a new company by sending a POST request to the API.
 * @param companyData - The data for the new company.
 * @returns The response data from the API.
 */
export async function createCompany(companyData: CompanyData) {
    await handleAuth();

    // The API expects title, description, and emails
    const payload = {
        name: companyData.name,
        emails: companyData.invitedUsers,
    };

    
    const response = await api.post('/company/new', payload);
    return response.data;
}

/**
 * Fetches a paginated list of companies from the API.
 * @param page - The page number to fetch.
 * @param limit - The number of items per page.
 * @returns The response data from the API.
 */
export async function fetchCompanies(page: number, limit: number) {
    await handleAuth();

    const response = await api.get('/company', {
        params: {
            type: 'all',
            page,
            limit,
        },
    });
    return response.data;
}

/**
 * Fetches the details for a single company by its ID.
 * @param companyId - The ID of the company to fetch.
 * @returns The company details from the API.
 */
export async function fetchCompanyDetails(companyId: string) {
    await handleAuth();

    const response = await api.get('/company', {
        params: { companyid: companyId, type: 'details' },
    });
    return response.data;
}

/**
 * Invites new members to a company via email.
 * @param companyId - The ID of the company to invite users to.
 * @param emails - An array of email addresses to invite.
 * @returns The response data from the API.
 */
export async function inviteMembersToCompany(companyId: string, emails: string[]) {
    await handleAuth();

    const response = await api.post('/company/invite', {
        companyid: companyId,
        emails: emails,
    });
    return response.data;
}

/**
 * Invites a single new member to a company with details.
 * @param companyId - The ID of the company to invite the user to.
 * @param memberInfo - The details of the member to invite.
 * @returns The response data from the API.
 */
interface NewMemberInfo {
    firstName: string;
    lastName: string;
    email: string;
    role: string;
}
export async function inviteSingleMember(companyId: string, memberInfo: NewMemberInfo) {
    await handleAuth();

    // Assuming the API can take a user object. Adjust payload as needed.
    const payload = {
        companyid: companyId,
        type: "single",
        fname: memberInfo.firstName,
        lname: memberInfo.lastName,
        email: memberInfo.email,
        userrole: memberInfo.role,
    };
    // console.log(payload)

    const response = await api.post('/company/invitation', payload); // Using the same /company/invite endpoint
    return response.data;
}

/**
 * Fetches profiles for a company.
 * @param companyId - The ID of the company.
 * @param offset - The starting point of the records.
 * @param limit - The number of records to fetch.
 * @returns The list of company profiles.
 */
export async function fetchCompanyProfiles(companyId: string, offset: number, limit: number) {
    await handleAuth();

    const response = await api.get('/company/profiles', {
        params: { type: 'full', companyid: companyId, offset, limit },
    });
    return response.data;
}

/**
 * Updates a company profile.
 * @param profileId - The ID of the profile to update.
 * @param userDetails - The details to update inside cpoptions.
 * @returns The response data from the API.
 */
export async function updateCompanyProfile(profileId: string, userDetails: any) {
    await handleAuth();

    const payload = {
        cpoptions: userDetails
    };

    const response = await api.patch(`/company/profile/${profileId}`, payload);
    return response.data;
}

/**
 * Deletes a company profile by its ID.
 * @param profileId - The ID of the profile to delete.
 * @returns The response data from the API.
 */
export async function deleteCompanyProfile(profileId: string) {
    await handleAuth();

    const response = await api.delete(`/company/people/${profileId}`);
    return response.data;
}

export async function createCompanyRole(params:any) {
    await handleAuth();

     // The API expects title, description, and emails
    const payload = params;

    
    const response = await api.post('/company/roles', payload);
    return response.data;

}

// In /lib/data/company.ts
export async function getCompanyRoles( scompanyid: string | undefined, slimit?: number, sskip?: number ) {
    await handleAuth();

    const response = await api.get('/company/roles', {
        params: { companyid: scompanyid, limit: slimit, skip: sskip },
    });
    return response.data;
}

/**
 * Deletes a company role by its ID.
 * @param roleId - The ID of the role to delete.
 * @returns The response data from the API.
 */
export async function deleteCompanyRole(roleId: string) {
    await handleAuth();

    // The API endpoint for deleting a role is DELETE /company/roles/:roleid
    const response = await api.delete(`/company/roles/${roleId}`);
    return response.data;
}

/**
 * Updates a company role by its ID.
 * @param roleId - The ID of the role to update.
 * @param roleData - The new data for the role (name and scope).
 * @returns The response data from the API.
 */
export async function updateCompanyRole(roleId: string, roleData: { name: string; scope: string[] }) {
    await handleAuth();

    const payload = {
        name: roleData.name,
        scope: JSON.stringify(roleData.scope),
    };

    const response = await api.patch(`/company/roles/${roleId}`, payload);
    return response.data;
}

/**
 * Creates a new customer for a specific company.
 * @param companyId - The ID of the company to which the customer belongs.
 * @param customerData - The data for the new customer.
 * @returns The newly created customer data from the API.
 */
export async function createCompanyCustomer(companyId: string, customerData: any) {
    await handleAuth();

    const payload = {
        ...customerData,
        companyid: companyId,
    };

    const response = await api.post('/company/customer', payload);
    return response.data;
}

/**
 * Fetches customers for a specific company.
 * @param companyId - The ID of the company.
 * @returns A list of customers for the company.
 */
export async function fetchCompanyCustomers(companyId: string) {
    await handleAuth();

    // Assuming the endpoint is /company/customers?companyid=<id>
    // Adjust if your API endpoint is different (e.g., /company/:id/customers)
    const response = await api.get('/company/customers', {
        params: { companyid: companyId, limit: 10, skip: 0 },
    });
    console.log(response.data)
    return response.data;
}

/**
 * Updates an existing customer by their ID.
 * @param customerId - The ID of the customer to update.
 * @param customerData - The new data for the customer.
 * @returns The updated customer data from the API.
 */
export async function updateCompanyCustomer(customerId: string, customerData: any) {
    await handleAuth();

    // The API endpoint for updating a customer is likely PATCH /company/customer/:id
    const response = await api.patch(`/company/customer/${customerId}`, customerData);
    return response.data;
}

/**
 * Deletes an existing customer by their ID.
 * @param customerId - The ID of the customer to delete.
 * @returns The response data from the API.
 */
export async function deleteCompanyCustomer(customerId: string) {
    await handleAuth();

    const response = await api.delete(`/company/customer/${customerId}`);
    return response.data;
}

/**
 * Creates a new vendor/contractor for a specific company.
 * @param companyId - The ID of the company to which the vendor belongs.
 * @param vendorData - The data for the new vendor.
 * @returns The newly created vendor data from the API.
 */
export async function createCompanyVendor(companyId: string, vendorData: any) {
    await handleAuth();

    const payload = {
        ...vendorData,
        companyid: companyId,
    };

    const response = await api.post('/company/vendor', payload);
    return response.data;
}

/**
 * Fetches vendors/contractors for a specific company.
 * @param companyId - The ID of the company.
 * @returns A list of vendors for the company.
 */
export async function fetchCompanyVendors(companyId: string) {
    await handleAuth();

    // Assuming the endpoint is /company/vendors?companyid=<id>
    const response = await api.get('/company/vendor', {
        params: { companyid: companyId, limit: 10, skip: 0 },
    });
    return response.data;
}

/**
 * Updates an existing vendor/contractor by their ID.
 * @param vendorId - The ID of the vendor to update.
 * @param vendorData - The new data for the vendor.
 * @returns The updated vendor data from the API.
 */
export async function updateCompanyVendor(vendorId: string, vendorData: any) {
    await handleAuth();

    // The API endpoint for updating a vendor is likely PATCH /company/vendor/:id
    const response = await api.patch(`/company/vendor/${vendorId}`, vendorData);
    return response.data;
}

/**
 * Deletes an existing vendor/contractor by their ID.
 * @param vendorId - The ID of the vendor to delete.
 * @returns The response data from the API.
 */
export async function deleteCompanyVendor(vendorId: string) {
    await handleAuth();

    const response = await api.delete(`/company/vendor/${vendorId}`);
    return response.data;
}   

/**
 * Fetches a paginated list of companies from the API.
 * @param page - The page number to fetch.
 * @param limit - The number of items per page.
 * @returns The response data from the API.
 */
export async function fetchSlimCompanies(page: number, limit: number) {
    await handleAuth();

    const response = await api.get('/company', {
        params: {
            type: 'slim',
            page,
            limit,
        },
    });
    return response.data.data;
}

/**
 * Validates an invitation token by making a GET request to the API.
 * @param inviteId - The invitation ID from the URL.
 * @returns An object with invitation details and a validity flag.
 */
export async function validateInvitationToken(inviteId: string) {
    // handleAuth() is likely not needed here since this is a public link
    // for users who are not yet signed in.
    try {
        const response = await api.get('/company/invitation', {
            params: {
                type: 'validation_info',
                inviteid: inviteId,
            },
        });
        // Assuming a successful response (2xx) means the token is valid
        // and the data contains companyName and inviterName.
        if(!response.data.data || Object.keys(response.data.data).length === 0) {
            return {data: {}, isValid: false}
        } else {
            return {data: response.data.data[0], isValid: true };
        }
    } catch (error) {
        // Any error (e.g., 404 Not Found, 410 Gone) means the token is invalid.
        console.error("Failed to validate invitation token:", error);
        return {data: {}, isValid: false}
    }
}

export async function registerUserToCompany(params:any) {
     // The API expects title, description, and emails
    const payload = {
        type: "join_from_scratch",
        data: params
    };
    console.log('Payload for registering user to company:', payload);

    
    const response = await api.post('/company/join', payload);
    return response.data;

}

/**
 * Updates the company's details.
 * @param details The company details to update.
 * @returns The updated company data from the API.
 */
export async function updateCompanyDetails(companyid:string | undefined, details: CompanyDetails) {
    await handleAuth(); // Ensure user is authenticated

    try {
        // Assuming a PATCH request to an endpoint that identifies the company via the user's token
        const response = await api.patch('/company/details/'+companyid, details);
        return response.data;
    } catch (error: any) {
        throw new Error(error.response?.data?.message || 'Failed to update company details.');
    }
}

/**
 * Fetches timesheets for a specific company.
 * @param companyId The ID of the company.
 * @returns The timesheet data from the API.
 */
export async function fetchCompanyTimesheets(companyId: string) {
    await handleAuth(); // Ensure user is authenticated
    try {
        const response = await api.get(`/company/stats`, {
            params: {
                items: 'timesheet',
                companyid: companyId,
            },
        });
        
        return response.data;
    } catch (error: any) {
        throw new Error(error.response?.data?.message || 'Failed to fetch company timesheets.');
    }
}


export async function deleteCompany(companyId: string) {
    await handleAuth(); // Ensure user is authenticated
    try {
        const response = await api.delete(`/company/${companyId}`);
        return response.data;
    } catch (error: any) {
        throw new Error(error.response?.data?.message || 'Failed to delete company.');
    }
}