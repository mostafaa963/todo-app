import type { ApiError } from '../data/todoApi';
import type { Todo } from '../domain/todo';

export type LoadStatus = 'idle' | 'loading' | 'ready' | 'error';

export interface TodosState {
  todos: Todo[];
  status: LoadStatus;
  error: ApiError | null;
  pendingIds: number[];
}

export const initialTodosState: TodosState = {
  todos: [],
  status: 'idle',
  error: null,
  pendingIds: [],
};

export type TodosAction =
  | { type: 'load/start' }
  | { type: 'load/success'; todos: Todo[] }
  | { type: 'load/error'; error: ApiError }
  | { type: 'todo/append'; todo: Todo }
  | { type: 'todo/replace'; todo: Todo }
  | { type: 'todo/remove'; id: number }
  | { type: 'todo/pending'; id: number; pending: boolean };

export function todosReducer(state: TodosState, action: TodosAction): TodosState {
  switch (action.type) {
    case 'load/start':
      return { ...state, status: 'loading', error: null };
    case 'load/success':
      return { todos: action.todos, status: 'ready', error: null, pendingIds: [] };
    case 'load/error':
      return { ...state, status: 'error', error: action.error };
    case 'todo/append':
      return {
        ...state,
        status: 'ready',
        todos: state.todos.some((todo) => todo.id === action.todo.id)
          ? state.todos.map((todo) => (todo.id === action.todo.id ? action.todo : todo))
          : [action.todo, ...state.todos],
      };
    case 'todo/replace':
      return { ...state, todos: state.todos.map((todo) => (todo.id === action.todo.id ? action.todo : todo)) };
    case 'todo/remove':
      return { ...state, todos: state.todos.filter((todo) => todo.id !== action.id) };
    case 'todo/pending':
      return {
        ...state,
        pendingIds: action.pending
          ? state.pendingIds.includes(action.id)
            ? state.pendingIds
            : [...state.pendingIds, action.id]
          : state.pendingIds.filter((id) => id !== action.id),
      };
    default:
      return state;
  }
}
