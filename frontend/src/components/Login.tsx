
import { useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';

import {
    Alert,
    Button,
    Card,
    Container,
    Form,
    Spinner,
} from 'react-bootstrap';

import { useAuth } from '../context/AuthContext';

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
        <Container className="loginContainer">
            <Card className="loginCard shadow-sm">
                <Card.Body className="p-4 p-md-5">
                    <h2 className="text-center mb-2">
                        Student Management
                    </h2>

                    <p className="text-center text-muted mb-4">
                        Sign in to your account
                    </p>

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
                        <Form.Group className="mb-3">
                            <Form.Label>Email or Username</Form.Label>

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

                        <Form.Group className="mb-4">
                            <Form.Label>Password</Form.Label>

                            <Form.Control
                                type="password"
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
                                'Sign In'
                            )}
                        </Button>
                    </Form>
                    <p className="text-center mt-3 mb-0">
                        New here? <Link to="/signup">Sign up</Link>
                    </p>
                </Card.Body>
            </Card>
        </Container>
    );
}
