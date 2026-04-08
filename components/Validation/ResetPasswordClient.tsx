'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { resetPassword } from '@/lib/data/user-module';

interface ResetPasswordClientProps {
  userid: string;
}

const ResetPasswordClient: React.FC<ResetPasswordClientProps> = ({ userid }) => {
	const router = useRouter();
	const [password, setPassword] = useState('');
	const [confirmPassword, setConfirmPassword] = useState('');
	const [error, setError] = useState('');
	const [success, setSuccess] = useState(false);
	const [isLoading, setIsLoading] = useState(false);

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		setError('');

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
			await resetPassword(userid, password);
			setSuccess(true);
			// Optionally redirect after a delay
			setTimeout(() => router.push('/login'), 1000);
		} catch (err: any) {
			setError(err.message || 'An unknown error occurred.');
		} finally {
			setIsLoading(false);
		}
	};

	if (success) {
	return (
		<div className="card-body items-center text-center">
		<div role="alert" className="alert alert-success">
			<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 shrink-0 stroke-current" fill="none" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
			<span>Password updated successfully!</span>
		</div>
		<p className="py-4">You will be redirected to the login page shortly.</p>
		</div>
	);
	}

	return (
	<form className="card-body" onSubmit={handleSubmit}>
		<h3 className="font-bold text-lg text-left">Set New Password</h3>
		<div className='text-left'>Please enter a new password.</div>
		{error && <div className="alert alert-error">{error}</div>}
		<div className="form-control">
			<input type="password" placeholder="New Password" className="input input-bordered" value={password} onChange={(e) => setPassword(e.target.value)} required />
		</div>
		<div className="form-control">
			<input type="password" placeholder="Confirm New Password" className="input input-bordered" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required />
		</div>
		<div className="form-control mt-6">
			<button className="btn btn-primary" type="submit" disabled={isLoading}>{isLoading ? <span className="loading loading-spinner"></span> : 'Reset Password'}</button>
		</div>
	</form>
	);
};

export default ResetPasswordClient;