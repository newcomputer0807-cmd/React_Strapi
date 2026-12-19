
const API_BASE_URL = (
  import.meta.env.VITE_API_URL || 'http://localhost:1337'
).replace(/\/+$/, '');

export class ApiError extends Error {
  public status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

export async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const headers = new Headers(options.headers);

  // Don't set Content-Type for FormData.
  // The browser must generate its multipart boundary.
  if (
    options.body &&
    !(options.body instanceof FormData) &&
    !headers.has('Content-Type')
  ) {
    headers.set('Content-Type', 'application/json');
  }

  const response = await fetch(
    `${API_BASE_URL}${endpoint}`,
    {
      ...options,
      headers,
    }
  );

  const result = await response.json().catch(() => null);

  if (!response.ok) {
    const message =
      result?.error?.message ||
      result?.message ||
      `Request failed with status ${response.status}`;

    throw new ApiError(message, response.status);
  }

  return result as T;
}
