import { useId, useState } from 'react';
import { TITLE_MAX, validateDraft } from '../utils.js';
import CategoryPicker, { pickerState, resolvePicker, validatePicker } from './CategoryPicker.jsx';

/**
 * Edit form, shown in a modal (Escape and ✕ are handled by the modal).
 * `onDelete(item)` resolves to true once the item is deleted (false if the user cancelled).
 */
export default function EditForm({ item, categories, onSave, onAddCategory, onDelete, onClose }) {
  const ids = useId();
  const [title, setTitle] = useState(item.title);
  const [url, setUrl] = useState(item.url ?? '');
  const [picker, setPicker] = useState(() => pickerState(item.categories));
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    if (busy) return;
    const draft = { title: title.trim(), url: url.trim() };
    const msg = validateDraft(draft) ?? validatePicker(picker);
    if (msg) {
      setError(msg);
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const { keys, state } = await resolvePicker(picker, categories, onAddCategory);
      setPicker(state);
      await onSave(item.id, { ...draft, categories: keys });
      onClose();
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  async function handleDelete() {
    if (await onDelete(item)) onClose();
  }

  return (
    <form className="add-form" onSubmit={handleSubmit} noValidate>
      <div className="field">
        <label htmlFor={`${ids}-title`}>Titre</label>
        <input
          data-autofocus
          id={`${ids}-title`}
          type="text"
          value={title}
          maxLength={TITLE_MAX}
          autoComplete="off"
          enterKeyHint="done"
          onChange={(e) => setTitle(e.target.value)}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${ids}-err` : undefined}
        />
      </div>
      <div className="field">
        <label htmlFor={`${ids}-url`}>Lien (optionnel)</label>
        <input
          id={`${ids}-url`}
          type="url"
          inputMode="url"
          value={url}
          placeholder="https://…"
          autoComplete="off"
          onChange={(e) => setUrl(e.target.value)}
        />
      </div>
      <CategoryPicker categories={categories} value={picker} onChange={setPicker} />
      {error && (
        <p id={`${ids}-err`} className="form-error" role="alert">
          {error}
        </p>
      )}
      <div className="form-actions">
        <button type="button" className="btn btn-ghost btn-danger form-actions-delete" onClick={handleDelete} disabled={busy}>
          Supprimer
        </button>
        <button type="button" className="btn" onClick={onClose}>
          Annuler
        </button>
        <button type="submit" className="btn btn-primary" disabled={busy}>
          Enregistrer
        </button>
      </div>
    </form>
  );
}
