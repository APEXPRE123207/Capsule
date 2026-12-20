

import { ArrowDownToLine } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { type ReactElement } from 'react';
import { FileTransferItemCard } from './FileTransferItemCard';
import type { FileTransferListProps } from '../types/fileTransferTypes';

export function FileTransferList({ items }: FileTransferListProps): ReactElement {
  const { t } = useTranslation();

  return (
    <>
      <ul className="file-transfer-grid" data-file-transfer-dismiss="">
        {items.map((item) => <FileTransferItemCard key={item.path} item={item} />)}
      </ul>
      <div className="file-transfer-footer" data-file-transfer-dismiss="">
        <ArrowDownToLine className="file-transfer-action-icon" aria-hidden="true" />
        <span>{t('fileTransfer.dropHint')}</span>
      </div>
    </>
  );
}
