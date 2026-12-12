import { useI18n } from '../i18n/I18nProvider';
import type { Theme } from '../hooks/useTheme';
import { Icon } from './Icon';

interface AppHeaderProps {
  theme: Theme;
  onToggleTheme: () => void;
  onOpenSettings: () => void;
  connectionLabel: string;
  connectionTone: 'ok' | 'warn' | 'idle' | 'off';
}

export function AppHeader({ theme, onToggleTheme, onOpenSettings, connectionLabel, connectionTone }: AppHeaderProps) {
  const { t, toggleLang } = useI18n();

  return (
    <header className="app-header">
      <div className="brand">
        <span className="brand__mark" aria-hidden="true">
          <Icon name="check" size={20} />
        </span>
        <div className="brand__text">
          <h1 className="brand__name">{t('appName')}</h1>
          <p className="brand__tagline">{t('appTagline')}</p>
        </div>
      </div>

      <div className="app-header__actions">
        <span className={`status status--${connectionTone}`}>
          <span className="status__dot" aria-hidden="true" />
          {connectionLabel}
        </span>
        <button type="button" className="btn btn--ghost" onClick={toggleLang} aria-label={t('languageToggle')}>
          {t('languageToggle')}
        </button>
        <button
          type="button"
          className="btn btn--ghost btn--icon"
          onClick={onToggleTheme}
          aria-label={t('themeToggle')}
          title={t('themeToggle')}
        >
          <Icon name={theme === 'dark' ? 'sun' : 'moon'} size={18} />
        </button>
        <button
          type="button"
          className="btn btn--ghost btn--icon"
          onClick={onOpenSettings}
          aria-label={t('settings')}
          title={t('settings')}
        >
          <Icon name="link" size={18} />
        </button>
      </div>
    </header>
  );
}
