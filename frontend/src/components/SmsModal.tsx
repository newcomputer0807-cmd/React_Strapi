import { useState } from 'react';
import { Alert, Button, Form, Modal } from 'react-bootstrap';
import { sendSms } from '../api/smsApi';
import type { SmsModalProps } from '../types';
import { ApiError } from '../api/client';

export default function SmsModal({ students, onClose, onSuccess }: SmsModalProps) {
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const invalid = students.filter(s => !/^\+[1-9]\d{6,14}$/.test(s.phoneNumber ?? ''));
  const count = new Set(students.map(s => s.phoneNumber)).size;
  const blocked = !count || invalid.length > 0 || students.length > 20;

  async function submit() {
    if (blocked || sending || error || !message.trim()) return;
    setSending(true);
    try {
      const { accepted, unconfirmed } = await sendSms(students, message.trim());
      if (unconfirmed) {
        setError(`Accepted: ${accepted}. Unconfirmed: ${unconfirmed}. Check Twilio before resending to avoid duplicates.`);
        return;
      }
      onSuccess(`Twilio accepted ${accepted} SMS ${accepted === 1 ? 'message' : 'messages'} for delivery.`);
      onClose();
    } catch (err) {
      setError(err instanceof ApiError && err.status < 500
        ? err.message
        : 'SMS submission could not be confirmed. Check Twilio before resending.');
    } finally {
      setSending(false);
    }
  }

  return (
    <Modal show centered scrollable onHide={() => !sending && onClose()} aria-labelledby="sms-title">
      <Modal.Header closeButton={!sending}>
        <Modal.Title id="sms-title">Send text message</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <Form.Group controlId="sms-recipients" className="mb-3">
          <Form.Label>Recipients ({students.length})</Form.Label>
          <Form.Control as="textarea" readOnly rows={Math.min(4, students.length)}
            value={students.map(s => `${s.name} · ${s.phoneNumber || 'No number'}`).join('\n')} />
        </Form.Group>
        {students.length > 20 && <Alert variant="warning">Select up to 20 students at a time.</Alert>}
        {invalid.length > 0 && (
          <Alert variant="warning">Add a valid international number or deselect: {invalid.map(s => s.name).join(', ')}.</Alert>
        )}
        <Form.Group controlId="sms-message">
          <Form.Label>Message</Form.Label>
          <Form.Control as="textarea" rows={5} maxLength={1600} value={message}
            placeholder="Write your message…" disabled={sending}
            onChange={event => setMessage(event.target.value)} />
          <Form.Text>{message.length} / 1,600 characters. Longer texts may incur multiple SMS charges.</Form.Text>
        </Form.Group>
        {!blocked && count < students.length && <p className="mt-2">Shared numbers receive one text each.</p>}
        {error && <Alert variant="danger" className="mt-3">{error}</Alert>}
      </Modal.Body>
      <Modal.Footer>
        <Button variant="outline-secondary" disabled={sending} onClick={onClose}>
          {error ? 'Close' : 'Cancel'}
        </Button>
        <Button disabled={blocked || sending || !!error || !message.trim()} onClick={submit}>
          {sending ? 'Sending…' : blocked ? 'Send SMS' : `Send SMS to ${count}`}
        </Button>
      </Modal.Footer>
    </Modal>
  );
}
