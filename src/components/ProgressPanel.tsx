import type { Stats } from '../domain/filters';
import { useI18n } from '../i18n/I18nProvider';

export function ProgressPanel({ stats }: { stats: Stats }) {
  const { t } = useI18n();

  return (
    <section className="rail__block" aria-label={t('progressLabel')}>
      <p className="eyebrow">{t('progressLabel')}</p>
      <p className="progress__value">{stats.percent}%</p>
      <div
        className="progress__bar"
        role="progressbar"
        aria-valuenow={stats.percent}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={t('progressLabel')}
      >
        <span className="progress__fill" style={{ width: `${stats.percent}%` }} />
      </div>
      <dl className="counts">
        <div className="counts__item">
          <dt>{t('statsActive')}</dt>
          <dd>{stats.active}</dd>
        </div>
        <div className="counts__item">
          <dt>{t('statsCompleted')}</dt>
          <dd>{stats.completed}</dd>
        </div>
        <div className="counts__item">
          <dt>{t('statsTotal')}</dt>
          <dd>{stats.total}</dd>
        </div>
      </dl>
    </section>
  );
}
