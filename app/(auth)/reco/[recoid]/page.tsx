import React from 'react';
import Link from 'next/link';
import { validateResetToken } from '@/lib/data/user-module';
import ResetPasswordClient from '@/components/Validation/ResetPasswordClient';
import { isWithinLastTwoHours } from '@/lib/utility/time';

type Props = {
  params: Promise<{ recoid: string }>;
};

const ResetPasswordPage = async ({ params }: Props) => {
    const { recoid } = await params;
    const [timestampStr, userid] = recoid.split('fwp');

    const timestamp = Number(timestampStr);
    let isTokenValid = false;

    // 1. Check if the timestamp is valid and within the 2-hour window.
    if (!isNaN(timestamp) && isWithinLastTwoHours(timestamp)) {
        isTokenValid = true;
    }

    return (
        <div className="hero min-h-screen bg-gradient-to-br from-gray-700 via-gray-900 to-blue-950">
		    <div className="hero-content flex-col text-center">
                <div className="text-center text-neutral-content">
                    <h1 className="text-5xl font-bold">Reset Password!</h1>
                    <p className="py-6 max-w-md">You have requested for a change of password.</p>
                </div>
                <div className="card w-full max-w-sm shrink-0 bg-base-100 shadow-2xl">
                    {isTokenValid ? (
                        <ResetPasswordClient userid={userid} />
                    ) : (
                        <div className="card-body items-center text-center">
                            <div role="alert" className="alert alert-error">
                                <span>Error: Invalid or expired token.</span>
                            </div>
                            <p className="py-4">Please request a new password reset link.</p>
                            <Link href="/login" className="btn btn-primary">Back to Login</Link>
                        </div>
            )}
                </div>
            </div>
        </div>
    );
};

export default ResetPasswordPage;