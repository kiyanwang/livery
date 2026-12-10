import { ROLES } from '../lib/generate';

export default function SavedView({ saved, openId, actions }) {
  if (!saved.length) {
    return <p className="empty">Nothing saved yet. Press Save on any palette.</p>;
  }
  return (
    <div className="grid saved">
      {saved.map((s) => (
        <article key={s.id} className={`card${s.id === openId ? ' selected' : ''}`} data-testid="saved-card"
          aria-current={s.id === openId ? 'true' : undefined}>
          <div className="swatches small">
            {ROLES.map((r) => (
              <div key={r} className="swatch" style={{ background: s.colors[r] }}>
                <span className="hex" data-testid="swatch-hex">{s.colors[r]}</span>
              </div>
            ))}
          </div>
          <input className="field-input name" aria-label="Palette name" value={s.name}
            onChange={(e) => actions.renameSaved(s.id, e.target.value)} />
          <div className="saved-meta">Saved {new Date(s.savedAt).toLocaleDateString()}</div>
          <div className="saved-actions">
            <button type="button" className="btn small" onClick={() => actions.openSaved(s.id)}>Open</button>
            <button type="button" className="btn small" onClick={() => actions.useSavedBrief(s.id)}>Use brief</button>
            <button type="button" className="btn small" onClick={() => { actions.openSaved(s.id); actions.openExport(); }}>Export</button>
            <span className="spacer" />
            <button type="button" className="btn small" aria-label={`Delete ${s.name}`} onClick={() => actions.deleteSaved(s.id)}>Delete</button>
          </div>
        </article>
      ))}
    </div>
  );
}
