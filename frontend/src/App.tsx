
import {
    Routes,
    Route,
    Navigate,
} from 'react-router-dom';

import { useAuth } from './context/AuthContext';

import Login from './components/Login';
import ProtectedRoute from './components/ProtectedRoute';
import Forbidden from './components/Forbidden';

import { StudentDashboard } from './StudentDashboard';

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

            <Route element={<ProtectedRoute />}>
                <Route
                    path="/students"
                    element={<StudentDashboard />}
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
