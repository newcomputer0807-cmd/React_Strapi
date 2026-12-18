
import type { EmailInput } from '../types/student';

const EMAIL_API_URL = 'http://localhost:1337/api/emails/send';

export async function sendEmail(email: EmailInput) {
  const formData = new FormData();

  formData.append('to', email.to);
  formData.append('subject', email.subject);
  formData.append('body', email.body);

  email.files.forEach(file => {
    formData.append('files', file);
  });

  const response = await fetch(EMAIL_API_URL, {
    method: 'POST',
    body: formData,
  });

  const result = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(
      result.error?.message ||
      result.message ||
      `Failed to send email to ${email.to}`
    );
  }

  return result;
}
