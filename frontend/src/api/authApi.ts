
import { apiRequest, setAccessToken } from './client';

export interface AuthRole {
    id: number;
    name: string;
    type: string;
}

export interface AuthUser {
    id: number;
    documentId: string;
    username: string;
    email: string;
    confirmed: boolean;
    blocked: boolean;
    role: AuthRole | null;
}

interface AuthResponse {
    jwt: string;
    user: AuthUser;
}

interface RefreshResponse {
    jwt: string;
}

export async function register(username: string, email: string, password: string) {
    const { user } = await apiRequest<{ user: Pick<AuthUser, 'confirmed'> }>(
        '/api/auth/local/register',
        {
            method: 'POST',
            body: JSON.stringify({ username, email, password }),
        }
    );

    return { needsConfirmation: !user.confirmed };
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

    setAccessToken(result.jwt);

    try {
        return await getCurrentUser();
    } catch (error) {
        setAccessToken(null);
        throw error;
    }
}

// REFRESH ACCESS TOKEN
export async function refreshSession(): Promise<AuthUser> {
    const result = await apiRequest<RefreshResponse>(
        '/api/auth/refresh',
        {
            method: 'POST',
        }
    );

    setAccessToken(result.jwt);

    try {
        return await getCurrentUser();
    } catch (error) {
        setAccessToken(null);
        throw error;
    }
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
