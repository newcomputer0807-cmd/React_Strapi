import type { SmsResult, Student } from '../types';
import { apiRequest } from './client';

export function sendSms(students: Student[], message: string) {
  const recipients = students.map(({ documentId, phoneNumber }) => ({ documentId, phoneNumber }));
  return apiRequest<SmsResult>('/api/sms/send', {
    method: 'POST',
    body: JSON.stringify({ recipients, message }),
  });
}
