import type { StudentInput } from '../types';

export function isValidEmail(email: string) {
  return /^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(email.trim());
}

export function normalizePhoneNumber(value?: string | null): string {
  return (value ?? '').replace(/[\s().-]/g, '');
}

export function validateStudent(form: StudentInput): string {
  if (!form.name.trim()) return 'Please enter student name.';
  if (!Number.isInteger(form.age) || form.age < 0) return 'Please enter a valid age.';
  if (!form.birthday) return 'Please enter student birthday.';
  if (!isValidEmail(form.email)) return 'Please enter a valid student email.';
  if (form.phoneNumber?.trim() && !/^\+[1-9]\d{6,14}$/.test(normalizePhoneNumber(form.phoneNumber))) {
    return 'Include the country code and 7–15 digits, for example +1 202 555 0123.';
  }
  return '';
}
