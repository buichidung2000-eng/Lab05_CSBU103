const express = require('express');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;
const MAX_CONTENT = 1000;

app.use(cors());
app.use(express.json());

// Data is kept in memory, so it resets when the server restarts.
let notes = [];
let nextId = 1;

// Returns an error message, or null if the input is valid.
// With partial = true (updates), a missing field is allowed.
function validate({ title, content }, partial = false) {
  if (!partial || title !== undefined) {
    if (typeof title !== 'string' || !title.trim()) return 'title is required';
  }
  if (content !== undefined) {
    if (typeof content !== 'string') return 'content must be a string';
    if (content.length > MAX_CONTENT) {
      return `content must be at most ${MAX_CONTENT} characters`;
    }
  }
  return null;
}

const findNote = (id) => notes.find((n) => n.id === Number(id));

// GET /api/notes?sort=newest|oldest&q=keyword
app.get('/api/notes', (req, res) => {
  const { sort = 'newest', q = '' } = req.query;

  if (sort !== 'newest' && sort !== 'oldest') {
    return res.status(400).json({ error: 'sort must be newest or oldest' });
  }
  if (typeof q !== 'string') {
    return res.status(400).json({ error: 'q must be a single value' });
  }

  const keyword = q.trim().toLowerCase();
  const result = notes.filter(
    (n) =>
      n.title.toLowerCase().includes(keyword) ||
      n.content.toLowerCase().includes(keyword)
  );

  // Sort by creation time; id breaks ties within the same millisecond.
  result.sort((a, b) => a.createdAt.localeCompare(b.createdAt) || a.id - b.id);
  if (sort === 'newest') result.reverse();

  res.json(result);
});

app.get('/api/notes/:id', (req, res) => {
  const note = findNote(req.params.id);
  if (!note) return res.status(404).json({ error: 'Note not found' });
  res.json(note);
});

app.post('/api/notes', (req, res) => {
  const body = req.body ?? {};
  const error = validate(body);
  if (error) return res.status(400).json({ error });

  const now = new Date().toISOString();
  const note = {
    id: nextId++,
    title: body.title.trim(),
    content: body.content ?? '',
    createdAt: now,
    updatedAt: now,
  };
  notes.push(note);
  res.status(201).json(note);
});

app.put('/api/notes/:id', (req, res) => {
  const note = findNote(req.params.id);
  if (!note) return res.status(404).json({ error: 'Note not found' });

  const body = req.body ?? {};
  const error = validate(body, true);
  if (error) return res.status(400).json({ error });

  const { title, content } = body;
  if (title !== undefined) note.title = title.trim();
  if (content !== undefined) note.content = content;
  note.updatedAt = new Date().toISOString();
  res.json(note);
});

app.delete('/api/notes/:id', (req, res) => {
  const note = findNote(req.params.id);
  if (!note) return res.status(404).json({ error: 'Note not found' });
  notes = notes.filter((n) => n !== note);
  res.sendStatus(204);
});

// Answer with JSON (not an HTML page) for bad JSON and unexpected errors.
app.use((err, req, res, next) => {
  const status = err.status || 500;
  if (status === 500) console.error(err);
  res.status(status).json({
    error: status === 500 ? 'Internal server error' : 'Invalid request body',
  });
});

app.listen(PORT, (err) => {
  if (err) throw err;
  console.log(`Server running at http://localhost:${PORT}`);
});
