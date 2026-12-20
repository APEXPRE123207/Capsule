

import type { ReactElement } from 'react';
import type { UrlFavoritesStatusProps } from '../types/urlFavoritesTypes';

export function UrlFavoritesStatus({ message }: UrlFavoritesStatusProps): ReactElement | null {
  if (!message) return null;
  return <div className="url-favorites-status">{message}</div>;
}
