import { useEffect, useMemo, useState } from 'react';
import { normalizeBaseUrl, type ApiError } from '../data/todoApi';
import type { LoadStatus } from '../state/todosReducer';
import { useI18n } from '../i18n/I18nProvider';
import { apiErrorMessage } from '../lib/apiMessage';
import { Icon } from './Icon';

interface ConnectionPanelProps {
  baseUrl: string;
  status: LoadStatus;
  error: ApiError | null;
  forceEdit: boolean;
  onConnect: (url: string) => void;
  onRetry: () => void;
  onCancelEdit: () => void;
}

export function ConnectionPanel({
  baseUrl,
  status,
  error,
  forceEdit,
  onConnect,
  onRetry,
  onCancelEdit,
}: ConnectionPanelProps) {
  const { t } = useI18n();
  const [editing, setEditing] = useState(baseUrl.length === 0);
  const [draft, setDraft] = useState(baseUrl);
  const [invalid, setInvalid] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (forceEdit) {
      setDraft(baseUrl);
      setEditing(true);
    }
  }, [forceEdit, baseUrl]);

  const snippet = useMemo(() => {
    const origin = typeof window === 'undefined' ? 'https://your-app.example' : window.location.origin;
    return [
      'builder.Services.AddCors(o => o.AddPolicy("web", p => p',
      `    .WithOrigins("${origin}")`,
      '    .AllowAnyHeader()',
      '    .AllowAnyMethod()));',
      '',
      'app.UseCors("web");',
    ].join('\n');
  }, []);

  async function copySnippet(): Promise<void> {
    try {
      await navigator.clipboard.writeText(snippet);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  function submit(): void {
    const normalized = normalizeBaseUrl(draft);
    if (normalized.length === 0) {
      setInvalid(true);
      return;
    }
    setInvalid(false);
    onConnect(normalized);
    setEditing(false);
  }

  if (!editing && error === null) return null;

  if (editing) {
    return (
      <section className="panel card">
        <div className="panel__head">
          <span className="panel__icon" aria-hidden="true">
            <Icon name="link" size={18} />
          </span>
          <div>
            <h2 className="panel__title">{t('setupTitle')}</h2>
            <p className="panel__body">{t('setupBody')}</p>
          </div>
        </div>

        <form
          className="panel__form"
          onSubmit={(event) => {
            event.preventDefault();
            submit();
          }}
        >
          <label className="field">
            <span className="field__label">{t('setupLabel')}</span>
            <input
              className="field__input"
              value={draft}
              placeholder={t('setupPlaceholder')}
              dir="ltr"
              autoComplete="url"
              spellCheck={false}
              aria-invalid={invalid}
              onChange={(event) => {
                setDraft(event.target.value);
                setInvalid(false);
              }}
            />
          </label>
          <button type="submit" className="btn btn--primary">
            {t('setupConnect')}
          </button>
          {baseUrl.length > 0 && (
            <button type="button" className="btn btn--ghost" onClick={onCancelEdit}>
              {t('cancel')}
            </button>
          )}
        </form>

        {invalid && (
          <p className="field-error" role="alert">
            {t('errorConfig')}
          </p>
        )}

        <p className="panel__hint">{t('setupHint')}</p>

        <details className="panel__details">
          <summary>{t('corsTitle')}</summary>
          <p className="panel__body">{t('corsBody')}</p>
          <div className="snippet">
            <pre className="snippet__code" dir="ltr">
              {snippet}
            </pre>
            <button type="button" className="btn btn--ghost btn--sm" onClick={() => void copySnippet()}>
              {copied ? t('copied') : t('copy')}
            </button>
          </div>
        </details>
      </section>
    );
  }

  if (error === null) return null;

  return (
    <section className="panel panel--error card" role="alert">
      <div className="panel__head">
        <span className="panel__icon" aria-hidden="true">
          <Icon name="x" size={18} />
        </span>
        <div>
          <h2 className="panel__title">{t('statusError')}</h2>
          <p className="panel__body">{apiErrorMessage(error, t)}</p>
          <p className="panel__hint" dir="ltr">
            {baseUrl}
          </p>
        </div>
      </div>
      <div className="panel__actions">
        <button type="button" className="btn btn--primary btn--sm" onClick={onRetry} disabled={status === 'loading'}>
          {t('retry')}
        </button>
        <button
          type="button"
          className="btn btn--ghost btn--sm"
          onClick={() => {
            setDraft(baseUrl);
            setEditing(true);
          }}
        >
          {t('changeApi')}
        </button>
      </div>
    </section>
  );
}
