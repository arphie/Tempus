import axios from 'axios';
import { redirect } from 'next/navigation';

/**
 * Handles logging out the user by clearing credentials and redirecting.
 */
const logout = () => {
  // This function can be expanded, e.g., to call a '/logout' API endpoint.
  console.log("Authentication error (403). Logging out...");

  // Ensure this code runs only on the client-side
  // if (typeof window !== 'undefined') {
    // Clear the token from localStorage
    // localStorage.removeItem('authToken');
    // Redirect to the login page
    // try {
    //   redirect('/logout');
    // } catch (error) {
    //   // If it's a redirect, let it pass through!
    //   // Handle actual errors below
    //   console.error("Real error:", error);
    // }
    
  // } else {
    
  //   window.location.href = '/logout';
  // }
};

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8081/', // Your API base URL
  headers: {
    'Content-Type': 'application/json',
  },
});
 
// Add a response interceptor to handle errors globally
api.interceptors.response.use(
  // Any status code that lie within the range of 2xx cause this function to trigger
  (response) => response,
  // Any status codes that falls outside the range of 2xx cause this function to trigger
  (error) => {
    console.log(error)
    if (error.response && error.response.status === 403) {
      logout();
    }
    // Propagate the error so that individual .catch() blocks can still handle it
    return Promise.reject(error);
  }
);
/**
 * Sets the authorization token for all subsequent API requests.
 * @param token The JWT token received from the server.
 */
export const setAuthToken = (token: string | null) => {
  if (token) {
    // Apply the token to every request header
    api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    // Store the token in localStorage for client-side access
    // localStorage.setItem('authToken', token);
    // Store the token in a cookie for server-side access (e.g., SSR, API routes)
    // Set for 7 days, adjust as needed. SameSite=Lax is a good default for security.
    // document.cookie = `authToken=${token}; path=/; max-age=${60 * 60 * 24 * 7}; SameSite=Lax`;
  } else {
    // Remove the token from headers, localStorage, and cookies
    delete api.defaults.headers.common['Authorization'];
    // localStorage.removeItem('authToken');
    // Expire the cookie
    // document.cookie = 'authToken=; path=/; max-age=0';
  }
};

export default api;