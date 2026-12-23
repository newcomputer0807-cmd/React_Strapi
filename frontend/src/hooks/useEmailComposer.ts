import { useState } from 'react';
import { sendEmail } from '../api/emailApi';
import type { EmailComposerOptions } from '../types';
import { isValidEmail } from '../utils/validation';

const MAX_FILES = 5;
const MAX_FILE_BYTES = 10 * 1024 * 1024;

export function useEmailComposer({ students, setError, setMessage }: EmailComposerOptions) {
  const [showEmail, setShowEmail] = useState(false);
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [files, setFiles] = useState<File[]>([]);
  const [isSending, setIsSending] = useState(false);

  const openEmail = () => {
    if (!students.length)
      return setError('Please select at least one student.');
    setError('');
    setMessage('');
    setShowEmail(true);
  };

  const handleSend = async () => {
    if (!subject.trim())
      return setMessage('Please enter email subject.');

    if (!body.trim())
      return setMessage('Please enter email message.');

    const invalid = students.filter(student => !isValidEmail(student.email));

    if (invalid.length)
      return setMessage(`Invalid email address: ${invalid.map(s => s.name).join(', ')}`);
    if (files.length > MAX_FILES || files.some(file => file.size > MAX_FILE_BYTES))
      return setMessage('Attach up to 5 files, each no larger than 10 MB.');

    if (!window.confirm(`Send email to ${students.length} student(s)?`))
      return;

    setIsSending(true);
    setMessage('');
    let sent = 0;
    let failed = 0;

    try {
      for (const student of students) {
        try {
          await sendEmail({
            to: student.email,
            subject: subject.trim(),
            body: body.trim(),
            files
          });
          sent++;
        } catch {
          failed++;
        }
      }

      if (!failed) {
        setShowEmail(false);
        setSubject('');
        setBody('');
        setFiles([]);
        setMessage(`Successfully sent ${sent} email(s)!`);
      } else setMessage(`Sent: ${sent}. Failed: ${failed}.`);
    } finally {
      setIsSending(false);
    }
  };

  return {
    openEmail,
    modalProps: {
      show: showEmail,
      students,
      subject,
      body,
      files,
      isSending,
      onSubjectChange: setSubject,
      onBodyChange: setBody,
      onFilesChange: setFiles,
      onSend: handleSend,
      onClose: () => setShowEmail(false),
    },
  };
}
