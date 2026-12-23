
import {
    useState,
    useEffect,
    useCallback,
    useRef,
} from 'react';

import {
    login as loginApi,
    logout as logoutApi,
    refreshSession,
} from '../api/authApi';

import type { AuthProviderProps, AuthUser } from '../types';
import { AuthContext } from './useAuth';

const SESSION_HINT_KEY = 'student-management-session';

export function AuthProvider({ children }: AuthProviderProps) {
    const [user, setUser] = useState<AuthUser | null>(null);
    const [isLoading, setIsLoading] = useState(() => sessionStorage.getItem(SESSION_HINT_KEY) === 'active');

    const refreshPromise = useRef<Promise<AuthUser> | null>(null);

    const restoreSession = useCallback(async () => {

        if (!refreshPromise.current) {
            refreshPromise.current = refreshSession();
        }

        try {
            const currentUser = await refreshPromise.current;
            setUser(currentUser);
        } catch {
            setUser(null);
            sessionStorage.removeItem(SESSION_HINT_KEY);
        } finally {
            refreshPromise.current = null;
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        if (isLoading) void restoreSession();
    }, [isLoading, restoreSession]);

    const login = async (
        identifier: string,
        password: string
    ) => {
        const currentUser = await loginApi(identifier, password);

        sessionStorage.setItem(SESSION_HINT_KEY, 'active');
        setUser(currentUser);
    };

    const logout = async () => {
        try {
            await logoutApi();
        } finally {
            sessionStorage.removeItem(SESSION_HINT_KEY);
            setUser(null);
        }
    };

    const hasRole = (...roles: string[]) => {
        const currentRole = user?.role?.name;
        return currentRole ? roles.includes(currentRole) : false;
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                isAuthenticated: Boolean(user),
                isLoading,
                login,
                logout,
                hasRole,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}
