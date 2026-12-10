import { useState } from 'react';
import TopBar from './components/TopBar';

export default function App() {
  const [view, setView] = useState('generate');
  return (
    <div className="app">
      <TopBar view={view} onViewChange={setView} onExport={() => {}} exportDisabled />
      <div className="workbench">
        <section className="pane brief" aria-label="Brief" />
        <section className="pane palettes" aria-label="Palettes" />
        <section className="pane inspector" aria-label="Inspector" />
      </div>
    </div>
  );
}
