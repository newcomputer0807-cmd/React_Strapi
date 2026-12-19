
import { apiRequest } from './client';
import type { Student, StudentInput } from '../types/student';

const STUDENTS_ENDPOINT = '/api/students-b';

// Sorting options
export type StudentSortField =
  | 'name'
  | 'age'
  | 'birthday'
  | 'email';

export type SortOrder = 'asc' | 'desc';

// Search and pagination parameters
export interface StudentQuery {
  search?: string;
  sortBy?: StudentSortField;
  sortOrder?: SortOrder;
  page?: number;
  pageSize?: number;
}

// Strapi pagination information
export interface PaginationMeta {
  page: number;
  pageSize: number;
  pageCount: number;
  total: number;
}

// Student list response
export interface StudentListResponse {
  data: Student[];
  meta: {
    pagination: PaginationMeta;
  };
}

interface StudentResponse {
  data: Student;
}

// GET: Retrieve students with search, sorting and pagination
export async function getStudents(
  options: StudentQuery = {}
): Promise<StudentListResponse> {

  const query = new URLSearchParams();

  // SEARCH
  if (options.search?.trim()) {
    const keyword = options.search.trim();

    query.set(
      'filters[$or][0][name][$containsi]',
      keyword
    );

    query.set(
      'filters[$or][1][email][$containsi]',
      keyword
    );
  }

  // SORTING
  if (options.sortBy) {
    const order = options.sortOrder ?? 'asc';

    query.set(
      'sort',
      `${options.sortBy}:${order}`
    );
  }

  // PAGINATION
  if (options.page !== undefined) {
    query.set('pagination[page]', String(options.page));
  }

  if (options.pageSize !== undefined) {
    query.set(
      'pagination[pageSize]',
      String(options.pageSize)
    );
  }

  const queryString = query.toString();

  const endpoint = queryString
    ? `${STUDENTS_ENDPOINT}?${queryString}`
    : STUDENTS_ENDPOINT;

  return apiRequest<StudentListResponse>(endpoint);
}

// GET: Retrieve one student
export async function getStudent(
  id: string
): Promise<StudentResponse> {

  return apiRequest<StudentResponse>(
    `${STUDENTS_ENDPOINT}/${encodeURIComponent(id)}`
  );
}

// POST: Add student
export async function addStudent(student: StudentInput) {

  return apiRequest<StudentResponse>(
    STUDENTS_ENDPOINT,
    {
      method: 'POST',
      body: JSON.stringify({ data: student }),
    }
  );
}

// PUT: Update student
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

// DELETE: Delete student
export async function deleteStudent(
  id: string
): Promise<boolean> {

  await apiRequest(
    `${STUDENTS_ENDPOINT}/${encodeURIComponent(id)}`,
    {
      method: 'DELETE',
    }
  );

  return true;
}
