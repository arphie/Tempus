'use server';

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import api from '@/lib/api';

export async function loginAction(token: string) {
    const cookieStore = await cookies();

    // Set the token in a secure, httpOnly cookie
    cookieStore.set('authToken', token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        path: '/',
        maxAge: 60 * 60 * 24 * 7, // 7 days
    });
}

export async function logoutAction() {
    // Expire the httpOnly cookie
    const cookieStore = await cookies();
    cookieStore.set('authToken', '', {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        path: '/',
        maxAge: -1, // Expire the cookie immediately
    });

    redirect('/login');
}