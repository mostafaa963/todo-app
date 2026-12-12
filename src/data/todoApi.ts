import type { Todo, TodoDraft, UpdateBody } from '../domain/todo';

/**
 * Typed client for the RepoTODOs API (API/Controllers/TodosController.cs):
 *
 *   GET    /api/Todos        -> 200 TodoDto[]
 *   GET    /api/Todos/{id}   -> 200 TodoDto | 404
 *   POST   /api/Todos        -> 201 TodoDto      body: { title, description }
 *   PUT    /api/Todos/{id}   -> 204              body: { title, description, isCompleted }
 *   DELETE /api/Todos/{id}   -> 204
 */
export type ApiErrorKind = 'config' | 'network' | 'http' | 'parse';

export class ApiError extends Error {
  readonly kind: ApiErrorKind;
  readonly status: number | null;

  constructor(kind: ApiErrorKind, status: number | null = null) {
    super(kind === 'http' ? `HTTP ${status ?? '?'}` : kind);
    this.name = 'ApiError';
    this.kind = kind;
    this.status = status;
  }
}

export interface TodoApi {
  list(signal?: AbortSignal): Promise<Todo[]>;
  create(draft: TodoDraft, signal?: AbortSignal): Promise<Todo>;
  update(id: number, body: UpdateBody, signal?: AbortSignal): Promise<void>;
  remove(id: number, signal?: AbortSignal): Promise<void>;
}

export function isAbortError(error: unknown): boolean {
  return error instanceof DOMException && error.name === 'AbortError';
}

export function toApiError(error: unknown): ApiError {
  if (error instanceof ApiError) return error;
  return new ApiError('network');
}

/** Accepts "localhost:5003", "http://localhost:5003/", " https://api.example.com " */
export function normalizeBaseUrl(input: string): string {
  const trimmed = input.trim();
  if (trimmed.length === 0) return '';
  const withScheme = /^https?:\/\//i.test(trimmed) ? trimmed : `http://${trimmed}`;
  try {
    const url = new URL(withScheme);
    return `${url.origin}${url.pathname.replace(/\/+$/, '')}`;
  } catch {
    return '';
  }
}

async function call<T>(url: string, init: RequestInit, parse: (response: Response) => Promise<T>): Promise<T> {
  let response: Response;
  try {
    response = await fetch(url, init);
  } catch (error) {
    if (isAbortError(error)) throw error;
    throw new ApiError('network');
  }
  if (!response.ok) throw new ApiError('http', response.status);
  try {
    return await parse(response);
  } catch (error) {
    if (isAbortError(error)) throw error;
    throw new ApiError('parse', response.status);
  }
}

const JSON_HEADERS = { Accept: 'application/json' };

export function createTodoApi(baseUrl: string): TodoApi {
  const base = normalizeBaseUrl(baseUrl);
  if (base.length === 0) throw new ApiError('config');

  return {
    list: (signal) =>
      call(`${base}/api/Todos`, { method: 'GET', headers: JSON_HEADERS, signal }, async (response) => {
        const data: unknown = await response.json();
        if (!Array.isArray(data)) throw new ApiError('parse', response.status);
        return data as Todo[];
      }),

    create: (draft, signal) =>
      call(
        `${base}/api/Todos`,
        {
          method: 'POST',
          headers: { ...JSON_HEADERS, 'Content-Type': 'application/json' },
          body: JSON.stringify({ title: draft.title, description: draft.description }),
          signal,
        },
        async (response) => (await response.json()) as Todo,
      ),

    update: (id, body, signal) =>
      call(
        `${base}/api/Todos/${id}`,
        {
          method: 'PUT',
          headers: { ...JSON_HEADERS, 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
          signal,
        },
        async () => undefined,
      ),

    remove: (id, signal) =>
      call(`${base}/api/Todos/${id}`, { method: 'DELETE', headers: JSON_HEADERS, signal }, async () => undefined),
  };
}

export const API_BASE_URL_KEY = 'todo.apiBaseUrl';

export function readStoredApiBaseUrl(): string {
  try {
    return normalizeBaseUrl(window.localStorage.getItem(API_BASE_URL_KEY) ?? '');
  } catch {
    return '';
  }
}

export function writeStoredApiBaseUrl(value: string): void {
  try {
    window.localStorage.setItem(API_BASE_URL_KEY, value);
  } catch {
    // storage can be unavailable (private mode, quota); the app still works for this session
  }
}

export function readApiBaseUrlFromQuery(): string {
  try {
    const value = new URLSearchParams(window.location.search).get('api');
    return value === null ? '' : normalizeBaseUrl(value);
  } catch {
    return '';
  }
}

/**
 * The API this project ships with. A production build talks to it by default so
 * the published URL works for anyone who opens it; ?api= and the saved value
 * still win, and the connection panel can point somewhere else at any time.
 * Override the default with VITE_API_BASE_URL at build time.
 */
export const DEMO_API_BASE_URL = import.meta.env['VITE_API_BASE_URL'] ?? 'https://mostafaa963-todo.runasp.net';

/**
 * Resolution order: ?api= in the URL, then the saved value, then the demo API
 * in a production build, then (in dev) the Vite proxy at the app's own origin.
 * An empty string means "ask the user".
 */
export function resolveInitialApiBaseUrl(): string {
  const fromQuery = readApiBaseUrlFromQuery();
  if (fromQuery.length > 0) return fromQuery;
  const stored = readStoredApiBaseUrl();
  if (stored.length > 0) return stored;
  return import.meta.env.DEV ? window.location.origin : DEMO_API_BASE_URL;
}
