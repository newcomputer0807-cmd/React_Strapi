
const API_BASE_URL = (
  import.meta.env.VITE_API_URL || (import.meta.env.DEV ? 'http://127.0.0.1:1337' : '')
).replace(/\/+$/, '');

let accessToken: string | null = null;

// Keep the access token in memory only.
export function setAccessToken(token: string | null) {
  accessToken = token;
}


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

  if (accessToken) {
    headers.set('Authorization', `Bearer ${accessToken}`);
  }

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
      credentials: 'include',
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
