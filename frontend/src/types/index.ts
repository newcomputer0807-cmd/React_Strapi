import type { ReactNode } from 'react';

// Authentication
export interface AuthRole {
  id: number;
  name: string;
  type: string;
}

export interface AuthUser {
  id: number;
  documentId: string;
  username: string;
  email: string;
  confirmed: boolean;
  blocked: boolean;
  role: AuthRole | null;
}

export interface AuthResponse {
  jwt: string;
  user: AuthUser;
}

export interface RefreshResponse {
  jwt: string;
}

export interface RegistrationResponse {
  user: Pick<AuthUser, 'confirmed'>;
}

export interface AuthContextType {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (identifier: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  hasRole: (...roles: string[]) => boolean;
}

export interface AuthProviderProps {
  children: ReactNode;
}

export interface ProtectedRouteProps {
  allowedRoles?: string[];
}

// Student data and API responses
export interface Student extends StudentInput {
  documentId: string;
}

export interface StudentInput {
  name: string;
  age: number;
  birthday: string;
  email: string;
  phoneNumber?: string | null;
}

export type StudentSortField = keyof StudentInput;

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

// Email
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

export interface EmailComposerOptions {
  students: Student[];
  setError: (error: string) => void;
  setMessage: (message: string) => void;
}

// Component props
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
  form: StudentInput;
  selectedCount: number;
  onChange: (changes: Partial<StudentInput>) => void;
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
  canSms: boolean;
  canDelete: boolean;

  onSave: () => void;
  onEmail: () => void;
  onSms: () => void;
  onDelete: () => void;
}

export interface AuthLayoutProps {
  title: string;
  subtitle: string;
  children: ReactNode;
}

export interface SmsModalProps {
  students: Student[];
  onClose: () => void;
  onSuccess: (message: string) => void;
}

export interface SmsResult {
  accepted: number;
  unconfirmed: number;
}
