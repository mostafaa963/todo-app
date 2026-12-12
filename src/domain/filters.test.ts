import type { Todo } from './todo';
import { computeStats, countByFilter, filterTodos, foldText, searchTodos, selectVisible, sortTodos } from './filters';

function todo(overrides: Partial<Todo> & Pick<Todo, 'id'>): Todo {
  return {
    title: `Task ${overrides.id}`,
    description: null,
    isCompleted: false,
    createdAt: '2026-12-01T09:00:00Z',
    completedAt: null,
    ...overrides,
  };
}

const todos: Todo[] = [
  todo({ id: 1, title: 'Write the proposal', createdAt: '2026-12-01T09:00:00Z' }),
  todo({ id: 2, title: 'Review invoices', isCompleted: true, createdAt: '2026-12-03T09:00:00Z', completedAt: '2026-12-04T09:00:00Z' }),
  todo({ id: 3, title: 'إنشاء تقرير المشروع', description: 'بيانات العملاء', createdAt: '2026-12-02T09:00:00Z' }),
];

describe('foldText', () => {
  it('strips Arabic diacritics and unifies letter forms', () => {
    expect(foldText('إِنْشَاء')).toBe('انشاء');
    expect(foldText('مدرسة')).toBe('مدرسه');
    expect(foldText('مصطفى')).toBe('مصطفي');
  });

  it('lowercases and collapses whitespace', () => {
    expect(foldText('  Two   Words ')).toBe('two words');
  });
});

describe('searchTodos', () => {
  it('returns everything for an empty query', () => {
    expect(searchTodos(todos, '   ')).toHaveLength(3);
  });

  it('matches the title case-insensitively', () => {
    expect(searchTodos(todos, 'PROPOSAL').map((item) => item.id)).toEqual([1]);
  });

  it('matches the description', () => {
    expect(searchTodos(todos, 'العملاء').map((item) => item.id)).toEqual([3]);
  });

  it('finds Arabic text typed without hamza', () => {
    expect(searchTodos(todos, 'انشاء').map((item) => item.id)).toEqual([3]);
  });
});

describe('filterTodos', () => {
  it('splits active and completed', () => {
    expect(filterTodos(todos, 'active').map((item) => item.id)).toEqual([1, 3]);
    expect(filterTodos(todos, 'completed').map((item) => item.id)).toEqual([2]);
    expect(filterTodos(todos, 'all')).toHaveLength(3);
  });

  it('does not mutate the input', () => {
    const copy = [...todos];
    filterTodos(todos, 'all').reverse();
    expect(todos).toEqual(copy);
  });
});

describe('sortTodos', () => {
  it('sorts newest first by default', () => {
    expect(sortTodos(todos, 'newest').map((item) => item.id)).toEqual([2, 3, 1]);
  });

  it('sorts oldest first', () => {
    expect(sortTodos(todos, 'oldest').map((item) => item.id)).toEqual([1, 3, 2]);
  });

  it('sorts by title with the Arabic locale', () => {
    const sorted = sortTodos(todos, 'title').map((item) => item.title);
    expect(sorted).toHaveLength(3);
    expect(sorted[0]).toBe('إنشاء تقرير المشروع');
  });
});

describe('selectVisible', () => {
  it('applies search, filter and sort together', () => {
    const visible = selectVisible(todos, { filter: 'active', query: 'تقرير', sort: 'oldest' });
    expect(visible.map((item) => item.id)).toEqual([3]);
  });
});

describe('computeStats', () => {
  it('counts and rounds the percentage', () => {
    expect(computeStats(todos)).toEqual({ total: 3, active: 2, completed: 1, percent: 33 });
  });

  it('reports zero percent for an empty list', () => {
    expect(computeStats([])).toEqual({ total: 0, active: 0, completed: 0, percent: 0 });
  });
});

describe('countByFilter', () => {
  it('returns a count per filter', () => {
    expect(countByFilter(todos)).toEqual({ all: 3, active: 2, completed: 1 });
  });
});
