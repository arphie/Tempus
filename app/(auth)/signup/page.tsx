'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

import { registerUser, saveUserToken} from '@/lib/data/user-module';

const Signup = () => {
  const router = useRouter();
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(''); // Clear previous errors

    // Basic Validation
    if (!firstName || !lastName || !email || !password || !confirmPassword) {
      setError('All fields are required.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    setIsLoading(true);
    try {
      const response = await registerUser({
        firstName,
        lastName,
        email,
        password,
      });

      // Redirect to a protected page, like the dashboard/home
      router.push('/login');
    } catch (err: any) {
      setError(err.message || 'An unknown error occurred.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="hero min-h-screen bg-gradient-to-br from-gray-700 via-gray-900 to-blue-950">
      <div className="hero-content flex-col text-center">
        <div className="text-center text-neutral-content">
          <h1 className="text-5xl font-bold">Create an Account</h1>
          <p className="py-6 max-w-md">
            Join us today! Fill out the form below to get started.
          </p>
        </div>
        <div className="card w-full max-w-sm shrink-0 bg-base-100 shadow-2xl">
          <form className="card-body" onSubmit={handleSubmit}>
            {error && (
              <div role="alert" className="alert alert-error">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 shrink-0 stroke-current" fill="none" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                <span>{error}</span>
              </div>
            )}
            <div className="flex gap-4">
              <div className="form-control w-1/2">
                <input type="text" placeholder="First Name" className="input input-bordered" value={firstName} onChange={(e) => setFirstName(e.target.value)} required />
              </div>
              <div className="form-control w-1/2">
                <input type="text" placeholder="Last Name" className="input input-bordered" value={lastName} onChange={(e) => setLastName(e.target.value)} required />
              </div>
            </div>
            <div className="form-control">
              <input type="email" placeholder="Email" className="input input-bordered" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </div>
            <div className="form-control">
              <input type="password" placeholder="Password" className="input input-bordered" value={password} onChange={(e) => setPassword(e.target.value)} required />
            </div>
            <div className="form-control">
              <input type="password" placeholder="Confirm Password" className="input input-bordered" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required />
            </div>
            <div className="form-control mt-6">
              <button className="btn btn-primary" type="submit" disabled={isLoading}>
                {isLoading ? (
                  <span className="loading loading-spinner"></span>
                ) : 'Sign Up'}
              </button>
            </div>
            <div className="divider"></div>
            <div className="text-center">
              <p>
                Already have an account?{' '}
                <Link href="/login" className="link-primary link">
                  Login
                </Link>
              </p>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Signup;