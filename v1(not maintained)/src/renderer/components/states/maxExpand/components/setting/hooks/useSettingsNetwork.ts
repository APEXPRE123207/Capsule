

import { useMemo, useState } from 'react';
import {
  DEFAULT_NETWORK_TIMEOUT_MS,
  DEFAULT_STATIC_ASSET_NODE_FREE,
  type StaticAssetNode,
} from '../../../../../../store/utils/storage';

export function useSettingsNetwork() {

  const [networkTimeoutMs, setNetworkTimeoutMs] = useState<number>(DEFAULT_NETWORK_TIMEOUT_MS);
  const [customTimeoutInput, setCustomTimeoutInput] = useState<string>('');
  const [staticAssetNode, setStaticAssetNode] = useState<StaticAssetNode>(DEFAULT_STATIC_ASSET_NODE_FREE);
  const staticAssetNodeOptions = useMemo<Array<{ label: string; value: StaticAssetNode; proOnly?: boolean; }>>(() => ([
    { label: 'Cloudflare R2', value: 'r2' },
    { label: 'Tencent COS', value: 'cos', proOnly: true },
    { label: 'Aliyun OSS', value: 'oss', proOnly: true },
  ]), []);

  return {
    networkTimeoutMs,
    setNetworkTimeoutMs,
    customTimeoutInput,
    setCustomTimeoutInput,
    staticAssetNode,
    setStaticAssetNode,
    staticAssetNodeOptions,
  };
}
