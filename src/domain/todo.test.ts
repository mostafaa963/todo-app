import { TITLE_MAX_LENGTH, cleanDraft, draftError, toUpdateBody, withCompletion, withEdits, type Todo } from './todo';

const base: Todo = {
  id: 1,
  title: 'Ship the report',
  description: 'Before Friday',
  isCompleted: false,
  createdAt: '2026-12-01T09:00:00Z',
  completedAt: null,
};

describe('cleanDraft', () => {
  it('trims both fields', () => {
    expect(cleanDraft({ title: '  task  ', description: '  notes  ' })).toEqual({ title: 'task', description: 'notes' });
  });
});

describe('draftError', () => {
  it('requires a title', () => {
    expect(draftError({ title: '   ', description: '' })).toBe('required');
  });

  it('rejects a title past the API limit', () => {
    expect(draftError({ title: 'x'.repeat(TITLE_MAX_LENGTH + 1), description: '' })).toBe('tooLong');
  });

  it('accepts a title at the limit', () => {
    expect(draftError({ title: 'x'.repeat(TITLE_MAX_LENGTH), description: '' })).toBeNull();
  });
});

describe('toUpdateBody', () => {
  it('sends the whole entity because PUT replaces it', () => {
    expect(toUpdateBody(base)).toEqual({
      title: 'Ship the report',
      description: 'Before Friday',
      isCompleted: false,
    });
  });

  it('applies overrides', () => {
    expect(toUpdateBody(base, { isCompleted: true }).isCompleted).toBe(true);
    expect(toUpdateBody(base, { isCompleted: true }).title).toBe('Ship the report');
  });

  it('turns a null description into an empty string', () => {
    expect(toUpdateBody({ ...base, description: null }).description).toBe('');
  });
});

describe('withCompletion', () => {
  const now = new Date('2026-12-12T10:00:00Z');

  it('stamps completedAt when completed', () => {
    expect(withCompletion(base, true, now).completedAt).toBe('2026-12-12T10:00:00.000Z');
  });

  it('clears completedAt when reopened', () => {
    expect(withCompletion({ ...base, isCompleted: true, completedAt: 'x' }, false, now).completedAt).toBeNull();
  });
});

describe('withEdits', () => {
  it('trims and stores an empty description as null', () => {
    const edited = withEdits(base, { title: '  New title ', description: '   ' });
    expect(edited.title).toBe('New title');
    expect(edited.description).toBeNull();
  });
});
