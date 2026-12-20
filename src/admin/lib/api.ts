import { apiBaseUrl } from '../../utils/env';
import { supabase } from './supabase';

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
  }
}

let unauthorizedHandler: (() => void) | null = null;

/** Lets the auth provider sign the user out when the API rejects the session. */
export function setUnauthorizedHandler(handler: (() => void) | null): void {
  unauthorizedHandler = handler;
}

async function getAccessToken(): Promise<string> {
  if (!supabase) {
    throw new ApiError(0, 'not_configured', 'Supabase is not configured.');
  }
  const { data, error } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  if (error || !token) {
    unauthorizedHandler?.();
    throw new ApiError(401, 'unauthorized', 'Your session has expired. Please sign in again.');
  }
  return token;
}

function apiUrl(path: string): string {
  return `${apiBaseUrl}${path}`;
}

async function readError(response: Response): Promise<ApiError> {
  const payload: unknown = await response.json().catch(() => null);
  const error =
    payload && typeof payload === 'object' && 'error' in payload
      ? (payload as { error?: { code?: string; message?: string } }).error
      : undefined;
  return new ApiError(
    response.status,
    error?.code ?? 'request_failed',
    error?.message ?? `Request failed with status ${response.status}.`,
  );
}

export async function adminFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = await getAccessToken();
  const headers = new Headers(init.headers);
  headers.set('Authorization', `Bearer ${token}`);
  if (init.body) headers.set('Content-Type', 'application/json');

  const response = await fetch(apiUrl(path), { ...init, headers });

  if (response.status === 401) unauthorizedHandler?.();
  if (!response.ok) throw await readError(response);

  const payload = (await response.json().catch(() => null)) as { data?: T } | null;
  if (!payload || payload.data === undefined) {
    throw new ApiError(response.status, 'invalid_response', 'The server returned an unexpected response.');
  }
  return payload.data;
}

/** Downloads a CSV export with the admin token and returns it as a blob. */
export async function adminDownloadCsv(
  path: string,
): Promise<{ blob: Blob; filename: string }> {
  const token = await getAccessToken();
  const response = await fetch(apiUrl(path), {
    headers: { Authorization: `Bearer ${token}` },
  });

  if (response.status === 401) unauthorizedHandler?.();
  if (!response.ok) throw await readError(response);

  const disposition = response.headers.get('Content-Disposition') ?? '';
  const filename = /filename="([^"]+)"/.exec(disposition)?.[1] ?? 'at-tech-export.csv';
  return { blob: await response.blob(), filename };
}

export function saveBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}
