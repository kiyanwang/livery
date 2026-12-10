import { useEffect, useState } from 'react';
import { toCss, toTailwindV4, toTailwindV3, toDesignTokens } from '../lib/exporters';
import { copyText } from '../lib/clipboard';

const FORMATS = [
  { id: 'css', label: 'CSS', ext: 'css' },
  { id: 'tw4', label: 'Tailwind v4', ext: 'tailwind.css' },
  { id: 'tw3', label: 'Tailwind v3', ext: 'tailwind.config.js' },
  { id: 'tokens', label: 'Design tokens', ext: 'tokens.json' },
];
const slug = (name) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'palette';

export default function ExportModal({ palette, fonts, onClose }) {
  const [format, setFormat] = useState('css');
  const [tints, setTints] = useState(true);
  const [copyStatus, setCopyStatus] = useState(null);

  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const output = {
    css: () => toCss(palette, fonts, { tints }),
    tw4: () => toTailwindV4(palette, fonts),
    tw3: () => toTailwindV3(palette, fonts),
    tokens: () => toDesignTokens(palette, fonts),
  }[format]();
  const current = FORMATS.find((f) => f.id === format);

  const copy = () => {
    copyText(output).then(() => setCopyStatus('Copied'), () => setCopyStatus('Copy failed'));
    setTimeout(() => setCopyStatus(null), 1500);
  };
  const download = () => {
    const url = URL.createObjectURL(new Blob([output], { type: 'text/plain' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `livery-${slug(palette.name)}.${current.ext}`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 0);
  };

  return (
    <div className="modal-backdrop">
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby="export-title">
        <header className="modal-h">
          <h2 id="export-title">Export · {palette.name}</h2>
          <span className="spacer" />
          <button type="button" className="icon" aria-label="Close" onClick={onClose}>×</button>
        </header>
        <div className="modal-bar">
          <div className="seg" role="tablist" aria-label="Format">
            {FORMATS.map((f) => (
              <button key={f.id} type="button" role="tab" aria-selected={format === f.id}
                className={format === f.id ? 'active' : ''} onClick={() => setFormat(f.id)}>{f.label}</button>
            ))}
          </div>
          {format === 'css' && (
            <label className="check">
              <input type="checkbox" checked={tints} onChange={(e) => setTints(e.target.checked)} /> Include tints
            </label>
          )}
        </div>
        <pre className="code" data-testid="export-output">{output}</pre>
        <footer className="modal-f">
          <span className="hint">Fonts: {fonts.heading} / {fonts.body} (Google Fonts)</span>
          <span className="spacer" />
          <button type="button" className="btn" onClick={download}>Download</button>
          <button type="button" className="btn primary" onClick={copy}>{copyStatus || 'Copy'}</button>
        </footer>
      </div>
    </div>
  );
}
