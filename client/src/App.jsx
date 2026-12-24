import { useEffect, useState } from 'react';
import { request } from './api.js';
import NoteForm from './NoteForm.jsx';

export default function App() {
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState(''); // debounced copy of search
  const [sort, setSort] = useState('newest');
  const [version, setVersion] = useState(0); // bump to reload the list
  const [editingId, setEditingId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  // Debounce: wait until the user stops typing for 300 ms.
  useEffect(() => {
    const timer = setTimeout(() => setQuery(search.trim()), 300);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    // Cancel the previous request so an old reply cannot overwrite a newer one.
    const controller = new AbortController();
    const params = new URLSearchParams({ sort, q: query });

    request(`/notes?${params}`, { signal: controller.signal })
      .then((data) => {
        setNotes(data);
        setError(null);
        setLoading(false);
      })
      .catch((err) => {
        if (err.name === 'AbortError') return;
        setError(err.message);
        setLoading(false);
      });

    return () => controller.abort();
  }, [query, sort, version]);

  const reload = () => setVersion((v) => v + 1);

  async function createNote(values) {
    await request('/notes', { method: 'POST', body: JSON.stringify(values) });
    reload();
  }

  async function updateNote(id, values) {
    const updated = await request(`/notes/${id}`, {
      method: 'PUT',
      body: JSON.stringify(values),
    });
    setNotes((prev) => prev.map((n) => (n.id === id ? updated : n)));
    setEditingId(null);
    reload(); // the note may no longer match the search
  }

  async function deleteNote(id) {
    if (!window.confirm('Delete this note?')) return;
    setDeletingId(id);
    try {
      await request(`/notes/${id}`, { method: 'DELETE' });
      setNotes((prev) => prev.filter((n) => n.id !== id));
      reload();
    } catch (err) {
      setError(err.message);
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <main>
      <h1>My Notes</h1>

      <NoteForm submitLabel="Add note" onSubmit={createNote} />

      <div className="row">
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search notes..."
          aria-label="Search notes"
        />
        <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort">
          <option value="newest">Newest first</option>
          <option value="oldest">Oldest first</option>
        </select>
      </div>

      {error && (
        <p className="error">
          Error: {error} <button onClick={reload}>Retry</button>
        </p>
      )}

      {loading ? (
        <p>Loading...</p>
      ) : notes.length === 0 ? (
        !error && <p>{query ? 'No notes match your search' : 'No notes yet'}</p>
      ) : (
        <ul>
          {notes.map((note) => (
            <li key={note.id}>
              {editingId === note.id ? (
                <NoteForm
                  initial={note}
                  submitLabel="Save"
                  onSubmit={(values) => updateNote(note.id, values)}
                  onCancel={() => setEditingId(null)}
                />
              ) : (
                <article className="card">
                  <h2>{note.title}</h2>
                  <p className="content">{note.content}</p>
                  <small>Updated {new Date(note.updatedAt).toLocaleString()}</small>
                  <div className="row">
                    <button onClick={() => setEditingId(note.id)}>Edit</button>
                    <button
                      onClick={() => deleteNote(note.id)}
                      disabled={deletingId === note.id}
                    >
                      Delete
                    </button>
                  </div>
                </article>
              )}
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
