import type { Stats } from '../domain/filters';
import { useI18n } from '../i18n/I18nProvider';

const RADIUS = 34;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

/**
 * One percentage, two readouts. The wide-screen rail has room for a large
 * number above a hairline bar; the phone needs the number to be the anchor of
 * the header, so it becomes a dial. Both come from the same `stats.percent`,
 * share the accent and sit above the same counts row.
 */
export function ProgressPanel({ stats }: { stats: Stats }) {
  const { t } = useI18n();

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

  return (
    <section className="rail__block">
      <div className="progress__dial">
        <p className="eyebrow">{t('progressLabel')}</p>
        <div className="ring">
          <svg viewBox="0 0 96 96" aria-hidden="true" focusable="false">
            <circle className="ring__track" cx="48" cy="48" r={RADIUS} />
            <circle
              className="ring__arc"
              cx="48"
              cy="48"
              r={RADIUS}
              strokeDasharray={CIRCUMFERENCE}
              strokeDashoffset={CIRCUMFERENCE * (1 - stats.percent / 100)}
              transform="rotate(-90 48 48)"
            />
          </svg>
          <span className="ring__label">{stats.percent}%</span>
        </div>
      </div>

      <div className="progress__linear">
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
      </div>

      {counts}
    </section>
  );
}
