

import { DownloadToolSection } from '../../tools/components/DownloadToolSection';
import { EncodingServiceToolSection } from '../../tools/components/EncodingServiceToolSection';
import { FileCompressionToolSection } from '../../tools/components/FileCompressionToolSection';
import { FileServiceToolSection } from '../../tools/components/FileServiceToolSection';
import { NetworkServiceToolSection } from '../../tools/components/NetworkServiceToolSection';
import { QrCodeToolSection } from '../../tools/components/QrCodeToolSection';
import { SoftwareToolSection } from '../../tools/components/SoftwareToolSection';
import { FormatFactoryToolSection } from '../../tools/components/FormatFactoryToolSection';
import { TranslateToolSection } from '../../tools/components/TranslateToolSection';
import { TOOLBOX_SIDEBAR_ITEMS } from '../config/toolboxSidebarConfig';
import { ToolboxIndex } from './ToolboxIndex';
import type { ReactElement } from 'react';
import type { ToolboxPanelProps } from '../types';

export function ToolboxPanel({ t, navigation, onSoftwareFeedbackNavigate }: ToolboxPanelProps): ReactElement {
  const {
    activeSidebar, downloadPage, setDownloadPage, fileCompressionPage, setFileCompressionPage,
    formatFactoryPage, setFormatFactoryPage,
  } = navigation;
  const downloadPageLabel = activeSidebar === 'download'
    ? t(`maxExpand.toolbox.download.pages.${downloadPage}`, {
      defaultValue: downloadPage === 'history'
        ? t('maxExpand.toolbox.download.tasks.title')
        : t('maxExpand.toolbox.download.title'),
    })
    : '';
  const fileCompressionPageLabel = activeSidebar === 'fileCompression'
    ? t(`maxExpand.toolbox.fileCompression.pages.${fileCompressionPage}`)
    : '';
  const formatFactoryPageLabel = activeSidebar === 'formatFactory'
    ? t(`maxExpand.toolbox.formatFactory.pages.${formatFactoryPage}`)
    : '';
  const activeSidebarItem = TOOLBOX_SIDEBAR_ITEMS.find((item) => item.key === activeSidebar);
  return (
    <div className="max-expand-settings-panel settings-scrollbar-thin">
      {activeSidebar !== 'index' && (
        <div className="max-expand-settings-title toolbox-panel-title settings-app-title-line">
          <span>{activeSidebarItem ? t(activeSidebarItem.labelKey) : ''}</span>
          {activeSidebar === 'download' && downloadPageLabel && (
            <span className="settings-app-title-sub">- {downloadPageLabel}</span>
          )}
          {activeSidebar === 'fileCompression' && fileCompressionPageLabel && (
            <span className="settings-app-title-sub">- {fileCompressionPageLabel}</span>
          )}
          {activeSidebar === 'formatFactory' && formatFactoryPageLabel && (
            <span className="settings-app-title-sub">- {formatFactoryPageLabel}</span>
          )}
        </div>
      )}
      {activeSidebar === 'index' && <ToolboxIndex t={t} navigation={navigation} />}
      {activeSidebar === 'qrCode' && <QrCodeToolSection />}
      {activeSidebar === 'download' && (
        <DownloadToolSection
          downloadPage={downloadPage}
          setDownloadPage={setDownloadPage}
        />
      )}
      {activeSidebar === 'translate' && <TranslateToolSection />}
      {activeSidebar === 'software' && (
        <SoftwareToolSection onFeedbackNavigate={onSoftwareFeedbackNavigate} />
      )}
      {activeSidebar === 'fileService' && <FileServiceToolSection />}
      {activeSidebar === 'encodingService' && <EncodingServiceToolSection />}
      {activeSidebar === 'networkService' && <NetworkServiceToolSection />}
      {activeSidebar === 'fileCompression' && (
        <FileCompressionToolSection
          fileCompressionPage={fileCompressionPage}
          setFileCompressionPage={setFileCompressionPage}
        />
      )}
      {activeSidebar === 'formatFactory' && (
        <FormatFactoryToolSection
          formatFactoryPage={formatFactoryPage}
          setFormatFactoryPage={setFormatFactoryPage}
        />
      )}
    </div>
  );
}
