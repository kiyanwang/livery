import { contrastRatio } from '../lib/color';
import { ROLES } from '../lib/generate';

const LABELS = { primary: 'Pri', secondary: 'Sec', accent: 'Acc', dark: 'Dark', light: 'Light' };
const level = (ratio, aa, aaa) => (ratio >= aaa ? 'AAA' : ratio >= aa ? 'AA' : 'fail');

export function contrastBadge(ratio) {
  if (ratio >= 7) return 'AAA';
  if (ratio >= 4.5) return 'AA';
  if (ratio >= 3) return 'AA Large';
  return 'Fail';
}

export default function ContrastGrid({ colors }) {
  return (
    <table className="contrast">
      <thead>
        <tr>
          <th scope="col"><span className="sr-only">Text on background</span></th>
          {ROLES.map((bg) => (
            <th key={bg} scope="col"><span className="dot" style={{ background: colors[bg] }} />{LABELS[bg]}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {ROLES.map((fg) => (
          <tr key={fg}>
            <th scope="row"><span className="dot" style={{ background: colors[fg] }} />{LABELS[fg]}</th>
            {ROLES.map((bg) => {
              if (fg === bg) return <td key={bg} className="blank" />;
              const ratio = contrastRatio(colors[fg], colors[bg]);
              const badge = contrastBadge(ratio);
              const title = `${ratio.toFixed(1)}:1, normal text ${level(ratio, 4.5, 7)}, large text ${level(ratio, 3, 4.5)}`;
              return (
                <td key={bg} data-testid={`contrast-${fg}-on-${bg}`} title={title}
                  className={`badge-${badge.replace(' ', '-').toLowerCase()}`}>
                  <span className="ratio">{ratio.toFixed(1)}</span>
                  <span className="lvl">{badge}</span>
                </td>
              );
            })}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
