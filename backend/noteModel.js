import mongoose from 'mongoose';

// The schema = the shape every note in the "notes" collection must have
const noteSchema = new mongoose.Schema(
  {
    title: { type: String, trim: true, maxlength: 120, default: '' },
    content: { type: String, required: true, trim: true, maxlength: 10000 },
    color: { type: String, enum: ['yellow', 'blue', 'green', 'pink', 'purple'], default: 'yellow' },
    pinned: { type: Boolean, default: false },
  },
  { timestamps: true } // adds createdAt + updatedAt automatically
);

const Note = mongoose.model('Note', noteSchema);

export default Note;
