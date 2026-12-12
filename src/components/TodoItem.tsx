import { useState, type KeyboardEvent } from 'react';
import { TITLE_MAX_LENGTH, draftError, type Todo, type TodoDraft } from '../domain/todo';
import { useI18n } from '../i18n/I18nProvider';
import { formatDate } from '../lib/date';
import { Icon } from './Icon';

interface TodoItemProps {
  todo: Todo;
  pending: boolean;
  onToggle: (todo: Todo) => void;
  onSave: (todo: Todo, draft: TodoDraft) => Promise<boolean>;
  onDelete: (todo: Todo) => void;
}

export function TodoItem({ todo, pending, onToggle, onSave, onDelete }: TodoItemProps) {
  const { t, lang } = useI18n();
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(todo.title);
  const [description, setDescription] = useState(todo.description ?? '');
  const [error, setError] = useState<'required' | 'tooLong' | null>(null);
  const [saving, setSaving] = useState(false);

  function startEditing(): void {
    setTitle(todo.title);
    setDescription(todo.description ?? '');
    setError(null);
    setEditing(true);
  }

  function cancelEditing(): void {
    setEditing(false);
    setError(null);
  }

  async function commit(): Promise<void> {
    const draft: TodoDraft = { title, description };
    const problem = draftError(draft);
    if (problem !== null) {
      setError(problem);
      return;
    }
    setSaving(true);
    const saved = await onSave(todo, draft);
    setSaving(false);
    if (saved) setEditing(false);
  }

  function onEditorKeyDown(event: KeyboardEvent<HTMLElement>): void {
    if (event.key === 'Escape') {
      event.stopPropagation();
      cancelEditing();
      return;
    }
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      void commit();
    }
  }

  return (
    <li
      className={`task${todo.isCompleted ? ' is-done' : ''}${pending ? ' is-pending' : ''}`}
      aria-busy={pending || saving}
    >
      <label className="checkbox">
        <input
          type="checkbox"
          checked={todo.isCompleted}
          disabled={pending || editing}
          aria-label={todo.isCompleted ? t('markActive') : t('markDone')}
          onChange={() => onToggle(todo)}
        />
        <span className="checkbox__box" aria-hidden="true">
          <Icon name="check" size={13} />
        </span>
      </label>

      <div className="task__body">
        {editing ? (
          <div className="task__editor">
            <input
              className="task__editor-title"
              value={title}
              autoFocus
              aria-label={t('editTask')}
              onChange={(event) => {
                setTitle(event.target.value);
                if (error !== null) setError(null);
              }}
              onKeyDown={onEditorKeyDown}
            />
            <textarea
              className="task__editor-notes"
              value={description}
              rows={2}
              placeholder={t('descriptionPlaceholder')}
              aria-label={t('descriptionPlaceholder')}
              onChange={(event) => setDescription(event.target.value)}
              onKeyDown={onEditorKeyDown}
            />
            {error !== null && (
              <p className="field-error" role="alert">
                {t(error === 'required' ? 'titleRequired' : 'titleTooLong')}
              </p>
            )}
            <div className="task__editor-actions">
              <button type="button" className="btn btn--primary btn--sm" onClick={() => void commit()} disabled={saving}>
                {saving ? t('saving') : t('save')}
              </button>
              <button type="button" className="btn btn--ghost btn--sm" onClick={cancelEditing}>
                {t('cancel')}
              </button>
              <span className={`composer__counter${title.trim().length > TITLE_MAX_LENGTH ? ' is-over' : ''}`}>
                {title.trim().length}/{TITLE_MAX_LENGTH}
              </span>
            </div>
          </div>
        ) : (
          <>
            <p className="task__title">{todo.title}</p>
            {todo.description !== null && todo.description.length > 0 && (
              <p className="task__notes">{todo.description}</p>
            )}
            <p className="task__meta">
              <span>
                {t('createdLabel')} · {formatDate(todo.createdAt, lang)}
              </span>
              {todo.completedAt !== null && (
                <span>
                  {' · '}
                  {t('completedLabel')} · {formatDate(todo.completedAt, lang)}
                </span>
              )}
            </p>
          </>
        )}
      </div>

      {!editing && (
        <div className="task__actions">
          <button
            type="button"
            className="btn btn--ghost btn--icon"
            aria-label={t('editTask')}
            title={t('editTask')}
            onClick={startEditing}
          >
            <Icon name="pencil" size={16} />
          </button>
          <button
            type="button"
            className="btn btn--ghost btn--icon btn--danger"
            aria-label={t('deleteTask')}
            title={t('deleteTask')}
            onClick={() => onDelete(todo)}
          >
            <Icon name="trash" size={16} />
          </button>
        </div>
      )}
    </li>
  );
}
