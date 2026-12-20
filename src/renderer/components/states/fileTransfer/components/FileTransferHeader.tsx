

import { Trash2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { type ReactElement } from 'react';
import { clearFileTransferItems } from '../../../../store/fileTransferStore';
import type { FileTransferHeaderProps } from '../types/fileTransferTypes';

export function FileTransferHeader({ count }: FileTransferHeaderProps): ReactElement {
  const { t } = useTranslation();

  return (
    <header className="file-transfer-header" data-file-transfer-dismiss="">
      <div className="file-transfer-heading">
        <h2 className="file-transfer-title">{t('fileTransfer.title')}</h2>
        <span className="file-transfer-count">
          {t('fileTransfer.count', { count })}
        </span>
      </div>
      {count > 0 && (
        <button
          className="file-transfer-clear file-transfer-destructive"
          type="button"
          onClick={clearFileTransferItems}
        >
          <Trash2 className="file-transfer-action-icon" aria-hidden="true" />
          {t('fileTransfer.actions.clear')}
        </button>
      )}
    </header>
  );
}
