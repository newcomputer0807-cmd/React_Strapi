
import { apiRequest } from './client';
import { normalizePhoneNumber } from '../utils/validation';
import type {
  StudentInput, StudentListResponse,
  StudentResponse, StudentQuery
} from '../types';

const STUDENTS_ENDPOINT = '/api/students-b';

export async function getStudents(
  options: StudentQuery = {},
  signal?: AbortSignal
): Promise<StudentListResponse> {
  const query = new URLSearchParams();

  const search = options.search?.trim();
  const sortBy = options.sortBy ?? 'name';
  const sortOrder = options.sortOrder ?? 'asc';

  const page = Math.max(
    1,
    Math.floor(options.page ?? 1)
  );

  const pageSize = Math.min(
    100,
    Math.max(1, Math.floor(options.pageSize ?? 10))
  );

  // SERVER-SIDE SEARCH
  if (search) {
    query.set(
      'filters[$or][0][name][$containsi]',
      search
    );

    query.set(
      'filters[$or][1][email][$containsi]',
      search
    );
    const phone = normalizePhoneNumber(search);
    if (/^\+?\d+$/.test(phone)) {
      query.set('filters[$or][2][phoneNumber][$contains]', phone);
    }
  }

  // SERVER-SIDE SORTING
  query.set(
    'sort[0]',
    `${sortBy}:${sortOrder}`
  );

  query.set(
    'sort[1]',
    'id:asc'
  );

  // SERVER-SIDE PAGINATION
  query.set('pagination[page]', String(page));

  query.set(
    'pagination[pageSize]',
    String(pageSize)
  );

  return apiRequest<StudentListResponse>(
    `${STUDENTS_ENDPOINT}?${query.toString()}`,
    { signal }
  );
}

export async function getStudent(
  id: string
): Promise<StudentResponse> {
  return apiRequest<StudentResponse>(
    `${STUDENTS_ENDPOINT}/${encodeURIComponent(id)}`
  );
}

export async function addStudent(
  student: StudentInput
): Promise<StudentResponse> {
  return apiRequest<StudentResponse>(
    STUDENTS_ENDPOINT,
    {
      method: 'POST',
      body: JSON.stringify({ data: student }),
    }
  );
}

export async function updateStudent(
  id: string,
  student: StudentInput
): Promise<StudentResponse> {
  return apiRequest<StudentResponse>(
    `${STUDENTS_ENDPOINT}/${encodeURIComponent(id)}`,
    {
      method: 'PUT',
      body: JSON.stringify({ data: student }),
    }
  );
}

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
