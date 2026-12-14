import { useId } from 'react';
import { domainOf, formatDate, isHttpUrl } from '../utils.js';

export default function ItemRow({ item, section, categories, onToggle, onEditStart }) {
  const checkboxId = useId();
  // The item's other categories (it is also listed in their sections).
  const others = categories.filter((c) => c.key !== section && item.categories.includes(c.key));
  // Defence in depth: the server already rejects non-http(s) URLs.
  const safeUrl = item.url && isHttpUrl(item.url) ? item.url : null;
  const created = formatDate(item.createdAt);
  const hasMeta = safeUrl || created.short || others.length > 0;

  return (
    <li className={`item${item.done ? ' is-done' : ''}`}>
      <div className="item-view">
        <label className="check" htmlFor={checkboxId}>
          <input
            id={checkboxId}
            type="checkbox"
            checked={item.done}
            onChange={() => onToggle(item)}
            aria-label={item.done ? `Marquer «\u00a0${item.title}\u00a0» comme non faite` : `Marquer «\u00a0${item.title}\u00a0» comme faite`}
          />
        </label>
        <div className="item-main">
          {safeUrl ? (
            <a className="item-title" href={safeUrl} target="_blank" rel="noopener noreferrer">
              {item.title}
            </a>
          ) : (
            <span className="item-title">{item.title}</span>
          )}
          {hasMeta && (
            <div className="item-meta">
              {safeUrl && <span className="domain">{domainOf(safeUrl)}</span>}
              {created.short && (
                <time className="date" dateTime={item.createdAt} title={`Ajouté le ${created.full}`}>
                  {created.short}
                </time>
              )}
              {others.length > 0 && (
                <span className="tags" aria-label={`Aussi dans\u00a0: ${others.map((c) => c.label).join(', ')}`}>
                  {others.map((c) => (
                    <span key={c.key} className="tag">
                      {c.label}
                    </span>
                  ))}
                </span>
              )}
            </div>
          )}
        </div>
        <button
          type="button"
          className="btn btn-ghost btn-icon"
          aria-haspopup="dialog"
          aria-label={`Modifier «\u00a0${item.title}\u00a0»`}
          title="Modifier"
          onClick={() => onEditStart(item)}
        >
          <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M4 20h4L19 9a2.83 2.83 0 0 0-4-4L4 16v4z" />
            <path d="M13.5 6.5l4 4" />
          </svg>
        </button>
      </div>
    </li>
  );
}
