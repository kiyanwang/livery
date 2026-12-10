export default function LockList({ locks, onRemove, onMove }) {
  if (!locks.length) return null;
  return (
    <ul className="locks">
      {locks.map((hex, i) => (
        <li key={hex} className="lock" data-testid="lock">
          <span className="chip" style={{ background: hex }} />
          <span className="hex">{hex}</span>
          {i === 0 && <span className="badge">Primary</span>}
          <span className="spacer" />
          <button type="button" className="icon" aria-label={`Move ${hex} up`} disabled={i === 0} onClick={() => onMove(i, i - 1)}>↑</button>
          <button type="button" className="icon" aria-label={`Move ${hex} down`} disabled={i === locks.length - 1} onClick={() => onMove(i, i + 1)}>↓</button>
          <button type="button" className="icon" aria-label={`Remove ${hex}`} onClick={() => onRemove(i)}>×</button>
        </li>
      ))}
    </ul>
  );
}
