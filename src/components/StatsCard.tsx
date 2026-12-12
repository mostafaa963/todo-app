import type { Stats } from '../domain/filters';
import { useI18n } from '../i18n/I18nProvider';

const RADIUS = 26;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export function StatsCard({ stats }: { stats: Stats }) {
  const { t } = useI18n();
  const offset = CIRCUMFERENCE * (1 - stats.percent / 100);

  return (
    <section className="stats card" aria-label={t('progressLabel')}>
      <div className="stats__ring">
        <svg viewBox="0 0 64 64" width="64" height="64" role="img" aria-label={`${t('progressLabel')}: ${stats.percent}%`}>
          <circle className="stats__track" cx="32" cy="32" r={RADIUS} />
          <circle
            className="stats__value"
            cx="32"
            cy="32"
            r={RADIUS}
            strokeDasharray={CIRCUMFERENCE}
            strokeDashoffset={offset}
            transform="rotate(-90 32 32)"
          />
        </svg>
        <span className="stats__percent">{stats.percent}%</span>
      </div>

      <dl className="stats__grid">
        <div className="stats__item">
          <dt>{t('statsTotal')}</dt>
          <dd>{stats.total}</dd>
        </div>
        <div className="stats__item">
          <dt>{t('statsActive')}</dt>
          <dd>{stats.active}</dd>
        </div>
        <div className="stats__item">
          <dt>{t('statsCompleted')}</dt>
          <dd>{stats.completed}</dd>
        </div>
      </dl>
    </section>
  );
}
