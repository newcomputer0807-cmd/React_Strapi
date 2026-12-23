import type { StudentInput } from '../types';

function csvCell(value: string | number): string {
  const text = String(value);
  // Keep spreadsheet applications from interpreting user input as formulas.
  const safe = /^[\s\p{Cc}\p{Cf}]*[=+@＝＋＠－-]/u.test(text) ? "'" + text : text;
  return '"' + safe.replaceAll('"', '""') + '"';
}

export function studentCsv(students: readonly StudentInput[]): string {
  const rows = students.map(({ name, age, birthday, email }) =>
    [name, age, birthday.slice(0, 10), email].map(csvCell).join(',')
  );
  return ['Name,Age,Birthday,Email', ...rows].join('\r\n') + '\r\n';
}

export function downloadStudentCsv(students: readonly StudentInput[]) {
  if (!students.length) return;

  const file = new Blob(['\uFEFF', studentCsv(students)], { type: 'text/csv;charset=utf-8' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(file);
  link.download = `students-${new Date().toISOString().slice(0, 10)}.csv`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}
