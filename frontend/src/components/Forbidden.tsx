
import { Link } from 'react-router-dom';
import { Container } from 'react-bootstrap';

export default function Forbidden() {
    return (
        <Container className="text-center my-5">
            <h1>403 - Access Denied</h1>

            <p>
                You do not have permission to access this page.
            </p>

            <Link
                to="/students"
                className="btn btn-primary"
            >
                Return to Students
            </Link>
        </Container>
    );
}
