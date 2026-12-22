

import { File, FolderSearch, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { type ReactElement } from 'react';
import { removeFileTransferItem } from '../../../../store/fileTransferStore';
import { useFileTransferItem } from '../hooks/useFileTransferItem';
import type { FileTransferItemCardProps } from '../types/fileTransferTypes';

export function FileTransferItemCard({ item }: FileTransferItemCardProps): ReactElement {
  const { t } = useTranslation();
  const { iconBase64, onIconError, onPointerDown, onPointerMove, onPointerUp } =
    useFileTransferItem(item.path);

  return (
    <li className="file-transfer-card">
      <div
        className="file-transfer-card-body"
        title={item.path}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
      >
        {iconBase64 ? (
          <img
            className="file-transfer-card-image"
            src={`data:image/png;base64,${iconBase64}`}
            alt=""
            draggable={false}
            onError={onIconError}
          />
        ) : (
          <span className="file-transfer-card-placeholder">
            <File className="file-transfer-card-icon" aria-hidden="true" />
          </span>
        )}
        <span className="file-transfer-card-name">{item.name}</span>
      </div>
      <div className="file-transfer-card-actions">
        <button
          className="file-transfer-card-action file-transfer-card-locate"
          type="button"
          title={t('fileTransfer.actions.locate')}
          aria-label={t('fileTransfer.actions.locate')}
          onClick={() => {
            window.api.openInExplorer(item.path).catch(() => { });
          }}
        >
          <FolderSearch className="file-transfer-action-icon" aria-hidden="true" />
        </button>
        <button
          className="file-transfer-card-action file-transfer-destructive"
          type="button"
          title={t('fileTransfer.actions.remove')}
          aria-label={t('fileTransfer.actions.remove')}
          onClick={() => removeFileTransferItem(item.path)}
        >
          <X className="file-transfer-action-icon" aria-hidden="true" />
        </button>
      </div>
    </li>
  );
}
