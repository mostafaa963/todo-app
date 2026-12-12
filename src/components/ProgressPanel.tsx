import type { Stats } from '../domain/filters';
import { resolveDesignVariant } from '../design/variant';
import { useI18n } from '../i18n/I18nProvider';

const RADIUS = 34;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export function ProgressPanel({ stats }: { stats: Stats }) {
  const { t } = useI18n();
  const variant = resolveDesignVariant();

  const counts = (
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
  );

  if (variant === 3) {
    const offset = CIRCUMFERENCE * (1 - stats.percent / 100);
    return (
      <section className="rail__block" aria-label={t('progressLabel')}>
        <span className="ring__caption">{t('progressLabel')}</span>
        <div className="ring">
          <svg viewBox="0 0 96 96" role="img" aria-label={`${t('progressLabel')}: ${stats.percent}%`}>
            <circle className="ring__track" cx="48" cy="48" r={RADIUS} />
            <circle
              className="ring__value"
              cx="48"
              cy="48"
              r={RADIUS}
              strokeDasharray={CIRCUMFERENCE}
              strokeDashoffset={offset}
              transform="rotate(-90 48 48)"
            />
          </svg>
          <span className="ring__label">{stats.percent}%</span>
        </div>
        {counts}
      </section>
    );
  }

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
      {counts}
    </section>
  );
}
