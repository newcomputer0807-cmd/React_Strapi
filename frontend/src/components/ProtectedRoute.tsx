
import { useState } from 'react';
import {
    Navigate,
    Outlet,
    useLocation,
    useNavigate,
} from 'react-router-dom';

import {
    Alert,
    Button,
    Container,
    Navbar,
    Spinner,
} from 'react-bootstrap';

import { useAuth } from '../context/useAuth';

import type { ProtectedRouteProps } from '../types';

export default function ProtectedRoute({
    allowedRoles,
}: ProtectedRouteProps) {
    const {
        user,
        isAuthenticated,
        isLoading,
        logout,
    } = useAuth();

    const location = useLocation();
    const navigate = useNavigate();

    const [isLoggingOut, setIsLoggingOut] = useState(false);
    const [logoutError, setLogoutError] = useState('');

    const handleLogout = async () => {
        setIsLoggingOut(true);
        setLogoutError('');

        try {
            await logout();
        } catch {
            setLogoutError('The server logout failed. Your local session has ended.');
        } finally {
            navigate('/login', { replace: true });
            setIsLoggingOut(false);
        }
    };

    if (isLoading) {
        return (
            <div className="text-center my-5">
                <Spinner animation="border" />
                <p>Checking authentication...</p>
            </div>
        );
    }

    if (!isAuthenticated) {
        return (
            <Navigate
                to="/login"
                replace
                state={{ from: location }}
            />
        );
    }

    if (
        allowedRoles &&
        (!user?.role ||
            !allowedRoles.includes(user.role.name))
    ) {
        return <Navigate to="/forbidden" replace />;
    }

    return (
        <>
            <Navbar className="portal-nav">
                <Container>
                    <Navbar.Brand className="brand">
                        <img src="/favicon.svg" alt="" />Student Management
                    </Navbar.Brand>

                    <div className="d-flex align-items-center gap-3">
                        <div className="text-end">
                            <div>{user?.username}</div>
                            <small className="role-label">
                                {user?.role?.name ?? 'Role unavailable'}
                            </small>
                        </div>

                        <Button
                            variant="outline-primary"
                            size="sm"
                            disabled={isLoggingOut}
                            onClick={handleLogout}
                        >
                            {isLoggingOut ? 'Signing out...' : 'Sign out'}
                        </Button>
                    </div>
                </Container>
            </Navbar>

            {logoutError && (
                <Alert variant="warning" className="m-3">
                    {logoutError}
                </Alert>
            )}

            <Outlet />
        </>
    );
}
