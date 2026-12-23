
import { apiRequest, setAccessToken } from './client';

import type { AuthResponse, AuthUser, RefreshResponse, RegistrationResponse } from '../types';

export async function register(username: string, email: string, password: string) {
    const { user } = await apiRequest<RegistrationResponse>(
        '/api/auth/local/register',
        {
            method: 'POST',
            body: JSON.stringify({ username, email, password }),
        }
    );

    return { needsConfirmation: !user.confirmed };
}

async function loadSession(jwt: string): Promise<AuthUser> {
    setAccessToken(jwt);
    try {
        return await getCurrentUser();
    } catch (error) {
        setAccessToken(null);
        throw error;
    }
}

// LOGIN
export async function login(
    identifier: string,
    password: string
): Promise<AuthUser> {
    const result = await apiRequest<AuthResponse>(
        '/api/auth/local',
        {
            method: 'POST',
            body: JSON.stringify({
                identifier,
                password,
            }),
        }
    );

    return loadSession(result.jwt);
}

// REFRESH ACCESS TOKEN
export async function refreshSession(): Promise<AuthUser> {
    const result = await apiRequest<RefreshResponse>(
        '/api/auth/refresh',
        {
            method: 'POST',
        }
    );

    return loadSession(result.jwt);
}

// GET CURRENT USER
export async function getCurrentUser(): Promise<AuthUser> {
    return apiRequest<AuthUser>(
        '/api/current-user/me'
    );
}

// LOGOUT
export async function logout(): Promise<void> {
    try {
        await apiRequest('/api/auth/logout', {
            method: 'POST',
        });
    } finally {
        setAccessToken(null);
    }
}
