import PaletteCard from './PaletteCard';

const TABS = [['directions', 'Directions'], ['harmonies', 'Harmonies']];

export default function PaletteGrid({ tab, palettes, selectedId, pairingFor, sampleCopy, surface, canLock = true, actions }) {
  return (
    <>
      <div className="grid-bar">
        <div className="seg" role="tablist" aria-label="Palette type">
          {TABS.map(([id, label]) => (
            <button key={id} type="button" role="tab" aria-selected={tab === id} className={tab === id ? 'active' : ''}
              onClick={() => actions.setTab(id)}>{label}</button>
          ))}
        </div>
        <span className="spacer" />
        <button type="button" className="btn" onClick={actions.regenerate}>Regenerate <kbd>space</kbd></button>
      </div>
      <div className="grid" role="tabpanel">
        {palettes.map((p) => (
          <PaletteCard key={p.id} palette={p} selected={p.id === selectedId} pairing={pairingFor(p)}
            sampleCopy={sampleCopy} surface={surface} onSelect={actions.select}
            onShuffle={actions.shuffleCard} onLock={actions.lockFromSwatch} canLock={canLock} />
        ))}
      </div>
    </>
  );
}
