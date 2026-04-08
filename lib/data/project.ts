// This is a placeholder for your actual project data fetching logic.
// In a real application, you would fetch this data from your database or API.
import api from "../api";
import { handleAuthBS as handleAuth } from "./company";
import { jwtDecode } from "jwt-decode";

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

export interface Project {
    id: string;
    companyid: string;
    proj_name: string;
    proj_desc: string; // Could be a user ID or name
    proj_owner: {
        id: string;
        fname: string;
        lname: string;
        email: string;  
    }; // Array of user IDs or names
    proj_collaborator: any[];
    created_at: string;
}

export interface SuggestedUser {
    id: string;
    cpoptions: {
        fname: string;
        lname: string;
        email: string;
    }
}

export async function getProjects(companyId: string, limit: number = 20, skip: number = 0): Promise<Project[]> {
    await handleAuth();
    try {
        const response = await api.get('/project', {
            params: { companyid: companyId, limit, skip }
        });
        // Assuming the API returns an object with a 'data' property containing the array of projects
        console.log(response)
        return response.data.data;
    } catch (error: any) {
        console.error("Failed to fetch projects:", error);
        throw new Error(error.response?.data?.message || "An error occurred while fetching projects.");
    }
}

export async function createProject(projectData: Omit<any, 'id' | 'createdAt'>): Promise<{ data:any }> {
    await handleAuth();
    const { companyId, name, description, owner } = projectData;
    const body: Record<string, any> = { name, description, owner };
    if (companyId != null) body.companyid = companyId;
    try {
        const response = await api.post('/project', body);
        return response.data; // Assuming the API returns { data: Project }
    } catch (error: any) {
        console.error("Failed to create project:", error);
        throw new Error(error.response?.data?.message || "An error occurred while creating the project.");
    }
}

export async function deleteProject(projectId: string): Promise<void> {
    await handleAuth();
    try {
        // Assuming the endpoint is /project/:id
        await api.delete(`/project/${projectId}`);
    } catch (error: any) {
        console.error("Failed to delete project:", error);
        throw new Error(error.response?.data?.message || "An error occurred while deleting the project.");
    }
}

export async function updateProject(projectId: string, data: { proj_name?: string; proj_desc?: string }): Promise<Project> {
    await handleAuth();
    try {
        // Assuming the endpoint is PATCH /project/:id
        const response = await api.patch(`/project/${projectId}`, data);
        return response.data.data; // Assuming the API returns { data: Project } with the updated project
    } catch (error: any) {
        console.error("Failed to update project:", error);
        throw new Error(error.response?.data?.message || "An error occurred while updating the project.");
    }
}

export async function getSuggestedUsers(companyId: string): Promise<SuggestedUser[]> {
    await handleAuth();
    try {
        // Assuming the endpoint is /users/suggest?companyid=<companyId>
        const response = await api.get('/company/profiles', {
            params: {
                type: 'trimed',
                companyid: companyId,
                offset: 0,
                limit: 100
            }
        });
        console.log(response.data);
        return response.data.data; // Assuming the API returns { data: SuggestedUser[] }
    } catch (error: any) {
        console.error("Failed to fetch suggested users:", error);
        throw new Error(error.response?.data?.message || "An error occurred while fetching users.");
    }
}

export async function fetchProjectsByCompanyIds(companyIds: string): Promise<Project[]> {
    await handleAuth();
    try {
        const response = await api.get('/project/myprojects', {
            params: { companyid: companyIds }
        });
        // Assuming the API returns an object with a 'data' property containing the array of projects
        return response.data.data;
    } catch (error: any) {
        console.error("Failed to fetch projects by company IDs:", error);
        throw new Error(error.response?.data?.message || "An error occurred while fetching projects.");
    }
}

/** Fetch personal workspace projects — projects owned by the user with no company. */
export async function getPersonalProjects(): Promise<Project[]> {
    await handleAuth();
    try {
        const response = await api.get('/project/personal');
        return response.data.data ?? [];
    } catch (error: any) {
        console.error("Failed to fetch personal projects:", error);
        throw new Error(error.response?.data?.message || "An error occurred while fetching personal projects.");
    }
}

export async function getProjectById(projectId: string): Promise<Project> {
    await handleAuth();
    try {
        const response = await api.get(`/project/${projectId}`);
        return response.data.data;
    } catch (error: any) {
        throw new Error(error.response?.data?.message || 'An error occurred while fetching the project.');
    }
}

export async function addCollaborator(project_id:string, collaboratorid:string[]): Promise<any> {
    await handleAuth();
    try {
        const response = await api.post('/project/assign', { projectid: project_id, userid: collaboratorid });
        return response.data; // Assuming the API returns { data: Project }
    } catch (error: any) {
        console.error("Failed to fetch projects by company IDs:", error);
        throw new Error(error.response?.data?.message || "An error occurred while fetching projects.");
    }
}