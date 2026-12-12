import type { Theme } from '../hooks/useTheme';
import { useI18n } from '../i18n/I18nProvider';
import { Icon } from './Icon';

interface AppHeaderProps {
  theme: Theme;
  onToggleTheme: () => void;
  onOpenSettings: () => void;
  connectionLabel: string;
  connectionTone: 'ok' | 'warn' | 'idle' | 'off';
}

export function AppHeader({
  theme,
  onToggleTheme,
  onOpenSettings,
  connectionLabel,
  connectionTone,
}: AppHeaderProps) {
  const { t, toggleLang } = useI18n();

  return (
    <header className="appbar">
      <div className="appbar__brand">
        <span className="wordmark">
          {t('appName')}
          <span className="wordmark__dot" aria-hidden="true">
            .
          </span>
        </span>
        <span className="appbar__tagline">{t('appTagline')}</span>
      </div>

      <div className="appbar__actions">
        <span className={`chip chip--${connectionTone}`}>
          <span className="chip__dot" aria-hidden="true" />
          {connectionLabel}
        </span>
        <button type="button" className="btn btn--quiet btn--sm" onClick={toggleLang} aria-label={t('languageToggle')}>
          {t('languageToggle')}
        </button>
        <button
          type="button"
          className="btn btn--quiet btn--icon"
          onClick={onToggleTheme}
          aria-label={t('themeToggle')}
          title={t('themeToggle')}
        >
          <Icon name={theme === 'dark' ? 'sun' : 'moon'} size={17} />
        </button>
        <button
          type="button"
          className="btn btn--quiet btn--icon"
          onClick={onOpenSettings}
          aria-label={t('settings')}
          title={t('settings')}
        >
          <Icon name="link" size={17} />
        </button>
      </div>
    </header>
  );
}
