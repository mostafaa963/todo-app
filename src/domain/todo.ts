/**
 * Domain model. It mirrors Application/Todos/Common/TodoDto.cs in the
 * RepoTODOs API, which is the single source of truth for this app.
 */
export interface Todo {
  id: number;
  title: string;
  description: string | null;
  isCompleted: boolean;
  createdAt: string;
  completedAt: string | null;
}

export interface TodoDraft {
  title: string;
  description: string;
}

export interface UpdateBody {
  title: string;
  description: string;
  isCompleted: boolean;
}

/** CreateTodoCommandValidator: Title is required and capped at 100 characters. */
export const TITLE_MAX_LENGTH = 100;

export const EMPTY_DRAFT: TodoDraft = { title: '', description: '' };

export function cleanDraft(draft: TodoDraft): TodoDraft {
  return { title: draft.title.trim(), description: draft.description.trim() };
}

export function draftError(draft: TodoDraft): 'required' | 'tooLong' | null {
  const { title } = cleanDraft(draft);
  if (title.length === 0) return 'required';
  if (title.length > TITLE_MAX_LENGTH) return 'tooLong';
  return null;
}

/** The PUT endpoint takes the whole entity, so never send a partial object. */
export function toUpdateBody(todo: Todo, overrides: Partial<UpdateBody> = {}): UpdateBody {
  return {
    title: overrides.title ?? todo.title,
    description: overrides.description ?? todo.description ?? '',
    isCompleted: overrides.isCompleted ?? todo.isCompleted,
  };
}

export function withCompletion(todo: Todo, isCompleted: boolean, now: Date = new Date()): Todo {
  return { ...todo, isCompleted, completedAt: isCompleted ? now.toISOString() : null };
}

export function withEdits(todo: Todo, draft: TodoDraft): Todo {
  const clean = cleanDraft(draft);
  return { ...todo, title: clean.title, description: clean.description.length > 0 ? clean.description : null };
}
