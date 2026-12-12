import { ApiError } from '../data/todoApi';
import type { Todo } from '../domain/todo';
import { initialTodosState, todosReducer, type TodosState } from './todosReducer';

const first: Todo = {
  id: 1,
  title: 'First',
  description: null,
  isCompleted: false,
  createdAt: '2026-12-01T09:00:00Z',
  completedAt: null,
};

const second: Todo = { ...first, id: 2, title: 'Second' };

function stateWith(todos: Todo[]): TodosState {
  return { ...initialTodosState, todos, status: 'ready' };
}

describe('todosReducer', () => {
  it('marks the list loading and clears a previous error', () => {
    const state = todosReducer({ ...stateWith([]), error: new ApiError('network') }, { type: 'load/start' });
    expect(state.status).toBe('loading');
    expect(state.error).toBeNull();
  });

  it('stores the fetched list and clears pending ids', () => {
    const state = todosReducer(
      { ...initialTodosState, status: 'loading', pendingIds: [1] },
      { type: 'load/success', todos: [first] },
    );
    expect(state).toEqual({ todos: [first], status: 'ready', error: null, pendingIds: [] });
  });

  it('keeps the existing list when loading fails', () => {
    const error = new ApiError('http', 500);
    const state = todosReducer(stateWith([first]), { type: 'load/error', error });
    expect(state.todos).toEqual([first]);
    expect(state.status).toBe('error');
    expect(state.error).toBe(error);
  });

  it('prepends a new todo', () => {
    const state = todosReducer(stateWith([first]), { type: 'todo/append', todo: second });
    expect(state.todos.map((todo) => todo.id)).toEqual([2, 1]);
  });

  it('replaces a todo in place', () => {
    const done = { ...first, isCompleted: true };
    const state = todosReducer(stateWith([first, second]), { type: 'todo/replace', todo: done });
    expect(state.todos[0]).toEqual(done);
    expect(state.todos[1]).toEqual(second);
  });

  it('removes a todo', () => {
    const state = todosReducer(stateWith([first, second]), { type: 'todo/remove', id: 1 });
    expect(state.todos.map((todo) => todo.id)).toEqual([2]);
  });

  it('tracks pending ids without duplicates', () => {
    let state = todosReducer(stateWith([first]), { type: 'todo/pending', id: 1, pending: true });
    state = todosReducer(state, { type: 'todo/pending', id: 1, pending: true });
    expect(state.pendingIds).toEqual([1]);
    state = todosReducer(state, { type: 'todo/pending', id: 1, pending: false });
    expect(state.pendingIds).toEqual([]);
  });
});
