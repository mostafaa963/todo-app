import type { Todo } from './todo';

export type Filter = 'all' | 'active' | 'completed';
export type SortKey = 'newest' | 'oldest' | 'title';

export interface ViewState {
  filter: Filter;
  query: string;
  sort: SortKey;
}

export const FILTERS: readonly Filter[] = ['all', 'active', 'completed'];
export const SORTS: readonly SortKey[] = ['newest', 'oldest', 'title'];

export const DEFAULT_VIEW: ViewState = { filter: 'all', query: '', sort: 'newest' };

/**
 * Arabic-aware folding: strip diacritics and tatweel, unify alef/ya/ta-marbuta
 * forms, collapse whitespace. Lets "انشاء" find "إنشاء" and "مشروع" find "مشروعات".
 */
export function foldText(input: string): string {
  return input
    .toLowerCase()
    .replace(/[\u064B-\u0652\u0670\u0640]/g, '')
    .replace(/[\u0623\u0625\u0622\u0671]/g, '\u0627')
    .replace(/\u0649/g, '\u064A')
    .replace(/\u0629/g, '\u0647')
    .replace(/\s+/g, ' ')
    .trim();
}

export function filterTodos(todos: readonly Todo[], filter: Filter): Todo[] {
  if (filter === 'active') return todos.filter((todo) => !todo.isCompleted);
  if (filter === 'completed') return todos.filter((todo) => todo.isCompleted);
  return [...todos];
}

export function searchTodos(todos: readonly Todo[], query: string): Todo[] {
  const needle = foldText(query);
  if (needle.length === 0) return [...todos];
  return todos.filter((todo) => {
    const haystack = foldText(`${todo.title} ${todo.description ?? ''}`);
    return haystack.includes(needle);
  });
}

export function sortTodos(todos: readonly Todo[], sort: SortKey): Todo[] {
  const byCreated = (todo: Todo): number => {
    const time = Date.parse(todo.createdAt);
    return Number.isNaN(time) ? 0 : time;
  };
  const sorted = [...todos];
  if (sort === 'title') {
    return sorted.sort((a, b) => a.title.localeCompare(b.title, 'ar'));
  }
  if (sort === 'oldest') return sorted.sort((a, b) => byCreated(a) - byCreated(b));
  return sorted.sort((a, b) => byCreated(b) - byCreated(a));
}

/** One pass for the visible list: search, then filter, then sort. */
export function selectVisible(todos: readonly Todo[], view: ViewState): Todo[] {
  return sortTodos(filterTodos(searchTodos(todos, view.query), view.filter), view.sort);
}

export interface Stats {
  total: number;
  active: number;
  completed: number;
  percent: number;
}

export function computeStats(todos: readonly Todo[]): Stats {
  const total = todos.length;
  const completed = todos.filter((todo) => todo.isCompleted).length;
  const active = total - completed;
  const percent = total === 0 ? 0 : Math.round((completed / total) * 100);
  return { total, active, completed, percent };
}

export function countByFilter(todos: readonly Todo[]): Record<Filter, number> {
  const completed = todos.filter((todo) => todo.isCompleted).length;
  return { all: todos.length, active: todos.length - completed, completed };
}
