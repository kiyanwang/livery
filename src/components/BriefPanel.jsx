import { useState } from 'react';
import LockList from './LockList';
import TagPicker from './TagPicker';
import { MOODS, AUDIENCES } from '../lib/tags';
import { normalizeHex } from '../lib/color';

export default function BriefPanel({ brief, primary, actions }) {
  const [value, setValue] = useState('');
  const [error, setError] = useState(null);
  const pickerValue = (normalizeHex(value) || brief.locks[0] || primary || '#000000').toLowerCase();

  const add = (e) => {
    e.preventDefault();
    const err = actions.addLock(value);
    setError(err);
    if (!err) setValue('');
  };

  return (
    <>
      <div className="section">
        <h2 className="section-h">Locked colours</h2>
        <LockList locks={brief.locks} onRemove={actions.removeLock} onMove={actions.moveLock} />
        {!brief.locks.length && (
          <div className="lock random">
            <span className="chip" style={{ background: primary }} />
            <span className="hex">{primary}</span>
            <span className="badge">Random</span>
            <span className="spacer" />
            <button type="button" className="btn small" onClick={() => actions.addLock(primary)}>Lock it</button>
          </div>
        )}
        <form className="add-lock" onSubmit={add}>
          <input type="color" aria-label="Pick colour" value={pickerValue}
            onChange={(e) => { setValue(e.target.value.toUpperCase()); setError(null); }} />
          <input type="text" aria-label="Hex colour" placeholder="#FC7112" value={value} spellCheck={false}
            onChange={(e) => { setValue(e.target.value); setError(null); }} />
          <button type="submit" className="btn small">Add</button>
        </form>
        {error && <p className="error" role="alert">{error}</p>}
        <button type="button" className="btn wide" onClick={actions.randomize}>Random</button>
      </div>
      <TagPicker title="Mood" options={MOODS} selected={brief.moods} onToggle={actions.toggleMood} />
      <TagPicker title="Audience" options={AUDIENCES} selected={brief.audiences} onToggle={actions.toggleAudience} />
    </>
  );
}
