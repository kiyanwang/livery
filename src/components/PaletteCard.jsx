import Swatch from './Swatch';
import Specimen from './Specimen';
import { ROLES } from '../lib/generate';

export default function PaletteCard({ palette, selected, pairing, sampleCopy, surface, onSelect, onShuffle, onLock, canLock = true }) {
  return (
    // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-noninteractive-element-interactions
    <article className={`card${selected ? ' selected' : ''}`} data-testid="palette-card"
      aria-current={selected ? 'true' : undefined} onClick={() => onSelect(palette.id)}>
      <header className="card-h">
        <h3><button type="button" className="card-title" onClick={() => onSelect(palette.id)}>{palette.name}</button></h3>
        {palette.match !== null && <span className="match" title="How well this fits your brief">{palette.match}%</span>}
        <span className="spacer" />
        <button type="button" className="icon" aria-label={`Shuffle ${palette.name}`} title="Shuffle this palette"
          onClick={(e) => { e.stopPropagation(); onShuffle(palette.recipeId); }}>⟳</button>
      </header>
      <div className="swatches">
        {ROLES.map((role) => (
          <Swatch key={role} role={role} hex={palette.colors[role]} locked={palette.locked.includes(role)} onLock={onLock} canLock={canLock} />
        ))}
      </div>
      <p className="description" data-testid="description">{palette.description}</p>
      {palette.note && <p className="note">{palette.note}</p>}
      <Specimen colors={palette.colors} pairing={pairing} sampleCopy={sampleCopy} surface={surface} />
    </article>
  );
}
