import { useEffect, useState } from 'react';
import { contrastRatio } from '../lib/color';

const ROLE_LABELS = { primary: 'Primary', secondary: 'Secondary', accent: 'Accent', dark: 'Dark', light: 'Light' };

export default function Swatch({ hex, role, locked, onLock, canLock = true }) {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return undefined;
    const t = setTimeout(() => setCopied(false), 1200);
    return () => clearTimeout(t);
  }, [copied]);
  const ink = contrastRatio(hex, '#000000') > contrastRatio(hex, '#FFFFFF') ? '#000000' : '#FFFFFF';

  const copy = (e) => {
    e.stopPropagation();
    navigator.clipboard?.writeText(hex)?.catch?.(() => {});
    setCopied(true);
  };

  return (
    <div className="swatch" style={{ background: hex, color: ink }}>
      <button type="button" className="swatch-copy" aria-label={`Copy ${hex}`} onClick={copy}>
        <span className="role">{ROLE_LABELS[role]}</span>
        <span className="hex" data-testid="swatch-hex">{hex}</span>
        {copied && <span className="copied">Copied</span>}
      </button>
      {locked ? (
        <span className="swatch-lock on" role="img" aria-label={`${hex} is locked`}>●</span>
      ) : (
        <button type="button" className="swatch-lock" aria-label={`Lock ${hex}`} disabled={!canLock}
          title={canLock ? 'Lock this colour' : 'You can lock up to 3 colours'}
          onClick={(e) => { e.stopPropagation(); onLock(hex); }}>○</button>
      )}
    </div>
  );
}
