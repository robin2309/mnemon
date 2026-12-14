import { useEffect, useRef } from 'react';

export default function Filters({ categories, filter, onFilterChange, search, onSearchChange }) {
  const chipsRef = useRef(null);
  const chips = [{ key: 'all', label: 'Tout' }, ...categories];

  // On phones the chips are one row that scrolls sideways: keep the active one in view.
  useEffect(() => {
    const row = chipsRef.current;
    const active = row?.querySelector('[aria-pressed="true"]');
    if (!row || !active || row.scrollWidth <= row.clientWidth) return;
    const left = active.offsetLeft; // .chips-scroll is positioned, so this is relative to the row
    if (left < row.scrollLeft || left + active.offsetWidth > row.scrollLeft + row.clientWidth) {
      row.scrollLeft = left - (row.clientWidth - active.offsetWidth) / 2;
    }
  }, [filter]);

  return (
    <div className="filters">
      <div ref={chipsRef} className="chips chips-scroll" role="group" aria-label="Filtrer par catégorie">
        {chips.map((c) => (
          <button
            key={c.key}
            type="button"
            className="chip"
            aria-pressed={filter === c.key}
            onClick={() => onFilterChange(c.key)}
          >
            {c.label}
          </button>
        ))}
      </div>
      <input
        type="search"
        className="search"
        placeholder="Rechercher…"
        aria-label="Rechercher dans les titres et liens"
        value={search}
        onChange={(e) => onSearchChange(e.target.value)}
      />
    </div>
  );
}
