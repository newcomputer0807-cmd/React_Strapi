
import { useRef, useEffect } from 'react';

import Modal from 'react-bootstrap/Modal';
import Form from 'react-bootstrap/Form';
import Button from 'react-bootstrap/Button';
import Spinner from 'react-bootstrap/Spinner';
import Alert from 'react-bootstrap/Alert';

import type { Student } from '../types/student';

interface Props {
  show: boolean;
  students: Student[];
  subject: string;
  body: string;
  files: File[];
  message: string;
  isSending: boolean;

  onSubjectChange: (value: string) => void;
  onBodyChange: (value: string) => void;
  onFilesChange: (files: File[]) => void;
  onSend: () => void;
  onClose: () => void;
}

export default function EmailModal({
  show,
  students,
  subject,
  body,
  files,
  message,
  isSending,
  onSubjectChange,
  onBodyChange,
  onFilesChange,
  onSend,
  onClose,
}: Props) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  useEffect(() => {
    if (files.length === 0 && fileInputRef.current) {
        fileInputRef.current.value = '';
    }
  }, [files]);

  const handleClose = () => {
    if (isSending) return;

    onFilesChange([]);

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }

    onClose();
  };

  return (
    <Modal
      show={show}
      onHide={handleClose}
      centered
      size="lg"
      backdrop={isSending ? 'static' : true}
      keyboard={!isSending}
    >
      <Modal.Header closeButton={!isSending}>
        <Modal.Title>Compose Email</Modal.Title>
      </Modal.Header>

      <Modal.Body>

        <Form.Group className="mb-3">
          <Form.Label>Recipients</Form.Label>

          <Form.Control
            as="textarea"
            rows={2}
            readOnly
            value={students.map(s => s.email).join(', ')}
          />
        </Form.Group>

        <Form.Group className="mb-3">
          <Form.Label>Subject</Form.Label>

          <Form.Control
            type="text"
            placeholder="Enter email subject"
            value={subject}
            onChange={e => onSubjectChange(e.target.value)}
            disabled={isSending}
          />
        </Form.Group>

        <Form.Group className="mb-3">
          <Form.Label>Message</Form.Label>

          <Form.Control
            as="textarea"
            rows={6}
            placeholder="Write your email message..."
            value={body}
            onChange={e => onBodyChange(e.target.value)}
            disabled={isSending}
          />
        </Form.Group>

        <Form.Group className="mb-3">
          <Form.Label>Attachments</Form.Label>

          <Form.Control
            ref={fileInputRef}
            type="file"
            multiple
            onChange={e =>
              onFilesChange(
                Array.from(
                  (e.currentTarget as HTMLInputElement).files || []
                )
              )
            }
            disabled={isSending}
          />
        </Form.Group>

        {files.length > 0 && (
          <div>
            <strong>Selected files:</strong>

            <ul>
              {files.map((file, index) => (
                <li key={`${file.name}-${index}`}>
                  {file.name} (
                  {(file.size / 1024).toFixed(1)} KB)
                </li>
              ))}
            </ul>
          </div>
        )}

        {message && (
          <Alert variant="warning" className="mb-0">
            {message}
          </Alert>
        )}

      </Modal.Body>

      <Modal.Footer>
        <Button
          variant="secondary"
          onClick={handleClose}
          disabled={isSending}
        >
          Cancel
        </Button>

        <Button
          variant="primary"
          onClick={onSend}
          disabled={isSending}
        >
          {isSending ? (
            <>
              <Spinner
                size="sm"
                animation="border"
                className="me-2"
              />
              Sending...
            </>
          ) : (
            `Send Email (${students.length})`
          )}
        </Button>
      </Modal.Footer>
    </Modal>
  );
}
