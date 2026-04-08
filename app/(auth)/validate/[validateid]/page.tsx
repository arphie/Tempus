import React from 'react';
import ValidateInvitationClient from '@/components/Validation/ValidateInvitationClient';
import { validateInvitationToken } from '@/lib/data/company';

type Props = {
  params: Promise<{ validateid: string }>;
};


const ValidateInvitationPage = async ({ params }: Props) => {
    const { validateid } = await params;
    const invitationDetails = await validateInvitationToken(validateid);
    console.log(invitationDetails)

    return (
        <div className="hero min-h-screen bg-gradient-to-br from-gray-700 via-gray-900 to-blue-950">
            <div className="hero-content text-center">
                <div className="card w-full max-w-lg shrink-0 bg-base-100 shadow-2xl">
                    <ValidateInvitationClient invitation={invitationDetails} validateid={validateid} />
                </div>
            </div>
        </div>
    );
};

export default ValidateInvitationPage;