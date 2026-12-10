import { useEffect, useState } from 'react';
import TopBar from './components/TopBar';
import BriefPanel from './components/BriefPanel';
import PaletteGrid from './components/PaletteGrid';
import Inspector from './components/Inspector';
import { useLivery } from './state/useLivery';
import { PAIRING_BY_ID, loadPairing, onFontError } from './lib/fonts';

const TYPING = 'input, textarea, select, button, [contenteditable=""], [contenteditable="true"]';

export default function App() {
  const { state, results, palettes, selected, actions } = useLivery();
  const [fontsOffline, setFontsOffline] = useState(false);
  const pairingFor = (p) => PAIRING_BY_ID[state.fontOverrides[p.id] || p.pairing] || PAIRING_BY_ID['inter-inter'];

  useEffect(() => onFontError(() => setFontsOffline(true)), []);
  useEffect(() => { palettes.forEach((p) => loadPairing(pairingFor(p))); });

  useEffect(() => {
    const onKey = (e) => {
      if (e.key !== ' ' || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.target instanceof Element && e.target.closest(TYPING)) return;
      e.preventDefault();
      actions.regenerate();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  return (
    <div className="app">
      <TopBar view={state.view} onViewChange={actions.setView} onExport={actions.openExport} exportDisabled={!selected} />
      <div className="workbench">
        <section className="pane brief" aria-label="Brief">
          <BriefPanel brief={state.brief} primary={results.primary} actions={actions} />
        </section>
        <section className="pane palettes" aria-label="Palettes">
          <PaletteGrid tab={state.tab} palettes={palettes} selectedId={selected?.id} pairingFor={pairingFor}
            sampleCopy={state.sampleCopy} surface={state.surface} actions={actions} />
        </section>
        <section className="pane inspector" aria-label="Inspector">
          {selected ? (
            <Inspector palette={selected} pairingId={pairingFor(selected).id} sampleCopy={state.sampleCopy}
              surface={state.surface} fontsOffline={fontsOffline} actions={actions} />
          ) : fontsOffline && <p className="note offline">Fonts offline — showing system fallback</p>}
        </section>
      </div>
    </div>
  );
}
