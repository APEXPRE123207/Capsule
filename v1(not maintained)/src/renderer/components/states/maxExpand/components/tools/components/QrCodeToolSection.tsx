/*
 * Capsule - Dynamic Island for Windows.
 */

/**
 * @file QrCodeToolSection.tsx
 * @description Toolbox QR Code generator with templates, color/size/ECC controls, clipboard copy, and PNG/SVG export.
 */

import { useCallback, useRef, useState, type ReactElement } from 'react';
import { QRCodeCanvas, QRCodeSVG } from 'qrcode.react';

type ErrorLevel = 'L' | 'M' | 'Q' | 'H';
type QrTemplate = 'text' | 'wifi' | 'email';

const ECC_LEVELS: ReadonlyArray<{ value: ErrorLevel; label: string }> = [
  { value: 'L', label: 'L (7%)' },
  { value: 'M', label: 'M (15%)' },
  { value: 'Q', label: 'Q (25%)' },
  { value: 'H', label: 'H (30%)' },
];

export function QrCodeToolSection(): ReactElement {
  const [template, setTemplate] = useState<QrTemplate>('text');
  const [text, setText] = useState('https://github.com/APEXPRE123207/Capsule');
  const [wifiSsid, setWifiSsid] = useState('');
  const [wifiPass, setWifiPass] = useState('');
  const [wifiAuth, setWifiAuth] = useState<'WPA' | 'WEP' | 'nopass'>('WPA');
  const [emailTo, setEmailTo] = useState('');
  const [emailSubject, setEmailSubject] = useState('');
  const [size, setSize] = useState(220);
  const [level, setLevel] = useState<ErrorLevel>('M');
  const [fgColor, setFgColor] = useState('#111827');
  const [bgColor, setBgColor] = useState('#ffffff');
  const [status, setStatus] = useState('');

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);

  const escapeWifi = (v: string): string => v.replace(/([\\;,:"])/g, '\\$1');
  const qrValue = template === 'wifi'
    ? `WIFI:T:${wifiAuth};S:${escapeWifi(wifiSsid)};P:${wifiAuth === 'nopass' ? '' : escapeWifi(wifiPass)};;`
    : template === 'email'
      ? `mailto:${emailTo.trim()}${emailSubject.trim() ? `?subject=${encodeURIComponent(emailSubject.trim())}` : ''}`
      : text;

  const hasContent = qrValue.trim().length > 0 && !(template === 'wifi' && !wifiSsid.trim()) && !(template === 'email' && !emailTo.trim());

  const flashStatus = useCallback((msg: string): void => {
    setStatus(msg);
    window.setTimeout(() => setStatus((cur) => (cur === msg ? '' : cur)), 2200);
  }, []);

  const handlePaste = useCallback(async (): Promise<void> => {
    try {
      const clip = await navigator.clipboard.readText();
      if (clip) {
        setTemplate('text');
        setText(clip);
        flashStatus('Pasted from clipboard');
      }
    } catch {
      flashStatus('Clipboard unavailable');
    }
  }, [flashStatus]);

  const handleCopyPng = useCallback(async (): Promise<void> => {
    const canvas = canvasRef.current;
    if (!canvas || !hasContent) return;
    try {
      const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
      if (!blob) throw new Error('toBlob failed');
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
      flashStatus('Copied PNG to clipboard');
    } catch {
      flashStatus('Copy failed — try Download PNG');
    }
  }, [hasContent, flashStatus]);

  const handleDownloadPng = useCallback((): void => {
    const canvas = canvasRef.current;
    if (!canvas || !hasContent) return;
    const url = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = `capsule-qr-${Date.now()}.png`;
    a.click();
    flashStatus('Downloaded PNG');
  }, [hasContent, flashStatus]);

  const handleDownloadSvg = useCallback((): void => {
    const svg = svgRef.current;
    if (!svg || !hasContent) return;
    const serialized = new XMLSerializer().serializeToString(svg);
    const blob = new Blob([serialized], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `capsule-qr-${Date.now()}.svg`;
    a.click();
    URL.revokeObjectURL(url);
    flashStatus('Downloaded SVG');
  }, [hasContent, flashStatus]);

  return (
    <div className="settings-cards">
      <div className="settings-card">
        <div className="settings-card-header">
          <div className="settings-card-title">QR Code Generator</div>
          <div className="settings-card-subtitle">Generate scannable QR codes offline for links, text, Wi-Fi, or email.</div>
        </div>

        <div className="settings-lyrics-source-options" style={{ marginBottom: 10 }}>
          {([
            { value: 'text', label: 'Text / URL' },
            { value: 'wifi', label: 'Wi-Fi' },
            { value: 'email', label: 'Email' },
          ] as ReadonlyArray<{ value: QrTemplate; label: string }>).map((opt) => (
            <button
              key={opt.value}
              type="button"
              className={`settings-lyrics-source-btn ${template === opt.value ? 'active' : ''}`}
              onClick={() => setTemplate(opt.value)}
            >
              {opt.label}
            </button>
          ))}
          <button
            type="button"
            className="settings-lyrics-source-btn"
            onClick={() => { handlePaste().catch(() => {}); }}
          >
            Paste Clipboard
          </button>
        </div>

        {template === 'text' && (
          <textarea
            className="settings-whitelist-input"
            rows={3}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Enter URL or text to encode..."
            style={{ width: '100%', resize: 'vertical', padding: '8px 10px', borderRadius: 8 }}
          />
        )}

        {template === 'wifi' && (
          <div style={{ display: 'grid', gap: 8 }}>
            <input
              className="settings-whitelist-input"
              type="text"
              value={wifiSsid}
              onChange={(e) => setWifiSsid(e.target.value)}
              placeholder="Wi-Fi Network Name (SSID)"
            />
            <input
              className="settings-whitelist-input"
              type="text"
              value={wifiPass}
              disabled={wifiAuth === 'nopass'}
              onChange={(e) => setWifiPass(e.target.value)}
              placeholder={wifiAuth === 'nopass' ? 'No password' : 'Password'}
            />
            <div className="settings-lyrics-source-options">
              {(['WPA', 'WEP', 'nopass'] as const).map((auth) => (
                <button
                  key={auth}
                  type="button"
                  className={`settings-lyrics-source-btn ${wifiAuth === auth ? 'active' : ''}`}
                  onClick={() => setWifiAuth(auth)}
                >
                  {auth === 'nopass' ? 'Open' : auth}
                </button>
              ))}
            </div>
          </div>
        )}

        {template === 'email' && (
          <div style={{ display: 'grid', gap: 8 }}>
            <input
              className="settings-whitelist-input"
              type="email"
              value={emailTo}
              onChange={(e) => setEmailTo(e.target.value)}
              placeholder="Recipient email address"
            />
            <input
              className="settings-whitelist-input"
              type="text"
              value={emailSubject}
              onChange={(e) => setEmailSubject(e.target.value)}
              placeholder="Subject (optional)"
            />
          </div>
        )}
      </div>

      <div className="settings-card">
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 18, alignItems: 'center', justifyContent: 'space-between' }}>
          <div
            style={{
              padding: 12,
              borderRadius: 12,
              background: hasContent ? bgColor : 'rgba(255,255,255,0.06)',
              border: '1px solid rgba(255,255,255,0.14)',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              minWidth: 160,
              minHeight: 160,
            }}
          >
            {hasContent ? (
              <>
                <QRCodeSVG
                  ref={svgRef}
                  value={qrValue}
                  size={Math.min(size, 220)}
                  level={level}
                  fgColor={fgColor}
                  bgColor={bgColor}
                  marginSize={2}
                />
                <div style={{ position: 'absolute', left: -99999, top: -99999, pointerEvents: 'none' }} aria-hidden="true">
                  <QRCodeCanvas
                    ref={canvasRef}
                    value={qrValue}
                    size={size}
                    level={level}
                    fgColor={fgColor}
                    bgColor={bgColor}
                    marginSize={2}
                  />
                </div>
              </>
            ) : (
              <span className="settings-music-hint">Enter content above to generate a QR code.</span>
            )}
          </div>

          <div style={{ flex: '1 1 200px', display: 'grid', gap: 10 }}>
            <div>
              <div className="settings-card-subgroup-title">Error Correction</div>
              <div className="settings-lyrics-source-options" style={{ marginTop: 4 }}>
                {ECC_LEVELS.map((ecc) => (
                  <button
                    key={ecc.value}
                    type="button"
                    className={`settings-lyrics-source-btn ${level === ecc.value ? 'active' : ''}`}
                    onClick={() => setLevel(ecc.value)}
                  >
                    {ecc.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="settings-card-subgroup-title">Export Size: {size}px</div>
              <input
                type="range"
                min={160}
                max={512}
                step={16}
                value={size}
                onChange={(e) => setSize(Number(e.target.value))}
                style={{ width: '100%' }}
              />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
              <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12 }}>
                Foreground
                <input type="color" value={fgColor} onChange={(e) => setFgColor(e.target.value)} />
              </label>
              <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12 }}>
                Background
                <input type="color" value={bgColor} onChange={(e) => setBgColor(e.target.value)} />
              </label>
              <button
                type="button"
                className="settings-lyrics-source-btn"
                onClick={() => { setFgColor('#111827'); setBgColor('#ffffff'); }}
              >
                Reset
              </button>
            </div>

            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
              <button type="button" className="settings-lyrics-source-btn active" disabled={!hasContent} onClick={() => { handleCopyPng().catch(() => {}); }}>
                Copy PNG
              </button>
              <button type="button" className="settings-lyrics-source-btn" disabled={!hasContent} onClick={handleDownloadPng}>
                Download PNG
              </button>
              <button type="button" className="settings-lyrics-source-btn" disabled={!hasContent} onClick={handleDownloadSvg}>
                Download SVG
              </button>
              {status && <span className="settings-music-hint" style={{ marginLeft: 4 }}>{status}</span>}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
