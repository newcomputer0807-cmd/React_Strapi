
import type { Student, StudentInput } from '../types/student';

const API_URL = 'http://localhost:1337/api/students-b';

// GET: Retrieve all students
export async function getStudents(): Promise<{ data: Student[] }> {
  const response = await fetch(API_URL);

  if (!response.ok) {
    throw new Error('Failed to retrieve students');
  }

  return response.json();
}

// GET: Retrieve one student
export async function getStudent(id: string) {
  const response = await fetch(`${API_URL}/${id}`);

  if (!response.ok) {
    throw new Error('Failed to retrieve student');
  }

  return response.json();
}

// POST: Add student
export async function addStudent(student: StudentInput) {
  const response = await fetch(API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ data: student }),
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(
      result.error?.message || 'Failed to add student'
    );
  }

  return result;
}

// PUT: Update student
export async function updateStudent(
  id: string,
  student: StudentInput
) {
  const response = await fetch(`${API_URL}/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ data: student }),
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(
      result.error?.message || 'Failed to update student'
    );
  }

  return result;
}

// DELETE: Delete student
export async function deleteStudent(id: string) {
  const response = await fetch(`${API_URL}/${id}`, {
    method: 'DELETE',
  });

  const result = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(
      result.error?.message || 'Failed to delete student'
    );
  }

  return true;
}
