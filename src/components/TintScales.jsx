import { tintScale, STEPS } from '../lib/tints';
import { contrastRatio } from '../lib/color';
import { ROLES } from '../lib/generate';
import { copyText } from '../lib/clipboard';

export default function TintScales({ colors }) {
  return (
    <div className="tints">
      {ROLES.map((role) => {
        const { scale, baseStep } = tintScale(colors[role]);
        return (
          <div key={role} className="tint-row">
            {STEPS.map((step) => {
              const hex = scale[step];
              const base = step === baseStep;
              const ink = contrastRatio(hex, '#000000') > contrastRatio(hex, '#FFFFFF') ? '#000' : '#fff';
              return (
                <button key={step} type="button" className={`tint${base ? ' base' : ''}`}
                  data-testid={base ? `tint-${role}-base` : `tint-${role}-${step}`}
                  style={{ background: hex, color: ink }} title={`${role} ${step} · ${hex}`}
                  aria-label={`Copy ${role} ${step} ${hex}`}
                  onClick={() => copyText(hex).catch(() => {})}>
                  <span>{step}</span>
                  {base && <span className="sr-only">{hex}</span>}
                </button>
              );
            })}
          </div>
        );
      })}
    </div>
  );
}
