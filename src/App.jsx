import TopBar from './components/TopBar';
import BriefPanel from './components/BriefPanel';
import { useLivery } from './state/useLivery';

export default function App() {
  const { state, results, actions } = useLivery();
  return (
    <div className="app">
      <TopBar view={state.view} onViewChange={actions.setView} onExport={actions.openExport} exportDisabled />
      <div className="workbench">
        <section className="pane brief" aria-label="Brief">
          <BriefPanel brief={state.brief} primary={results.primary} actions={actions} />
        </section>
        <section className="pane palettes" aria-label="Palettes" />
        <section className="pane inspector" aria-label="Inspector" />
      </div>
    </div>
  );
}
