import type { Todo, TodoDraft } from '../domain/todo';
import type { Filter } from '../domain/filters';
import { useI18n } from '../i18n/I18nProvider';
import { EmptyState } from './EmptyState';
import { TodoItem } from './TodoItem';

interface TodoListProps {
  todos: Todo[];
  filter: Filter;
  searching: boolean;
  pendingIds: number[];
  onToggle: (todo: Todo) => void;
  onSave: (todo: Todo, draft: TodoDraft) => Promise<boolean>;
  onDelete: (todo: Todo) => void;
}

export function TodoList({ todos, filter, searching, pendingIds, onToggle, onSave, onDelete }: TodoListProps) {
  const { t } = useI18n();

  if (todos.length === 0) {
    if (searching) return <EmptyState message={t('noResults')} />;
    if (filter === 'active') return <EmptyState message={t('emptyActive')} />;
    if (filter === 'completed') return <EmptyState message={t('emptyCompleted')} />;
    return <EmptyState message={t('emptyAll')} />;
  }

  return (
    <ul className="tasks">
      {todos.map((todo) => (
        <TodoItem
          key={todo.id}
          todo={todo}
          pending={pendingIds.includes(todo.id)}
          onToggle={onToggle}
          onSave={onSave}
          onDelete={onDelete}
        />
      ))}
    </ul>
  );
}
