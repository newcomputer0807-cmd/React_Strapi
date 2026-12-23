import AuthLayout from './AuthLayout';
import PasswordInput from './PasswordInput';
import { useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';

import {
    Alert,
    Button,
    Form,
    Spinner,
} from 'react-bootstrap';

import { useAuth } from '../context/useAuth';

export default function Login() {
    const { login } = useAuth();
    const navigate = useNavigate();

    const registration = useLocation().state?.registration;
    const [identifier, setIdentifier] = useState<string>(registration?.email ?? '');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        setError('');
        setIsSubmitting(true);

        try {
            await login(identifier.trim(), password);
            navigate('/students', { replace: true });
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : 'Unable to sign in. Please try again.'
            );
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <AuthLayout
            title="Welcome back"
            subtitle="Sign in to access your student directory."
        >

            {registration && !error && (
                <Alert variant="success">
                    {registration.needsConfirmation
                        ? 'Account created. Check your email to confirm your account before signing in.'
                        : 'Account created. Sign in to continue.'}
                </Alert>
            )}

            {error && (
                <Alert
                    variant="danger"
                    dismissible
                    onClose={() => setError('')}
                >
                    {error}
                </Alert>
            )}

            <Form onSubmit={handleSubmit}>
                <Form.Group controlId="identifier" className="mb-3">
                    <Form.Label>Email or username</Form.Label>

                    <Form.Control
                        type="text"
                        value={identifier}
                        onChange={e => setIdentifier(e.target.value)}
                        placeholder="Enter email or username"
                        autoComplete="username"
                        required
                        disabled={isSubmitting}
                    />
                </Form.Group>

                <Form.Group controlId="password" className="mb-4">
                    <Form.Label>Password</Form.Label>

                    <PasswordInput
                        value={password}
                        onChange={e => setPassword(e.target.value)}
                        placeholder="Enter password"
                        autoComplete="current-password"
                        required
                        disabled={isSubmitting}
                    />
                </Form.Group>

                <Button
                    type="submit"
                    variant="primary"
                    className="w-100"
                    disabled={isSubmitting}
                >
                    {isSubmitting ? (
                        <>
                            <Spinner
                                size="sm"
                                animation="border"
                                className="me-2"
                            />
                            Signing in...
                        </>
                    ) : (
                        'Sign in'
                    )}
                </Button>
            </Form>
            <p className="text-center mt-3 mb-0">
                Don’t have an account? <Link to="/signup">Sign up</Link>
            </p>
        </AuthLayout>
    );
}
