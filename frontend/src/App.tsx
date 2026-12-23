
import { lazy, Suspense } from 'react';
import {
    Routes,
    Route,
    Navigate,
} from 'react-router-dom';

import { useAuth } from './context/useAuth';

import Login from './components/Login';
import SignUp from './components/SignUp';
import ProtectedRoute from './components/ProtectedRoute';
import Forbidden from './components/Forbidden';

const StudentDashboard = lazy(() => import('./StudentDashboard'));

function App() {
    const { isAuthenticated, isLoading } = useAuth();

    if (isLoading) {
        return <div className="text-center my-5">Checking session...</div>;
    }

    return (
        <Routes>
            <Route
                path="/"
                element={
                    <Navigate
                        to={isAuthenticated ? '/students' : '/login'}
                        replace
                    />
                }
            />

            <Route
                path="/login"
                element={
                    isAuthenticated
                        ? <Navigate to="/students" replace />
                        : <Login />
                }
            />

            <Route
                path="/signup"
                element={isAuthenticated ? <Navigate to="/students" replace /> : <SignUp />}
            />

            <Route element={<ProtectedRoute />}>
                <Route
                    path="/students"
                    element={
                        <Suspense fallback={<div role="status">Loading students...</div>}>
                            <StudentDashboard />
                        </Suspense>
                    }
                />
            </Route>

            <Route path="/forbidden" element={<Forbidden />} />

            <Route
                path="*"
                element={<Navigate to="/" replace />}
            />
        </Routes>
    );
}

export default App;
