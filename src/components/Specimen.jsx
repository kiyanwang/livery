import { contrastRatio, contrastBadge } from '../lib/color';
import { fontStack } from '../lib/fonts';

export default function Specimen({ colors, pairing, sampleCopy, surface }) {
  const bg = surface === 'dark' ? colors.dark : colors.light;
  const fg = surface === 'dark' ? colors.light : colors.dark;
  const heading = { fontFamily: fontStack(pairing.heading.family), color: fg };
  const body = { fontFamily: fontStack(pairing.body.family), color: fg };
  const checks = [
    ['Text', fg, bg],
    ['Button', buttonInk(colors), colors.primary],
    ['Card', inkOn(colors.secondary, colors), colors.secondary],
  ].map(([label, a, b]) => {
    const ratio = contrastRatio(a, b);
    return { label, ratio, badge: contrastBadge(ratio) };
  });
  return (
    <div className="specimen" style={{ background: bg }}>
      <div className="specimen-h" style={heading}>{sampleCopy.heading}</div>
      <p className="specimen-p" style={body}>{sampleCopy.body}</p>
      <div className="specimen-row">
        <span className="specimen-btn" style={{ ...body, background: colors.primary, color: buttonInk(colors) }}>Get started</span>
        <span className="specimen-btn outline" style={{ ...body, borderColor: fg }}>Learn more</span>
        <span className="specimen-card" style={{ ...body, background: colors.secondary, color: inkOn(colors.secondary, colors) }}>
          <strong style={{ fontFamily: heading.fontFamily }}>12k</strong> happy customers
          <i style={{ background: colors.accent }} />
        </span>
      </div>
      <div className="specimen-contrast" data-testid="specimen-contrast" style={{ color: fg }}>
        {checks.map((c) => (
          <span key={c.label} className={`chip-${c.badge.replace(' ', '-').toLowerCase()}`}
            title={`${c.label}: ${c.ratio.toFixed(1)}:1 contrast`}>
            {c.label} {c.ratio.toFixed(1)} <b>{c.badge}</b>
          </span>
        ))}
      </div>
    </div>
  );
}


function inkOn(hex, colors) {
  return contrastRatio(hex, colors.dark) >= contrastRatio(hex, colors.light) ? colors.dark : colors.light;
}
function buttonInk(colors) {
  return inkOn(colors.primary, colors);
}
