import type { StudentInput } from '../types';

export function isValidEmail(email: string) {
  return /^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(email.trim());
}

export function validateStudent(form: StudentInput): string {
  if (!form.name.trim()) return 'Please enter student name.';
  if (!Number.isInteger(form.age) || form.age < 0) return 'Please enter a valid age.';
  if (!form.birthday) return 'Please enter student birthday.';
  if (!isValidEmail(form.email)) return 'Please enter a valid student email.';
  return '';
}
