import AuthLayout from './AuthLayout';
import PasswordInput from './PasswordInput';
import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Alert, Button, Form } from 'react-bootstrap';
import { register } from '../api/authApi';

export default function SignUp() {
    const navigate = useNavigate();
    const [error, setError] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        const username = String(data.get('username')).trim();
        const email = String(data.get('email')).trim();
        const password = String(data.get('password'));

        if (username.length < 3) {
            setError('Enter a username with at least 3 characters.');
            return;
        }
        if (password !== data.get('confirmation')) {
            setError('Passwords do not match.');
            return;
        }

        setError('');
        setIsSubmitting(true);
        try {
            const { needsConfirmation } = await register(username, email, password);
            navigate('/login', {
                replace: true,
                state: { registration: { email, needsConfirmation } },
            });
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Unable to create your account.');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <AuthLayout
            title="Create your account"
            subtitle="Enter your details to join the campus portal."
        >
            {error && <Alert variant="danger">{error}</Alert>}
            <Form onSubmit={handleSubmit}>
                <fieldset disabled={isSubmitting}>
                    <Form.Group controlId="username" className="mb-3">
                        <Form.Label>Username</Form.Label>
                        <Form.Control name="username" placeholder="Choose a username" autoComplete="username" minLength={3} required />
                    </Form.Group>
                    <Form.Group controlId="email" className="mb-3">
                        <Form.Label>Email</Form.Label>
                        <Form.Control name="email" placeholder="you@example.edu" type="email" autoComplete="email" required />
                    </Form.Group>
                    <Form.Group controlId="password" className="mb-3">
                        <Form.Label>Password</Form.Label>
                        <PasswordInput name="password" placeholder="Create a password" autoComplete="new-password"
                            minLength={6} aria-describedby="password-help" required />
                        <Form.Text id="password-help">Use at least 6 characters.</Form.Text>
                    </Form.Group>
                    <Form.Group controlId="confirmation" className="mb-4">
                        <Form.Label>Confirm password</Form.Label>
                        <PasswordInput name="confirmation" placeholder="Repeat your password" autoComplete="new-password" required />
                    </Form.Group>
                    <Button type="submit" className="w-100">
                        {isSubmitting ? 'Creating account...' : 'Create account'}
                    </Button>
                </fieldset>
            </Form>
            <p className="text-center mt-3 mb-0">
                Already have an account? <Link to="/login">Sign in</Link>
            </p>
        </AuthLayout>
    );
}
