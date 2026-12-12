import type { ApiError } from '../data/todoApi';
import type { MessageKey } from '../i18n/dictionaries';

type Translate = (key: MessageKey, vars?: Record<string, string | number>) => string;

export function apiErrorMessage(error: ApiError, t: Translate): string {
  switch (error.kind) {
    case 'config':
      return t('errorConfig');
    case 'network':
      return t('errorNetwork');
    case 'http':
      return `${t('errorHttp')} (${error.status ?? '?'})`;
    case 'parse':
      return t('errorParse');
  }
}
