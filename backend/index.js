import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import connectDB from './db.js';
import Note from './noteModel.js';

const app = express();
const PORT = process.env.PORT || 3002;

app.use(cors());
app.use(express.json());

// Small helper so every route doesn't need its own try/catch
const handle = (fn) => (req, res) =>
  fn(req, res).catch((err) => {
    if (err.name === 'ValidationError') return res.status(400).json({ error: err.message });
    console.error(err);
    res.status(500).json({ error: 'Something went wrong on the server' });
  });

// Reject ids that MongoDB could never have made
const checkId = (req, res, next) =>
  mongoose.isValidObjectId(req.params.id) ? next() : res.status(400).json({ error: 'Invalid note id' });

app.get('/', (req, res) => res.json({ message: 'NodeNotes API is running 📝', endpoints: ['GET /notes', 'POST /notes', 'PUT /notes/:id', 'DELETE /notes/:id'] }));

// READ — all notes, pinned first, newest first. Optional ?q= search
app.get('/notes', handle(async (req, res) => {
  const filter = {};
  if (req.query.q) {
    const safe = req.query.q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    filter.$or = [{ title: { $regex: safe, $options: 'i' } }, { content: { $regex: safe, $options: 'i' } }];
  }
  const notes = await Note.find(filter).sort({ pinned: -1, updatedAt: -1 });
  res.json(notes);
}));

// READ — one note
app.get('/notes/:id', checkId, handle(async (req, res) => {
  const note = await Note.findById(req.params.id);
  if (!note) return res.status(404).json({ error: 'Note not found' });
  res.json(note);
}));

// CREATE
app.post('/notes', handle(async (req, res) => {
  const { title, content, color, pinned } = req.body;
  const note = await Note.create({ title, content, color, pinned });
  res.status(201).json(note);
}));

// UPDATE — only the fields that were sent are changed
app.put('/notes/:id', checkId, handle(async (req, res) => {
  const allowed = ['title', 'content', 'color', 'pinned'];
  const changes = Object.fromEntries(Object.entries(req.body).filter(([k]) => allowed.includes(k)));
  const note = await Note.findByIdAndUpdate(req.params.id, changes, { new: true, runValidators: true });
  if (!note) return res.status(404).json({ error: 'Note not found' });
  res.json(note);
}));

// DELETE
app.delete('/notes/:id', checkId, handle(async (req, res) => {
  const note = await Note.findByIdAndDelete(req.params.id);
  if (!note) return res.status(404).json({ error: 'Note not found' });
  res.json({ message: 'Note deleted', id: note._id });
}));

await connectDB('node_notes');

// Seed a welcome note into an empty database so the app isn't blank the first time
// A fixed _id + upsert means two servers starting at once can't both add it
if ((await Note.estimatedDocumentCount()) === 0) {
  await Note.updateOne(
    { _id: '000000000000000000000001' },
    { $setOnInsert: { title: 'Welcome to NodeNotes 👋', content: 'This note lives in MongoDB.\nEdit me, pin me, or delete me!', pinned: true, color: 'purple' } },
    { upsert: true }
  );
}

app.listen(PORT, () => console.log(`NodeNotes API on http://localhost:${PORT}`));

// Vercel runs the app from this export; app.listen above is for running it on your own computer
export default app;
