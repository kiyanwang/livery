import Logo from './Logo';

export default function TopBar({ view, onViewChange, onExport, exportDisabled }) {
  return (
    <header className="topbar">
      <div className="brand">
        <Logo />
        <span className="name">livery</span>
        <span className="sub">brand palettes from one colour</span>
      </div>
      <div className="spacer" />
      <div className="seg" role="group" aria-label="View">
        <button type="button" className={view === 'generate' ? 'active' : ''} aria-pressed={view === 'generate'}
          onClick={() => onViewChange('generate')}>Generate</button>
        <button type="button" className={view === 'saved' ? 'active' : ''} aria-pressed={view === 'saved'}
          onClick={() => onViewChange('saved')}>Saved</button>
      </div>
      <div className="spacer" />
      <button type="button" className="btn primary" onClick={onExport} disabled={exportDisabled}>Export</button>
    </header>
  );
}
