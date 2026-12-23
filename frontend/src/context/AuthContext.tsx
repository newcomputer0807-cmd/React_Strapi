
import {
    createContext,
    useContext,
    useState,
    useEffect,
    useCallback,
    useRef,
    type ReactNode,
} from 'react';

import {
    login as loginApi,
    logout as logoutApi,
    refreshSession,
    type AuthUser,
} from '../api/authApi';

const SESSION_HINT_KEY = 'student-management-session';

interface AuthContextType {
    user: AuthUser | null;
    isAuthenticated: boolean;
    isLoading: boolean;
    login: (identifier: string, password: string) => Promise<void>;
    logout: () => Promise<void>;
    hasRole: (...roles: string[]) => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(
    undefined
);

interface Props {
    children: ReactNode;
}

export function AuthProvider({ children }: Props) {
    const [user, setUser] = useState<AuthUser | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    const refreshPromise = useRef<Promise<AuthUser> | null>(null);

    const restoreSession = useCallback(async () => {

        // No previous login: don't call Strapi refresh.
        if (sessionStorage.getItem(SESSION_HINT_KEY) !== 'active') {
            setIsLoading(false);
            return;
        }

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
        void restoreSession();
    }, [restoreSession]);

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

export function useAuth() {
    const context = useContext(AuthContext);

    if (!context) {
        throw new Error(
            'useAuth must be used inside AuthProvider'
        );
    }

    return context;
}
