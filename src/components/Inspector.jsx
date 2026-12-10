import ContrastGrid from './ContrastGrid';
import TintScales from './TintScales';
import Specimen from './Specimen';
import { PAIRINGS, PAIRING_BY_ID } from '../lib/fonts';

export default function Inspector({ palette, pairingId, sampleCopy, surface, fontsOffline, canSave = true, preview = false, actions }) {
  return (
    <>
      <div className="section insp-title">
        <h2 className="section-h">Selected</h2>
        <div className="insp-name">{palette.name}</div>
        <div className="insp-actions">
          {canSave && <button type="button" className="btn" onClick={() => actions.savePalette(palette)}>Save</button>}
          <button type="button" className="btn" onClick={actions.openExport}>Export…</button>
        </div>
      </div>
      {preview && (
        <div className="section insp-preview">
          {palette.description && <p className="description">{palette.description}</p>}
          <Specimen colors={palette.colors} pairing={PAIRING_BY_ID[pairingId] || PAIRING_BY_ID['inter-inter']}
            sampleCopy={sampleCopy} surface={surface} />
        </div>
      )}
      <div className="section">
        <h2 className="section-h">Font pairing</h2>
        <select className="field-input" aria-label="Font pairing" value={pairingId}
          onChange={(e) => actions.setFont(palette.id, e.target.value)}>
          {PAIRINGS.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}
        </select>
        {fontsOffline && <p className="note">Fonts offline — showing system fallback</p>}
      </div>
      <div className="section">
        <h2 className="section-h">Sample copy</h2>
        <input className="field-input" aria-label="Sample heading" value={sampleCopy.heading}
          onChange={(e) => actions.setSampleCopy({ heading: e.target.value })} />
        <textarea className="field-input area" aria-label="Sample paragraph" rows={3} value={sampleCopy.body}
          onChange={(e) => actions.setSampleCopy({ body: e.target.value })} />
      </div>
      <div className="section">
        <h2 className="section-h">Surface</h2>
        <div className="seg" role="group" aria-label="Surface">
          {[['light', 'Light'], ['dark', 'Dark']].map(([id, label]) => (
            <button key={id} type="button" className={surface === id ? 'active' : ''} aria-pressed={surface === id}
              onClick={() => actions.setSurface(id)}>{label}</button>
          ))}
        </div>
      </div>
      <div className="section">
        <h2 className="section-h">Contrast · text on background</h2>
        <ContrastGrid colors={palette.colors} />
      </div>
      <div className="section">
        <h2 className="section-h">Tints · 50–900</h2>
        <TintScales colors={palette.colors} />
      </div>
    </>
  );
}
