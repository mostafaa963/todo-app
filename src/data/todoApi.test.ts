import { ApiError, createTodoApi, normalizeBaseUrl } from './todoApi';

const dto = {
  id: 7,
  title: 'Ship the report',
  description: 'Before Friday',
  isCompleted: false,
  createdAt: '2026-12-01T09:00:00Z',
  completedAt: null,
};

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
}

function emptyResponse(status = 204): Response {
  return new Response(null, { status });
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('normalizeBaseUrl', () => {
  it('adds a scheme when it is missing', () => {
    expect(normalizeBaseUrl('localhost:5003')).toBe('http://localhost:5003');
  });

  it('strips trailing slashes and spaces', () => {
    expect(normalizeBaseUrl('  http://localhost:5003/  ')).toBe('http://localhost:5003');
  });

  it('keeps a sub path', () => {
    expect(normalizeBaseUrl('https://example.com/api/')).toBe('https://example.com/api');
  });

  it('returns an empty string for unusable input', () => {
    expect(normalizeBaseUrl('')).toBe('');
    expect(normalizeBaseUrl('not a url')).toBe('');
  });
});

describe('createTodoApi', () => {
  it('refuses to build a client without a base url', () => {
    expect(() => createTodoApi('')).toThrow(ApiError);
  });

  it('lists todos with a GET to /api/Todos', async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse([dto]));
    vi.stubGlobal('fetch', fetchMock);

    const todos = await createTodoApi('http://localhost:5003').list();

    expect(todos).toEqual([dto]);
    expect(fetchMock).toHaveBeenCalledWith(
      'http://localhost:5003/api/Todos',
      expect.objectContaining({ method: 'GET' }),
    );
  });

  it('posts a new todo as { title, description }', async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse(dto, 201));
    vi.stubGlobal('fetch', fetchMock);

    await createTodoApi('http://localhost:5003').create({ title: 'Ship the report', description: 'Before Friday' });

    const init = fetchMock.mock.calls[0]?.[1] as RequestInit;
    expect(fetchMock.mock.calls[0]?.[0]).toBe('http://localhost:5003/api/Todos');
    expect(init.method).toBe('POST');
    expect(JSON.parse(String(init.body))).toEqual({ title: 'Ship the report', description: 'Before Friday' });
  });

  it('puts the whole entity to /api/Todos/{id}', async () => {
    const fetchMock = vi.fn().mockResolvedValue(emptyResponse());
    vi.stubGlobal('fetch', fetchMock);

    await createTodoApi('http://localhost:5003').update(7, {
      title: 'Ship the report',
      description: 'Before Friday',
      isCompleted: true,
    });

    const init = fetchMock.mock.calls[0]?.[1] as RequestInit;
    expect(fetchMock.mock.calls[0]?.[0]).toBe('http://localhost:5003/api/Todos/7');
    expect(init.method).toBe('PUT');
    expect(JSON.parse(String(init.body))).toEqual({
      title: 'Ship the report',
      description: 'Before Friday',
      isCompleted: true,
    });
  });

  it('deletes through /api/Todos/{id}', async () => {
    const fetchMock = vi.fn().mockResolvedValue(emptyResponse());
    vi.stubGlobal('fetch', fetchMock);

    await createTodoApi('http://localhost:5003').remove(7);

    expect(fetchMock.mock.calls[0]?.[0]).toBe('http://localhost:5003/api/Todos/7');
    expect((fetchMock.mock.calls[0]?.[1] as RequestInit).method).toBe('DELETE');
  });

  it('maps a non-2xx answer to an http error with its status', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(jsonResponse({ message: 'boom' }, 500)));

    await expect(createTodoApi('http://localhost:5003').list()).rejects.toMatchObject({
      name: 'ApiError',
      kind: 'http',
      status: 500,
    });
  });

  it('maps a rejected fetch to a network error', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')));

    await expect(createTodoApi('http://localhost:5003').list()).rejects.toMatchObject({ kind: 'network' });
  });

  it('maps an unexpected payload to a parse error', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(jsonResponse({ message: 'not a list' })));

    await expect(createTodoApi('http://localhost:5003').list()).rejects.toMatchObject({ kind: 'parse' });
  });
});
