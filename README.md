# 📝 NodeNotes

A sticky-notes app with a real database. Write notes, give them colours, pin the important ones, edit by clicking the text, and search.

Built during **The Founders' Web — Days 23–24** (first with an in-memory array, then upgraded to MongoDB).

## Features
- Full CRUD: create, read, update, delete
- Pin notes, five colours, live search
- Click-to-edit (saves when you click away)
- Notes rendered safely as text (no HTML injection)

## API
| Method | Endpoint | Description |
|---|---|---|
| GET | `/notes?q=` | All notes (pinned first), optional search |
| GET | `/notes/:id` | One note |
| POST | `/notes` | Create `{ title, content, color, pinned }` |
| PUT | `/notes/:id` | Update any of those fields |
| DELETE | `/notes/:id` | Delete |

## Tech
Node.js · Express · MongoDB · Mongoose · dotenv · HTML/CSS/JavaScript

## Run it
```bash
cd backend
npm install
cp .env.example .env   # paste your MongoDB Atlas string into MONGO_URI
npm start              # http://localhost:3002
```
Then open `frontend/index.html`.
Without a `MONGO_URI`, the backend starts a temporary in-memory MongoDB (data resets on restart).

## Deploy (Vercel)
1. MongoDB Atlas → Network Access → allow access from anywhere.
2. Backend: new Vercel project, root directory `backend`, environment variable `MONGO_URI`.
3. Put the backend URL in `API_URL` at the top of `frontend/index.html`'s script.
4. Frontend: new Vercel project, root directory `frontend`.
