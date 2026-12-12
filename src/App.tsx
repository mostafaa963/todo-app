import { useCallback, useMemo, useRef, useState } from 'react';
import { AppHeader } from './components/AppHeader';
import { Composer } from './components/Composer';
import { ConnectionPanel } from './components/ConnectionPanel';
import { ProgressPanel } from './components/ProgressPanel';
import { Toast } from './components/Toast';
import { TodoList } from './components/TodoList';
import { Toolbar } from './components/Toolbar';
import { resolveInitialApiBaseUrl, writeStoredApiBaseUrl } from './data/todoApi';
import { computeStats, countByFilter, selectVisible } from './domain/filters';
import { useHotkeys } from './hooks/useHotkeys';
import { useTheme } from './hooks/useTheme';
import { useViewState } from './hooks/useViewState';
import { I18nProvider, useI18n } from './i18n/I18nProvider';
import { apiErrorMessage } from './lib/apiMessage';
import { useTodos } from './state/useTodos';

export default function App() {
  return (
    <I18nProvider>
      <Workspace />
    </I18nProvider>
  );
}

function Workspace() {
  const { t } = useI18n();
  const { theme, toggleTheme } = useTheme();
  const [baseUrl, setBaseUrl] = useState(resolveInitialApiBaseUrl);
  const [showSettings, setShowSettings] = useState(false);
  const [view, updateView] = useViewState();
  const composerRef = useRef<HTMLInputElement | null>(null);
  const searchRef = useRef<HTMLInputElement | null>(null);
  const todos = useTodos(baseUrl);

  const visible = useMemo(() => selectVisible(todos.todos, view), [todos.todos, view]);
  const stats = useMemo(() => computeStats(todos.todos), [todos.todos]);
  const counts = useMemo(() => countByFilter(todos.todos), [todos.todos]);

  const connect = useCallback((url: string) => {
    writeStoredApiBaseUrl(url);
    setBaseUrl(url);
    setShowSettings(false);
  }, []);

  useHotkeys({
    onNew: () => composerRef.current?.focus(),
    onSearch: () => searchRef.current?.focus(),
    onEscape: () => {
      if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
    },
  });

  const unconfigured = !todos.isConfigured;
  const failed = !unconfigured && todos.status === 'error';
  const connectionLabel = unconfigured
    ? t('statusIdle')
    : failed
      ? t('statusError')
      : todos.status === 'loading'
        ? t('statusLoading')
        : t('statusConnected');
  const connectionTone = unconfigured ? 'off' : failed ? 'warn' : todos.status === 'loading' ? 'idle' : 'ok';

  const noticeMessage = todos.notice === null ? '' : `${t('errorMutation')} ${apiErrorMessage(todos.notice, t)}`;

  return (
    <div className="app">
      <a className="skip-link" href="#main">
        {t('appName')}
      </a>

      <AppHeader
        theme={theme}
        onToggleTheme={toggleTheme}
        onOpenSettings={() => setShowSettings(true)}
        connectionLabel={connectionLabel}
        connectionTone={connectionTone}
      />

      <main className="workspace" id="main">
        <section className="board">
          <ConnectionPanel
            baseUrl={baseUrl}
            status={todos.status}
            error={todos.error}
            forceEdit={showSettings}
            onConnect={connect}
            onRetry={() => void todos.refresh()}
            onCancelEdit={() => setShowSettings(false)}
          />

          {todos.isConfigured && (
            <>
              <Composer inputRef={composerRef} disabled={todos.status === 'error'} onAdd={todos.add} />

              <Toolbar
                view={view}
                counts={counts}
                refreshing={todos.status === 'loading'}
                searchRef={searchRef}
                onChange={updateView}
                onRefresh={() => void todos.refresh()}
              />

              <p className="list-count">{t('listCount', { shown: visible.length, total: stats.total })}</p>

              {todos.status === 'loading' && todos.todos.length === 0 ? (
                <ul className="tasks" aria-hidden="true">
                  {[0, 1, 2].map((row) => (
                    <li className="task task--skeleton" key={row}>
                      <span className="skeleton skeleton--box" />
                      <span className="skeleton skeleton--line" />
                    </li>
                  ))}
                </ul>
              ) : (
                <TodoList
                  todos={visible}
                  filter={view.filter}
                  searching={view.query.trim().length > 0}
                  pendingIds={todos.pendingIds}
                  onToggle={(todo) => void todos.toggle(todo)}
                  onSave={todos.save}
                  onDelete={(todo) => void todos.remove(todo)}
                />
              )}
            </>
          )}
        </section>

        {todos.isConfigured && (
          <aside className="rail">
            <ProgressPanel stats={stats} />
            <div className="rail__block rail__block--api">
              <p className="eyebrow">{t('settings')}</p>
              <p className="rail__api" dir="ltr">
                {baseUrl}
              </p>
              <button type="button" className="btn btn--quiet btn--sm" onClick={() => setShowSettings(true)}>
                {t('changeApi')}
              </button>
            </div>
            <p className="rail__hint">{t('shortcutsHint')}</p>
          </aside>
        )}
      </main>

      <footer className="footer">
        <span>{t('footerNote')}</span>
        <span>{t('shortcutsHint')}</span>
      </footer>

      <p className="sr-only" aria-live="polite">
        {t('listCount', { shown: visible.length, total: stats.total })}
      </p>

      {todos.notice !== null ? (
        <Toast tone="error" message={noticeMessage} onDismiss={todos.dismissNotice} closeLabel={t('dismiss')} />
      ) : todos.undoEntry !== null ? (
        <Toast
          tone="default"
          message={t('deletedToast', { title: todos.undoEntry.title })}
          actionLabel={t('undo')}
          onAction={() => void todos.undoRemove()}
          onDismiss={todos.dismissUndo}
          closeLabel={t('dismiss')}
        />
      ) : null}
    </div>
  );
}
