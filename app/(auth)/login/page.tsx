'use client'; // Required for using hooks like useState

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Suspense } from "react";
import { useRouter, useSearchParams } from 'next/navigation';
import api, { setAuthToken }  from '@/lib/api';
import { saveUserData, saveUserToken, sendForgotPasswordEmail} from '@/lib/data/user-module';
import { loginAction } from '@/lib/actions/auth-actions';
import { toast } from 'react-hot-toast';

// 1. Rename your component from LoginPage to LoginContent
const LoginContent = () => {
    const searchParams = useSearchParams();

    let additonalResponse = ''
    if(searchParams.has('response_type')){
        const paramsToSend = {
            "client_id": searchParams.get('client_id') || "",
            "response_type": searchParams.get('response_type') || "",
            "redirect_uri": searchParams.get('redirect_uri') || "",
        }
        additonalResponse = new URLSearchParams(paramsToSend).toString();
    }
    
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [view, setView] = useState<'login' | 'forgotPassword' | 'resetSent'>('login');
    const [loading, setLoading] = useState(false);
    const [isVerifying, setIsVerifying] = useState(true); 
    const router = useRouter();

    useEffect(() => {
        const token = localStorage.getItem('authToken');
        if (token) {
            if(additonalResponse == ''){
                router.push('/home');
            } else {
                router.push('/home?'+additonalResponse);
            }
        } else {
            setIsVerifying(false);
        }
    }, [router, additonalResponse]); // Added additonalResponse to dependency array for best practices

    const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const response = await api.post('/login/v2', { 
                email,
                password,
            });

            if(Object.keys(response.data.data).length === 0){
                setError('Invalid email or password. Please try again.');
                return;
            }

            if (response.data && response.data.data.token) {
                const { token, user } = response.data.data;
                toast.success('Successfully logged in!');
                setAuthToken(token);
                saveUserData(user)
                saveUserToken(token)
                loginAction(token);
                
                if(additonalResponse == ''){
                    router.push('/home');
                } else {
                    router.push('/home?'+additonalResponse);
                }
            }
        } catch (err: any) {
            setError(err.response?.data?.message || 'An unexpected error occurred.');
        } finally {
            setLoading(false);
        }
    };

    const handleForgotPassword = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const sendingStatus = await sendForgotPasswordEmail(email);
            if(sendingStatus.data.error == 'invalid email address'){
                setError('Invalid email address. Please check and try again.');
            } else {
                setView('resetSent');
            }
        } catch (err: any) {
            setError(err.response?.data?.message || 'Failed to send reset link. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    if (isVerifying) {
        return (
            <div className="flex w-screen justify-center items-center min-h-screen bg-gradient-to-br from-gray-700 via-gray-900 to-blue-950">
                <span className="loading loading-ring loading-xl text-accent"></span>
            </div>
        );
    }

    return (
    <div className="hero min-h-screen bg-gradient-to-br from-gray-700 via-gray-900 to-blue-950">
        <div className="hero-content flex-col text-center">
            <div className="text-center text-neutral-content">
                <h1 className="text-5xl font-bold">Welcome!</h1>
                <p className="py-6 max-w-md">
                Enter your credentials to access your dashboard and manage your projects.
                </p>
            </div>
            <div className="card w-full max-w-sm shrink-0 bg-base-100 shadow-2xl">
                {view === 'login' && (
                    <form className="card-body" onSubmit={handleLogin}>
                        {error && <div className="alert alert-error">{error}</div>}
                        <div className="form-control">
                            <input type="email" placeholder="email" className="input input-bordered" value={email} onChange={(e) => setEmail(e.target.value)} required />
                        </div>
                        <div className="form-control mb-1">
                            <input type="password" placeholder="password" className="input input-bordered" value={password} onChange={(e) => setPassword(e.target.value)} required />
                        </div>
                        <div className='form-control'>
                            <label className="label">
                                <a href="#" onClick={(e) => { e.preventDefault(); setError(''); setView('forgotPassword'); }} className="link-hover label-text-alt link">
                                    Forgot password?
                                </a>
                            </label>
                        </div>
                        <div className="form-control mt-6">
                            <button className="btn btn-primary" type="submit" disabled={loading}>
                                {loading ? <span className="loading loading-spinner"></span> : 'Login'}
                            </button>
                        </div>
                        <div className="text-center">
                            <p>
                                Don’t have an account?{' '}
                                <Link href="/signup" className="link-primary link">
                                    Sign Up
                                </Link>
                            </p>
                        </div>
                    </form>
                )}

                {view === 'forgotPassword' && (
                    <form className="card-body" onSubmit={handleForgotPassword}>
                        <h3 className="font-bold text-lg text-left">Reset Password</h3>
                        <p className="text-sm text-left py-2">Enter your email and we'll send you a link to reset your password.</p>
                        {error && <div className="alert alert-error">{error}</div>}
                        <div className="form-control">
                            <input type="email" placeholder="email" className="input input-bordered" value={email} onChange={(e) => setEmail(e.target.value)} required />
                        </div>
                        <div className="form-control mt-6">
                            <button className="btn btn-primary" type="submit" disabled={loading}>
                                {loading ? <span className="loading loading-spinner"></span> : 'Send Reset Link'}
                            </button>
                        </div>
                        <div className="text-center">
                            <a href="#" onClick={(e) => { e.preventDefault(); setError(''); setView('login'); }} className="link-primary link text-sm">
                                Back to Login
                            </a>
                        </div>
                    </form>
                )}

                {view === 'resetSent' && (
                    <div className="card-body items-center text-center">
                        <h3 className="font-bold text-lg">Check Your Email</h3>
                        <p className="py-4">If an account with that email exists, we've sent a link to reset your password.</p>
                        <button className="btn btn-primary" onClick={() => setView('login')}>
                            Back to Login
                        </button>
                    </div>
                )}
            </div>
        </div>
    </div>
    );
};

// 2. Create the new default export that wraps LoginContent in Suspense
export default function LoginPage() {
    return (
        <Suspense fallback={
            <div className="flex w-screen justify-center items-center min-h-screen bg-gradient-to-br from-gray-700 via-gray-900 to-blue-950">
                <span className="loading loading-ring loading-xl text-accent"></span>
            </div>
        }>
            <LoginContent />
        </Suspense>
    );
}