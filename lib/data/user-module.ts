import api, { setAuthToken } from "../api";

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

interface UserData {
    firstName: string;
    lastName: string;
    email: string;
    password: string;
}

/**
 * Registers a new user by sending a POST request to the API.
 * @param userData - The data for the new user.
 * @returns The response data from the API, typically including user info and a token.
 */
export async function registerUser(userData: UserData) {
    const payload = {
        fname: userData.firstName,
        lname: userData.lastName,
        email: userData.email,
        password: userData.password,
    };

    try {
        // Assuming the registration endpoint is /auth/register
        const response = await api.post('/user/register', payload);
        return response.data;
    } catch (error: any) {
        // Re-throw the error to be caught by the calling component
        throw new Error(error.response?.data?.message || 'An error occurred during registration.');
    }
}

export const saveUserData = (user: any) => {
    localStorage.setItem('userData', JSON.stringify(user));
};

export const saveUserToken = (token: string) => {
    localStorage.setItem('authToken', token);
};

export const getUserToken = () => {
    return localStorage.getItem('authToken');
};

export const sendForgotPasswordEmail = async (email: string) => {
    const payload = {
        email: email,
    };

    try {
        // Assuming the registration endpoint is /auth/register
        const response = await api.post('/user/fp/send', payload);
        return response.data;
    } catch (error: any) {
        // Re-throw the error to be caught by the calling component
        throw new Error(error.response?.data?.message || 'An error occurred during registration.');
    }
}

/**
 * Validates a password reset token.
 * @param token The password reset token from the URL.
 * @returns An object indicating if the token is valid.
 */
export async function validateResetToken(token: string) {
    try {
        // Assuming a GET endpoint to validate the token
        await api.get('/user/fp/validate', { params: { token } });
        return { isValid: true };
    } catch (error) {
        console.error("Failed to validate reset token:", error);
        return { isValid: false };
    }
}

/**
 * Resets the user's password using a valid token.
 * @param token The password reset token.
 * @param password The new password.
 * @returns The response from the API.
 */
export async function resetPassword(userid: string, password: string) {
    try {
        const response = await api.post('/user/fp/reset', { userid, password });
        return response.data;
    } catch (error: any) {
        throw new Error(error.response?.data?.message || 'Failed to reset password.');
    }
}

/**
 * Fetches the user profile data from the API.
 * @returns The user profile data.
 */
export async function getUserProfile() {
    await handleAuth();

    try {
        const response = await api.get('/user/profile');
        return response.data.data;
    } catch (error: any) {
        throw new Error(error.response?.data?.message || 'Failed to fetch user profile.');
    }
}

/**
 * Uploads a new user profile photo.
 * @param photo The image file to upload.
 * @returns The new image URL from the API.
 */
export async function uploadProfilePhoto(photo: File) {
    await handleAuth(); // Ensure the user is authenticated

    const formData = new FormData();
    formData.append('profile', photo);

    try {
        const response = await api.post('/user/profile/upload', formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        console.log('Upload response:', response.data);
        // Assuming the API returns the new image URL in response.data.data.imagePath
        return response.data.data.imagePath;
    } catch (error: any) {
        throw new Error(error.response?.data?.message || 'Failed to upload photo.');
    }
}

/**
 * Updates the user's profile details.
 * @param details The user details to update (e.g., fname, lname).
 * @returns The updated user data from the API.
 */
export async function updateUserProfile(details: { fname: string; lname: string }) {
    await handleAuth(); // Ensure the user is authenticated

    const payload = {
        fname: details.fname,
        lname: details.lname,
    };

    try {
        const response = await api.patch('/user/profile', payload);
        return response.data.data;
    } catch (error: any) {
        throw new Error(error.response?.data?.message || 'Failed to update profile.');
    }
}

/**
 * Updates the user's password.
 * @param passwords An object containing currentPassword and newPassword.
 * @returns The success message from the API.
 */
export async function updatePassword(passwords: { currentPassword: string; newPassword: string }) {
    await handleAuth(); // Ensure the user is authenticated

    const payload = {
        oldpass: passwords.currentPassword,
        newpass: passwords.newPassword,
    };

    try {
        const response = await api.patch('/user/changepass', payload);
        return response.data;
    } catch (error: any) {
        throw new Error(error.response?.data?.message || 'Failed to update password.');
    }
}