

import { ArrowDownToLine } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { ReactElement } from 'react';
import type { FileTransferDropZoneProps } from '../types/fileTransferTypes';

export function FileTransferDropZone({
  dropZoneRef,
  active,
}: FileTransferDropZoneProps): ReactElement {
  const { t } = useTranslation();

  return (
    <div
      className="file-transfer-drop-zone"
      data-drag-active={active}
      data-file-transfer-dismiss=""
      ref={dropZoneRef}
    >
      <ArrowDownToLine className="file-transfer-drop-icon" aria-hidden="true" />
      <div className="file-transfer-drop-copy">
        <p className="file-transfer-drop-hint">{t('fileTransfer.dropHint')}</p>
        <p className="file-transfer-empty-label">{t('fileTransfer.empty')}</p>
      </div>
    </div>
  );
}
