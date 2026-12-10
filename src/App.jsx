import { useEffect, useRef, useState } from 'react';
import TopBar from './components/TopBar';
import BriefPanel from './components/BriefPanel';
import PaletteGrid from './components/PaletteGrid';
import Inspector from './components/Inspector';
import ExportModal from './components/ExportModal';
import SavedView from './components/SavedView';
import { useLivery } from './state/useLivery';
import { PAIRING_BY_ID, loadPairing, onFontError } from './lib/fonts';

// Space types into these, so it never regenerates there.
const TEXT_ENTRY = 'input:not([type=checkbox]):not([type=color]):not([type=button]):not([type=submit]), textarea, select, [contenteditable=""], [contenteditable="true"]';

export default function App() {
  const { state, results, palettes, selected, openSaved, actions } = useLivery();
  const [fontsOffline, setFontsOffline] = useState(false);
  const pointerFocus = useRef(false);
  const pairingFor = (p) => PAIRING_BY_ID[state.fontOverrides[p.id] || p.pairing] || PAIRING_BY_ID['inter-inter'];
  const savedView = state.view === 'saved';
  const target = savedView ? openSaved : selected;

  useEffect(() => onFontError(() => setFontsOffline(true)), []);
  useEffect(() => { palettes.forEach((p) => loadPairing(pairingFor(p))); });

  useEffect(() => {
    const onPointer = () => { pointerFocus.current = true; };
    window.addEventListener('pointerdown', onPointer, true);
    window.addEventListener('mousedown', onPointer, true);
    return () => {
      window.removeEventListener('pointerdown', onPointer, true);
      window.removeEventListener('mousedown', onPointer, true);
    };
  }, []);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key !== ' ') pointerFocus.current = false;
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'e') {
        e.preventDefault();
        if (target) actions.openExport();
        return;
      }
      if (e.key !== ' ' || e.metaKey || e.ctrlKey || e.altKey) return;
      if (state.exportOpen || savedView) return;
      const el = e.target instanceof Element ? e.target : null;
      if (el?.closest(TEXT_ENTRY)) return;
      // A button focused from the keyboard should still be pressed by space.
      // One focused by a mouse click shouldn't swallow the shortcut.
      const button = el?.closest('button, [role=button], [role=tab]');
      if (button && !pointerFocus.current) return;
      e.preventDefault();
      button?.blur();
      actions.regenerate();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  return (
    <div className="app">
      <TopBar view={state.view} onViewChange={actions.setView} onExport={actions.openExport} exportDisabled={!target} />
      <div className="workbench">
        <section className="pane brief" aria-label="Brief">
          <BriefPanel brief={state.brief} primary={results.primary} actions={actions} />
        </section>
        <section className="pane palettes" aria-label="Palettes">
          {savedView ? (
            <SavedView saved={state.saved} openId={openSaved?.id} actions={actions} />
          ) : (
            <PaletteGrid tab={state.tab} palettes={palettes} selectedId={selected?.id} pairingFor={pairingFor}
              sampleCopy={state.sampleCopy} surface={state.surface} canLock={state.brief.locks.length < 3}
              actions={actions} />
          )}
        </section>
        <section className="pane inspector" aria-label="Inspector">
          {target ? (
            <Inspector palette={target} pairingId={pairingFor(target).id} sampleCopy={state.sampleCopy}
              surface={state.surface} fontsOffline={fontsOffline} canSave={!savedView} preview={savedView}
              actions={{ ...actions, savePalette: (p) => actions.savePalette(p, pairingFor(p).id) }} />
          ) : fontsOffline && <p className="note offline">Fonts offline — showing system fallback</p>}
        </section>
      </div>
      {state.exportOpen && target && (
        <ExportModal palette={target} onClose={actions.closeExport}
          fonts={{ heading: pairingFor(target).heading.family, body: pairingFor(target).body.family }} />
      )}
    </div>
  );
}
