'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { registerUserToCompany } from '@/lib/data/company';

/** Login Modules */
import api, { setAuthToken }  from '@/lib/api';
import { saveUserData, saveUserToken} from '@/lib/data/user-module';
import { loginAction } from '@/lib/actions/auth-actions';

interface ValidateInvitationClientProps {
    invitation: {
        data: any,
        isValid: boolean;
    };
    validateid: string;
}

const ValidateInvitationClient: React.FC<ValidateInvitationClientProps> = ({ invitation, validateid }) => { 
    const router = useRouter();
    // 'loading': Checking user session
    // 'valid': Correct user is logged in
    // 'invalid_user': A different user is logged in
    // 'login_required': No user is logged in
    // 'rejected': User clicked 'Reject'
    const [view, setView] = useState<'loading' | 'valid' | 'invalid_user' | 'login_required' | 'rejected'>('loading');
    const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
    const [email, setEmail] = useState(invitation.data.email || '');
    const [password, setPassword] = useState('');
    const [firstName, setFirstName] = useState('');
    const [lastName, setLastName] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [loginError, setLoginError] = useState<string | null>(null);
    const [registerError, setRegisterError] = useState<string | null>(null);

    const checkUserAndInvitation = useCallback(() => {
        // Only proceed if the invitation token itself is valid
        if (!invitation.isValid) {
            setView('valid'); // Let the component render the "invalid link" message
            return;
        }
    
        // Check for logged-in user in localStorage
        const userToken = localStorage.getItem('authToken');
        const userDataString = localStorage.getItem('userData');
    
        if (userToken && userDataString) {
            try {
                const loggedInUser = JSON.parse(userDataString);
                // Compare logged-in user's email with the invitation's email
                if (loggedInUser.email === invitation.data.email) {
                    setView('valid'); // Emails match, show the invitation
                } else {
                    setView('invalid_user'); // Emails don't match
                }
            } catch (error) {
                console.error("Failed to parse user data from localStorage", error);
                setView('login_required'); // Treat parsing error as not being logged in
            }
        } else {
            setView('login_required'); // No token or user data found
        }
    }, [invitation]);

    useEffect(() => {
        checkUserAndInvitation();
    }, [checkUserAndInvitation]);

    const handleAccept = () => {
        // Redirect to signup, potentially with the token to pre-fill info
        router.push(`/signup?invitation=${validateid}`);
    };

    const handleReject = () => {
        setView('rejected');
    };

    // A login handler for the form
    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setLoginError(null);
        try {
            // TODO: Replace with your actual login API call
            console.log('Logging in with', { email, password });
            // const { token, user } = await loginUser(email, password);
            // localStorage.setItem('authToken', token);
            // localStorage.setItem('userData', JSON.stringify(user));

            // For demonstration, we'll simulate a login and refresh the component's logic
            // console.log(`Simulating login for: ${email}`);
            // localStorage.setItem('authToken', 'fake-token-after-login');
            // localStorage.setItem('userData', JSON.stringify({ email }));
            // checkUserAndInvitation(); // Re-run the validation logic after "login"
        } catch (error: any) {
            setLoginError(error.message || 'Login failed. Please check your credentials.');
        }
        setIsLoading(false);
    };

    const handleRegister = async (e: React.FormEvent) => {
        e.preventDefault();
        if (password !== confirmPassword) {
            setRegisterError("Passwords do not match.");
            return;
        }
        setIsLoading(true);
        setRegisterError(null);
        try {
            // TODO: Replace with your actual registration API call
            const dataToSave = {
                inviteid: validateid,
                companyid: invitation.data.companyid,
                fname: firstName,
                lname: lastName,
                email: email,
                password: password
            }
            const savedUser = await registerUserToCompany(dataToSave);
            let {token, user} = savedUser.data;
            setAuthToken(token);
            saveUserData(user)
            saveUserToken(token)
            loginAction(token);


            router.push('/home');


            // localStorage.setItem('authToken', token);
            // localStorage.setItem('userData', JSON.stringify(user));

            // For demonstration, simulate registration and re-check user status
            // localStorage.setItem('authToken', 'fake-token-after-register');
            // localStorage.setItem('userData', JSON.stringify({ email, firstName, lastName }));
            // checkUserAndInvitation(); // Re-run the validation logic after "registration"
        } catch (error: any) {
            setRegisterError(error.message || 'Registration failed. Please try again.');
        }
        setIsLoading(false);
    };

    const renderContent = () => {
        if (view === 'loading') {
            return <div className="flex justify-center p-10"><span className="loading loading-lg loading-spinner text-primary"></span></div>;
        }
        if (view === 'login_required') {
            return (
                <>
                    {authMode === 'login' ? (
                        <>
                            <h2 className="card-title text-2xl">Login Required</h2>
                            <p className="py-4">Please log in to view and accept your invitation.</p>
                            <form onSubmit={handleLogin} className="w-full flex flex-col gap-4">
                                <input type="email" placeholder="Email" className="input input-bordered w-full" value={email} onChange={(e) => setEmail(e.target.value)} required />
                                <input type="password" placeholder="Password" className="input input-bordered w-full" value={password} onChange={(e) => setPassword(e.target.value)} required />
                                {loginError && <div className="text-error text-sm">{loginError}</div>}
                                <button type="submit" className="btn btn-primary" disabled={isLoading}>
                                    {isLoading ? <span className="loading loading-spinner"></span> : 'Login & Continue'}
                                </button>
                            </form>
                            <div className="divider text-sm">OR</div>
                            <button className="btn btn-ghost w-full" onClick={() => setAuthMode('register')}>
                                Create an account
                            </button>
                        </>
                    ) : (
                        <>
                            <h2 className="card-title text-2xl">Create an Account</h2>
                            <p className="py-4">Create an account to accept your invitation.</p>
                            <form onSubmit={handleRegister} className="w-full flex flex-col gap-4">
                                <div className="flex gap-4">
                                    <input type="text" placeholder="First Name" className="input input-bordered w-full" value={firstName} onChange={(e) => setFirstName(e.target.value)} required />
                                    <input type="text" placeholder="Last Name" className="input input-bordered w-full" value={lastName} onChange={(e) => setLastName(e.target.value)} required />
                                </div>
                                <input
                                    type="email"
                                    placeholder="Email"
                                    className="input input-bordered w-full"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                    readOnly={!!invitation.data.email}
                                    // The invitation email should be pre-filled and read-only
                                    // readOnly={!!invitation.data.email} 
                                />
                                <input type="password" placeholder="Password" className="input input-bordered w-full" value={password} onChange={(e) => setPassword(e.target.value)} required />
                                <input type="password" placeholder="Confirm Password" className="input input-bordered w-full" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required />
                                {registerError && <div className="text-error text-sm">{registerError}</div>}
                                <button type="submit" className="btn btn-primary" disabled={isLoading}>
                                    {isLoading ? <span className="loading loading-spinner"></span> : 'Register & Continue'}
                                </button>
                            </form>
                            <div className="divider text-sm">OR</div>
                            <button className="btn btn-ghost w-full" onClick={() => setAuthMode('login')}>
                                Already have an account? Login
                            </button>
                        </>
                    )}
                </>
            );
        }
        if (view === 'invalid_user') {
            return <div role="alert" className="alert alert-warning"><span>This invitation is for <strong>{invitation.data.email}</strong>. Please log in with the correct account.</span></div>;
        }
        if (view === 'rejected') {
            return <div role="alert" className="alert"><span>You have rejected the invitation.</span><Link href="/login" className="btn btn-sm ml-2">Go to Login</Link></div>;
        }
        // This covers the 'valid' view, for both correct and incorrect invitation links
        return invitation.isValid ? (<>
            <h2 className="card-title text-3xl">You're Invited!</h2>
            <p className="py-4 text-lg">You have been invited to join <strong>{invitation.data.cname}</strong>.</p>
            <div className="card-actions justify-center gap-4 mt-4"><button className="btn btn-primary" onClick={handleAccept}>Accept Invitation</button><button className="btn btn-ghost" onClick={handleReject}>Reject</button></div>
        </>) : (<div role="alert" className="alert alert-error"><span>Error: This invitation link is invalid or has expired.</span></div>);
    };

    return (
        <div className="card-body">{renderContent()}</div>
    );
};

export default ValidateInvitationClient;