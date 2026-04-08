'use client';

import { useEffect } from 'react';
import { logoutAction } from '@/lib/actions/auth-actions';

const LogoutPage = () => {
  useEffect(() => {
    // Clear all items from local storage (e.g., authToken, userData)
    localStorage.clear();

    // Call the server action to clear the httpOnly cookie and redirect.
    // This is a fire-and-forget action.
    logoutAction();
  }, []);

  return (
    <div className="flex w-screen justify-center items-center min-h-screen bg-gradient-to-br from-gray-700 via-gray-900 to-blue-950">
        <span className="loading loading-ring loading-xl text-accent"></span>
    </div>
  );
};

export default LogoutPage;