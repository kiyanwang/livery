export default function TagPicker({ title, options, selected, onToggle }) {
  return (
    <div className="section">
      <h2 className="section-h">{title}</h2>
      <div className="tags" role="group" aria-label={title}>
        {options.map((tag) => {
          const on = selected.includes(tag);
          return (
            <button key={tag} type="button" className={`tag${on ? ' on' : ''}`} aria-pressed={on} onClick={() => onToggle(tag)}>
              {tag}
            </button>
          );
        })}
      </div>
    </div>
  );
}
