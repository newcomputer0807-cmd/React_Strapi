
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

export interface EmailResponse {
  success: boolean;
  message: string;
  attachmentCount: number;
  attachments: string[];
}

export type StudentSortField =
  | 'name'
  | 'age'
  | 'birthday'
  | 'email';

export type SortOrder = 'asc' | 'desc';

export interface StudentQuery {
  search?: string;
  sortBy?: StudentSortField;
  sortOrder?: SortOrder;
  page?: number;
  pageSize?: number;
}

export interface PaginationMeta {
  page: number;
  pageSize: number;
  pageCount: number;
  total: number;
}

export interface StudentListResponse {
  data: Student[];
  meta: {
    pagination: PaginationMeta;
  };
}

export interface StudentResponse {
  data: Student;
}

export interface EmailModalProps {
  show: boolean;
  students: Student[];
  subject: string;
  body: string;
  files: File[];
  message: string;
  isSending: boolean;

  onSubjectChange: (value: string) => void;
  onBodyChange: (value: string) => void;
  onFilesChange: (files: File[]) => void;
  onSend: () => void;
  onClose: () => void;
}

export interface StudentFormProps {
  name: string;
  age: number;
  birthday: string;
  email: string;

  selectedCount: number;

  setName: (value: string) => void;
  setAge: (value: number) => void;
  setBirthday: (value: string) => void;
  setEmail: (value: string) => void;
}

export interface StudentTableProps {
  students: Student[];
  selectedIds: string[];
  onSelectionChange: (student: Student, checked: boolean) => void;
}

export interface StatusAlertsProps {
  error: string;
  message: string;
  showMessage: boolean;
  onClearError: () => void;
  onClearMessage: () => void;
}

export interface StudentControlsProps {
  searchTerm: string;
  sortBy: StudentSortField;
  sortOrder: SortOrder;
  pageSize: number;
  onSearch: (v: string) => void;
  onSortBy: (v: StudentSortField) => void;
  onSortOrder: (v: SortOrder) => void;
  onPageSize: (v: number) => void;
}

export interface StudentPaginationProps {
  page: number;
  pageSize: number;
  pagination: PaginationMeta;
  loading: boolean;
  onPageChange: (p: number) => void;
}

export interface StudentActionsProps {
  selectedCount: number;
  loading: boolean;
  isSaving: boolean;
  isDeleting: boolean;

  canSave: boolean;
  canEmail: boolean;
  canDelete: boolean;

  onSave: () => void;
  onEmail: () => void;
  onDelete: () => void;
}
