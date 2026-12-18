
import { apiRequest } from './client';
import type { Student, StudentInput } from '../types/student';

const STUDENTS_ENDPOINT = '/api/students-b';

interface StudentListResponse {
  data: Student[];
}

interface StudentResponse {
  data: Student;
}

export async function getStudents(): Promise<StudentListResponse> {
  return apiRequest<StudentListResponse>(STUDENTS_ENDPOINT);
}

export async function getStudent(id: string): Promise<StudentResponse> {
  return apiRequest<StudentResponse>(
    `${STUDENTS_ENDPOINT}/${encodeURIComponent(id)}`
  );
}

export async function addStudent(student: StudentInput) {
  return apiRequest<StudentResponse>(STUDENTS_ENDPOINT, {
    method: 'POST',
    body: JSON.stringify({ data: student }),
  });
}

export async function updateStudent(
  id: string,
  student: StudentInput
) {
  return apiRequest<StudentResponse>(
    `${STUDENTS_ENDPOINT}/${encodeURIComponent(id)}`,
    {
      method: 'PUT',
      body: JSON.stringify({ data: student }),
    }
  );
}

export async function deleteStudent(id: string): Promise<boolean> {
  await apiRequest(
    `${STUDENTS_ENDPOINT}/${encodeURIComponent(id)}`,
    {
      method: 'DELETE',
    }
  );

  return true;
}
