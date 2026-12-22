import Alert from 'react-bootstrap/Alert';
import type { StatusAlertsProps } from '../types/student'

export default function StatusAlerts(p: StatusAlertsProps) {
    return <>
        {p.error &&
            <Alert variant="danger"
                dismissible
                onClose={p.onClearError}>
                {p.error}
            </Alert>
        }
        {p.message && p.showMessage &&
            <Alert variant="success"
                dismissible
                onClose={p.onClearMessage}>
                {p.message}
            </Alert>
        }
    </>;
}
