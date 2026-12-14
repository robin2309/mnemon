import { useId, useState } from 'react';
import ItemRow from './ItemRow.jsx';

export default function Section({ category, categories, items, onToggle, onEditStart }) {
  const headingId = useId();
  const [showDone, setShowDone] = useState(false);
  const open = items.filter((i) => !i.done);
  const done = items.filter((i) => i.done);

  const row = (item) => (
    <ItemRow
      key={item.id}
      item={item}
      section={category.key}
      categories={categories}
      onToggle={onToggle}
      onEditStart={onEditStart}
    />
  );

  return (
    <section className="section" aria-labelledby={headingId}>
      <h2 id={headingId} className="section-title">
        {category.label}
        <span className="count" aria-label={`${open.length} à traiter`}>
          {open.length}
        </span>
      </h2>

      {items.length === 0 ? (
        <p className="empty">Rien pour l’instant</p>
      ) : (
        <>
          {open.length > 0 && <ul className="items">{open.map(row)}</ul>}
          {done.length > 0 && (
            <>
              <button
                type="button"
                className="btn btn-link toggle-done"
                aria-expanded={showDone}
                onClick={() => setShowDone((v) => !v)}
              >
                {done.length === 1
                  ? showDone
                    ? 'Masquer l’idée terminée'
                    : 'Afficher l’idée terminée'
                  : showDone
                    ? 'Masquer les idées terminées'
                    : `Afficher les ${done.length}\u00a0idées terminées`}
              </button>
              {showDone && <ul className="items items-done">{done.map(row)}</ul>}
            </>
          )}
        </>
      )}
    </section>
  );
}
