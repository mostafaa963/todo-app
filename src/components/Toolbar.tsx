import type { RefObject } from 'react';
import { FILTERS, SORTS, type Filter, type SortKey, type ViewState } from '../domain/filters';
import { useI18n } from '../i18n/I18nProvider';
import type { MessageKey } from '../i18n/dictionaries';
import { Icon } from './Icon';

const FILTER_LABEL: Record<Filter, MessageKey> = {
  all: 'filterAll',
  active: 'filterActive',
  completed: 'filterCompleted',
};

const SORT_LABEL: Record<SortKey, MessageKey> = {
  newest: 'sortNewest',
  oldest: 'sortOldest',
  title: 'sortTitle',
};

function toSortKey(value: string): SortKey {
  return SORTS.find((sort) => sort === value) ?? 'newest';
}

interface ToolbarProps {
  view: ViewState;
  counts: Record<Filter, number>;
  refreshing: boolean;
  searchRef: RefObject<HTMLInputElement | null>;
  onChange: (patch: Partial<ViewState>) => void;
  onRefresh: () => void;
}

export function Toolbar({ view, counts, refreshing, searchRef, onChange, onRefresh }: ToolbarProps) {
  const { t } = useI18n();

  return (
    <div className="toolbar">
      <div className="segmented" role="group" aria-label={t('filterAll')}>
        {FILTERS.map((filter) => (
          <button
            key={filter}
            type="button"
            className={`segmented__item${view.filter === filter ? ' is-active' : ''}`}
            aria-pressed={view.filter === filter}
            onClick={() => onChange({ filter })}
          >
            {t(FILTER_LABEL[filter])}
            <span className="segmented__count">{counts[filter]}</span>
          </button>
        ))}
      </div>

      <div className="toolbar__tools">
        <div className="search">
          <Icon name="search" size={16} className="search__icon" />
          <input
            ref={searchRef}
            type="search"
            className="search__input"
            value={view.query}
            placeholder={t('searchPlaceholder')}
            aria-label={t('searchPlaceholder')}
            onChange={(event) => onChange({ query: event.target.value })}
          />
          {view.query.length > 0 && (
            <button
              type="button"
              className="search__clear"
              aria-label={t('clearSearch')}
              onClick={() => onChange({ query: '' })}
            >
              <Icon name="x" size={14} />
            </button>
          )}
        </div>

        <select
          className="select"
          value={view.sort}
          aria-label={t('sortLabel')}
          onChange={(event) => onChange({ sort: toSortKey(event.target.value) })}
        >
          {SORTS.map((sort) => (
            <option key={sort} value={sort}>
              {t(SORT_LABEL[sort])}
            </option>
          ))}
        </select>

        <button
          type="button"
          className="btn btn--ghost btn--icon"
          onClick={onRefresh}
          aria-label={t('refresh')}
          title={t('refresh')}
          disabled={refreshing}
        >
          <Icon name="refresh" size={17} className={refreshing ? 'spin' : undefined} />
        </button>
      </div>
    </div>
  );
}
