import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from 'react';
import { ApiError, createTodoApi, isAbortError, toApiError, type TodoApi } from '../data/todoApi';
import { cleanDraft, toUpdateBody, withCompletion, withEdits, type Todo, type TodoDraft } from '../domain/todo';
import { initialTodosState, todosReducer } from './todosReducer';

export interface TodosController {
  todos: Todo[];
  status: ReturnType<typeof todosReducer>['status'];
  error: ApiError | null;
  pendingIds: number[];
  isConfigured: boolean;
  notice: ApiError | null;
  undoEntry: Todo | null;
  refresh: () => Promise<void>;
  add: (draft: TodoDraft) => Promise<boolean>;
  toggle: (todo: Todo) => Promise<void>;
  save: (todo: Todo, draft: TodoDraft) => Promise<boolean>;
  remove: (todo: Todo) => Promise<void>;
  undoRemove: () => Promise<void>;
  dismissNotice: () => void;
  dismissUndo: () => void;
}

/**
 * Server state lives here: the API is the only source of truth. Mutations are
 * optimistic and roll back to the previous value when the request fails, so the
 * UI never shows a change the server did not accept.
 */
export function useTodos(baseUrl: string): TodosController {
  const [state, dispatch] = useReducer(todosReducer, initialTodosState);
  const [notice, setNotice] = useState<ApiError | null>(null);
  const [undoEntry, setUndoEntry] = useState<Todo | null>(null);
  const requestIdRef = useRef(0);
  const abortRef = useRef<AbortController | null>(null);

  const api = useMemo<TodoApi | null>(() => {
    try {
      return createTodoApi(baseUrl);
    } catch {
      return null;
    }
  }, [baseUrl]);

  const refresh = useCallback(async (): Promise<void> => {
    if (api === null) {
      dispatch({ type: 'load/error', error: new ApiError('config') });
      return;
    }
    requestIdRef.current += 1;
    const requestId = requestIdRef.current;
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    dispatch({ type: 'load/start' });
    try {
      const todos = await api.list(controller.signal);
      if (requestId !== requestIdRef.current) return;
      dispatch({ type: 'load/success', todos });
    } catch (error) {
      if (isAbortError(error) || requestId !== requestIdRef.current) return;
      dispatch({ type: 'load/error', error: toApiError(error) });
    }
  }, [api]);

  useEffect(() => {
    void refresh();
    return () => {
      abortRef.current?.abort();
    };
  }, [refresh]);

  const add = useCallback(
    async (draft: TodoDraft): Promise<boolean> => {
      if (api === null) {
        setNotice(new ApiError('config'));
        return false;
      }
      try {
        const todo = await api.create(cleanDraft(draft));
        dispatch({ type: 'todo/append', todo });
        setNotice(null);
        return true;
      } catch (error) {
        setNotice(toApiError(error));
        return false;
      }
    },
    [api],
  );

  const toggle = useCallback(
    async (todo: Todo): Promise<void> => {
      if (api === null) return;
      const optimistic = withCompletion(todo, !todo.isCompleted);
      dispatch({ type: 'todo/replace', todo: optimistic });
      dispatch({ type: 'todo/pending', id: todo.id, pending: true });
      try {
        await api.update(todo.id, toUpdateBody(todo, { isCompleted: optimistic.isCompleted }));
      } catch (error) {
        dispatch({ type: 'todo/replace', todo });
        setNotice(toApiError(error));
      } finally {
        dispatch({ type: 'todo/pending', id: todo.id, pending: false });
      }
    },
    [api],
  );

  const save = useCallback(
    async (todo: Todo, draft: TodoDraft): Promise<boolean> => {
      if (api === null) return false;
      const optimistic = withEdits(todo, draft);
      dispatch({ type: 'todo/replace', todo: optimistic });
      dispatch({ type: 'todo/pending', id: todo.id, pending: true });
      try {
        await api.update(todo.id, toUpdateBody(optimistic));
        return true;
      } catch (error) {
        dispatch({ type: 'todo/replace', todo });
        setNotice(toApiError(error));
        return false;
      } finally {
        dispatch({ type: 'todo/pending', id: todo.id, pending: false });
      }
    },
    [api],
  );

  const remove = useCallback(
    async (todo: Todo): Promise<void> => {
      if (api === null) return;
      dispatch({ type: 'todo/remove', id: todo.id });
      try {
        await api.remove(todo.id);
        setUndoEntry(todo);
      } catch (error) {
        dispatch({ type: 'todo/append', todo });
        setNotice(toApiError(error));
      }
    },
    [api],
  );

  /** Undo re-creates the todo through the API, so the server stays the source of truth. */
  const undoRemove = useCallback(async (): Promise<void> => {
    if (api === null || undoEntry === null) return;
    const target = undoEntry;
    setUndoEntry(null);
    try {
      const created = await api.create({ title: target.title, description: target.description ?? '' });
      if (target.isCompleted) {
        await api.update(created.id, toUpdateBody(created, { isCompleted: true }));
        dispatch({ type: 'todo/append', todo: withCompletion(created, true) });
      } else {
        dispatch({ type: 'todo/append', todo: created });
      }
    } catch (error) {
      setNotice(toApiError(error));
    }
  }, [api, undoEntry]);

  const dismissNotice = useCallback(() => setNotice(null), []);
  const dismissUndo = useCallback(() => setUndoEntry(null), []);

  return {
    todos: state.todos,
    status: state.status,
    error: state.error,
    pendingIds: state.pendingIds,
    isConfigured: api !== null,
    notice,
    undoEntry,
    refresh,
    add,
    toggle,
    save,
    remove,
    undoRemove,
    dismissNotice,
    dismissUndo,
  };
}
