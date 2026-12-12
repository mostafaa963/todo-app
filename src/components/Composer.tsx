import { useState, type FormEvent, type KeyboardEvent, type RefObject } from 'react';
import { TITLE_MAX_LENGTH, cleanDraft, draftError, type TodoDraft } from '../domain/todo';
import { useI18n } from '../i18n/I18nProvider';
import { Icon } from './Icon';

interface ComposerProps {
  inputRef: RefObject<HTMLInputElement | null>;
  disabled: boolean;
  onAdd: (draft: TodoDraft) => Promise<boolean>;
}

export function Composer({ inputRef, disabled, onAdd }: ComposerProps) {
  const { t } = useI18n();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [showNotes, setShowNotes] = useState(false);
  const [error, setError] = useState<'required' | 'tooLong' | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function submit(): Promise<void> {
    const draft: TodoDraft = { title, description };
    const problem = draftError(draft);
    if (problem !== null) {
      setError(problem);
      return;
    }
    setSubmitting(true);
    const saved = await onAdd(cleanDraft(draft));
    setSubmitting(false);
    if (!saved) return;
    setTitle('');
    setDescription('');
    setShowNotes(false);
    setError(null);
    inputRef.current?.focus();
  }

  const titleLength = title.trim().length;

  return (
    <form
      className="composer card"
      onSubmit={(event: FormEvent) => {
        event.preventDefault();
        void submit();
      }}
    >
      <div className="composer__row">
        <span className="composer__mark" aria-hidden="true">
          <Icon name="plus" size={16} />
        </span>
        <input
          ref={inputRef}
          className="composer__input"
          value={title}
          placeholder={t('newTaskPlaceholder')}
          aria-label={t('newTaskPlaceholder')}
          aria-invalid={error !== null}
          autoComplete="off"
          disabled={disabled || submitting}
          onChange={(event) => {
            setTitle(event.target.value);
            if (error !== null) setError(null);
          }}
        />
        <button type="submit" className="btn btn--primary" disabled={disabled || submitting || titleLength === 0}>
          {submitting ? t('saving') : t('addTask')}
        </button>
        <button
          type="button"
          className="btn btn--ghost btn--icon"
          aria-expanded={showNotes}
          aria-label={t('descriptionPlaceholder')}
          title={t('descriptionPlaceholder')}
          onClick={() => setShowNotes((open) => !open)}
        >
          <Icon name={showNotes ? 'x' : 'list'} size={16} />
        </button>
      </div>

      {showNotes && (
        <textarea
          className="composer__notes"
          value={description}
          rows={2}
          placeholder={t('descriptionPlaceholder')}
          aria-label={t('descriptionPlaceholder')}
          disabled={disabled || submitting}
          onChange={(event) => setDescription(event.target.value)}
          onKeyDown={(event: KeyboardEvent<HTMLTextAreaElement>) => {
            if (event.key === 'Enter' && !event.shiftKey) {
              event.preventDefault();
              void submit();
            }
          }}
        />
      )}

      <div className="composer__meta">
        <span className="composer__hint">{t('composerHint')}</span>
        <span className={`composer__counter${titleLength > TITLE_MAX_LENGTH ? ' is-over' : ''}`}>
          {titleLength}/{TITLE_MAX_LENGTH}
        </span>
      </div>

      {error !== null && (
        <p className="field-error" role="alert">
          {t(error === 'required' ? 'titleRequired' : 'titleTooLong')}
        </p>
      )}
    </form>
  );
}
