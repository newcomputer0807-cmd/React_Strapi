import { useState, type ComponentProps } from 'react';
import Form from 'react-bootstrap/Form';

export default function PasswordInput(props: ComponentProps<typeof Form.Control>) {
    const [visible, setVisible] = useState(false);
    const field = props.name === 'confirmation' ? 'password confirmation' : 'password';

    return (
        <div className="password-field">
            <Form.Control {...props} type={visible ? 'text' : 'password'} />
            <button
                type="button"
                disabled={props.disabled}
                aria-label={`${visible ? 'Hide' : 'Show'} ${field}`}
                onClick={() => setVisible(value => !value)}
            >
                <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
                    <path d="M2 12Q12-3 22 12Q12 27 2 12Z" />
                    <circle cx="12" cy="12" r="3" />
                    {visible && <path d="M3 3L21 21" />}
                </svg>
            </button>
        </div>
    );
}
