
import { apiRequest } from './client';
import type { EmailInput } from '../types/student';

interface EmailResponse {
  success: boolean;
  message: string;
  attachmentCount: number;
  attachments: string[];
}

export async function sendEmail(
  email: EmailInput
): Promise<EmailResponse> {
  const formData = new FormData();

  formData.append('to', email.to);
  formData.append('subject', email.subject);
  formData.append('body', email.body);

  email.files.forEach((file) => {
    formData.append('files', file);
  });

  return apiRequest<EmailResponse>('/api/emails/send', {
    method: 'POST',
    body: formData,
  });
}
