import { useCallback, useEffect, useState } from 'react';
import { DEFAULT_VIEW, FILTERS, SORTS, type ViewState } from '../domain/filters';

function readViewFromUrl(): ViewState {
  try {
    const params = new URLSearchParams(window.location.search);
    const filter = params.get('f');
    const sort = params.get('s');
    return {
      filter: FILTERS.find((value) => value === filter) ?? DEFAULT_VIEW.filter,
      sort: SORTS.find((value) => value === sort) ?? DEFAULT_VIEW.sort,
      query: params.get('q') ?? '',
    };
  } catch {
    return DEFAULT_VIEW;
  }
}

function writeViewToUrl(view: ViewState): void {
  try {
    const params = new URLSearchParams(window.location.search);
    if (view.filter === DEFAULT_VIEW.filter) params.delete('f');
    else params.set('f', view.filter);
    if (view.sort === DEFAULT_VIEW.sort) params.delete('s');
    else params.set('s', view.sort);
    if (view.query.length === 0) params.delete('q');
    else params.set('q', view.query);
    const search = params.toString();
    window.history.replaceState(null, '', `${window.location.pathname}${search.length > 0 ? `?${search}` : ''}`);
  } catch {
    // history is unavailable in some embedded contexts; the in-memory state still works
  }
}

/** Filter, search and sort live in the URL so a view can be linked or reloaded. */
export function useViewState(): [ViewState, (patch: Partial<ViewState>) => void] {
  const [view, setView] = useState<ViewState>(readViewFromUrl);

  useEffect(() => {
    writeViewToUrl(view);
  }, [view]);

  const update = useCallback((patch: Partial<ViewState>) => {
    setView((current) => ({ ...current, ...patch }));
  }, []);

  return [view, update];
}
