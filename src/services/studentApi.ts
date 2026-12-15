
const API_URL = 'http://localhost:1337/api/students-b';

interface Student {
  name: string;
  age: number;
  birthday: string;
}

// GET: Retrieve all student
export async function getStudents() {
  const response = await fetch(API_URL);

  if (!response.ok) {
    throw new Error('Failed to retrieve students');
  }

  return response.json();
}

// GET: Retrieve a student
export async function getStudent(id: string) {
  const response = await fetch(`${API_URL}/${id}`);

  if (!response.ok) {
    throw new Error('Failed to retrieve a student');
  }

  return response.json();
}

// POST: Add a student
export async function addStudent(student: Student) {
  const response = await fetch(API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      data: student,
    }),
  });

  const result = await response.json();

  if (!response.ok) {
    console.error('Strapi error:', result);
    throw new Error(
      result.error?.message || 'Failed to add student'
    );
  }
  return result;
}

// PUT: Update a student
export async function updateStudent(id: string, student: Student) {
  const response = await fetch(`${API_URL}/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      data: student,
    }),
  });

  if (!response.ok) {
    throw new Error('Failed to update student');
  }

  return response.json();
}

// DELETE: Delete a student
export async function deleteStudent(id: string) {
  const response = await fetch(`${API_URL}/${id}`, {
    method: 'DELETE',
  });

  if (!response.ok) {
     const result = await response.json();

     console.error('Delete error:', result);
     throw new Error(
       result.error?.message || 'Failed to delete student'
     );
  }

  return true;
}
