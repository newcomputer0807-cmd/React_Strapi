
export interface Student {
  documentId: string;
  name: string;
  age: number;
  birthday: string;
  email: string;
}

export interface StudentInput {
  name: string;
  age: number;
  birthday: string;
  email: string;
}

export interface EmailInput {
  to: string;
  subject: string;
  body: string;
  files: File[];
}
