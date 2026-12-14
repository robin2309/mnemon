import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { api } from './api.js';
import { supabase } from './supabase.js';
import { sortItems } from './utils.js';
import AddForm from './components/AddForm.jsx';
import CategoryManager from './components/CategoryManager.jsx';
import EditForm from './components/EditForm.jsx';
import Filters from './components/Filters.jsx';
import Logo from './components/Logo.jsx';
import Modal from './components/Modal.jsx';
import Section from './components/Section.jsx';
import Toast from './components/Toast.jsx';

export default function App() {
  const [categories, setCategories] = useState([]);
  const [items, setItems] = useState([]);
  const [status, setStatus] = useState('loading'); // loading | ready | error
  const [loadError, setLoadError] = useState(null);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [toast, setToast] = useState(null);
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState(null); // the item being edited, or null
  const [managingCategories, setManagingCategories] = useState(false);
  const [addButtonVisible, setAddButtonVisible] = useState(true);
  const addButtonRef = useRef(null);
  const toastId = useRef(0);

  /** Shows a toast. `action` ({ label, onClick }) adds a button, e.g. "Annuler". */
  const notify = useCallback((message, action) => {
    toastId.current += 1;
    setToast({ id: toastId.current, message, action });
  }, []);

  const dismissToast = useCallback(() => setToast(null), []);

  const load = useCallback(async () => {
    setStatus('loading');
    try {
      const [cats, its] = await Promise.all([api.categories(), api.items()]);
      setCategories(cats);
      setItems(sortItems(its));
      setLoadError(null);
      setStatus('ready');
    } catch (err) {
      setLoadError(err.message);
      setStatus('error');
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  // The floating add button shows once the add button at the top of the list is scrolled away.
  useEffect(() => {
    const button = addButtonRef.current;
    if (!button || typeof IntersectionObserver === 'undefined') return undefined;
    const observer = new IntersectionObserver(([entry]) => setAddButtonVisible(entry.isIntersecting));
    observer.observe(button);
    return () => observer.disconnect();
  }, [status]);

  /** Replace (or insert) an item, keeping the canonical sort order. */
  const upsert = useCallback(
    (item) =>
      setItems((prev) =>
        sortItems(prev.some((i) => i.id === item.id) ? prev.map((i) => (i.id === item.id ? item : i)) : [...prev, item]),
      ),
    [],
  );

  // --- Actions ----------------------------------------------------------------

  const addItem = useCallback(
    async (draft) => {
      const created = await api.create(draft); // errors bubble up to the form
      upsert(created);
    },
    [upsert],
  );

  /** Creates a category and returns it; errors bubble up to the form. */
  const addCategory = useCallback(async (label) => {
    const created = await api.createCategory(label);
    setCategories((prev) => [...prev, created]);
    return created;
  }, []);

  /** Deletes an unused category; errors bubble up to the category manager. */
  const deleteCategory = useCallback(async (category) => {
    await api.deleteCategory(category.key);
    setCategories((prev) => prev.filter((c) => c.key !== category.key));
    setFilter((f) => (f === category.key ? 'all' : f));
  }, []);

  const editItem = useCallback(
    async (id, patch) => {
      const updated = await api.save(id, patch); // errors bubble up to the form
      upsert(updated);
    },
    [upsert],
  );

  const toggleDone = useCallback(
    async (item) => {
      const optimistic = { ...item, done: !item.done };
      upsert(optimistic);
      // Ticking moves the idea into the folded "terminés" list: say so, and offer to undo.
      if (optimistic.done) {
        notify(`Idée terminée\u00a0: «\u00a0${item.title}\u00a0»`, {
          label: 'Annuler',
          onClick: () => toggleDone(optimistic),
        });
      }
      try {
        upsert(await api.setDone(item.id, optimistic.done));
      } catch (err) {
        upsert(item); // rollback
        notify(`Impossible de mettre à jour «\u00a0${item.title}\u00a0»\u00a0: ${err.message}`);
      }
    },
    [upsert, notify],
  );

  /** Resolves to true once deleted, false if the user cancelled. */
  const deleteItem = useCallback(
    async (item) => {
      if (!window.confirm(`Supprimer «\u00a0${item.title}\u00a0»\u202f?`)) return false;
      setItems((prev) => prev.filter((i) => i.id !== item.id));
      try {
        await api.remove(item.id);
      } catch (err) {
        upsert(item); // rollback
        notify(`Impossible de supprimer «\u00a0${item.title}\u00a0»\u00a0: ${err.message}`);
      }
      return true;
    },
    [upsert, notify],
  );

  const signOut = useCallback(async () => {
    const { error } = await supabase.auth.signOut();
    if (error) notify(`Déconnexion impossible\u00a0: ${error.message}`);
  }, [notify]);

  // --- Derived view -----------------------------------------------------------

  const query = search.trim().toLocaleLowerCase('fr');
  const sections = useMemo(() => {
    const matches = (i) =>
      !query || i.title.toLocaleLowerCase('fr').includes(query) || (i.url ?? '').toLocaleLowerCase('fr').includes(query);
    return (
      categories
        .filter((c) => filter === 'all' || c.key === filter)
        .map((c) => ({
          category: c,
          // An item with several categories is listed in each of their sections.
          items: items.filter((i) => i.categories.includes(c.key) && matches(i)),
        }))
        // While searching, only sections with results are shown.
        .filter((s) => !query || s.items.length > 0)
    );
  }, [categories, items, filter, query]);

  const offline = typeof navigator !== 'undefined' && navigator.onLine === false;

  return (
    <>
      <header className="app-header">
        <h1 className="brand">
          <Logo />
          Mnémon
        </h1>
      </header>

      <main className="container">
        {status === 'error' && (
          <div className="load-error" role="alert">
            <p>
              {offline ? 'Hors ligne\u00a0: impossible de charger les idées.' : 'Impossible de charger les idées.'}
              {!offline && loadError && <span className="load-error-detail">{loadError}</span>}
            </p>
            <button type="button" className="btn" onClick={load}>
              Réessayer
            </button>
          </div>
        )}

        {status === 'ready' && (
          <>
            <div className="list-toolbar">
              <button
                ref={addButtonRef}
                type="button"
                className="btn btn-primary btn-add"
                aria-haspopup="dialog"
                onClick={() => setAdding(true)}
              >
                <span aria-hidden="true" className="btn-add-icon">
                  +
                </span>
                Ajouter une idée
              </button>
            </div>
            <Modal open={adding} onClose={() => setAdding(false)} title="Nouvelle idée">
              <AddForm
                categories={categories}
                onAdd={addItem}
                onAddCategory={addCategory}
                onDone={(draft) => {
                  setAdding(false);
                  notify(`Idée ajoutée\u00a0: «\u00a0${draft.title}\u00a0»`);
                }}
              />
            </Modal>
            <Modal open={editing !== null} onClose={() => setEditing(null)} title="Modifier l’idée">
              {/* Mounted only while open, so the form starts from the item's current values. */}
              {editing && (
                <EditForm
                  key={editing.id}
                  item={editing}
                  categories={categories}
                  onSave={editItem}
                  onAddCategory={addCategory}
                  onDelete={deleteItem}
                  onClose={() => setEditing(null)}
                />
              )}
            </Modal>
            <Filters
              categories={categories}
              filter={filter}
              onFilterChange={setFilter}
              search={search}
              onSearchChange={setSearch}
            />
            {query && sections.length === 0 && (
              <p className="empty empty-search">Aucun résultat pour «&nbsp;{search.trim()}&nbsp;»</p>
            )}
            {sections.map(({ category, items: sectionItems }) => (
              <Section
                key={category.key}
                category={category}
                categories={categories}
                items={sectionItems}
                onToggle={toggleDone}
                onEditStart={setEditing}
              />
            ))}
            <div className="list-footer">
              <button
                type="button"
                className="btn"
                aria-haspopup="dialog"
                onClick={() => setManagingCategories(true)}
              >
                Gérer les catégories
              </button>
              <button type="button" className="btn btn-ghost" onClick={signOut}>
                Se déconnecter
              </button>
            </div>
            <Modal open={managingCategories} onClose={() => setManagingCategories(false)} title="Catégories">
              {/* Mounted only while open, so an old error message does not linger. */}
              {managingCategories && (
                <CategoryManager categories={categories} items={items} onDelete={deleteCategory} />
              )}
            </Modal>
          </>
        )}

        {status === 'loading' && <p className="muted center">Chargement…</p>}
      </main>

      {status === 'ready' && !addButtonVisible && (
        <button
          type="button"
          className="fab"
          aria-haspopup="dialog"
          aria-label="Ajouter une idée"
          onClick={() => setAdding(true)}
        >
          <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
            <path d="M12 5v14M5 12h14" />
          </svg>
        </button>
      )}
      <Toast toast={toast} onDismiss={dismissToast} />
    </>
  );
}
