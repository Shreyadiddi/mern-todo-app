# MERN To-Do App — Task 2

A full-stack To-Do List application built with MongoDB, Express, React, and Node.js.

---

## Project Structure

```
mern-todo/
├── backend/
│   ├── server.js        ← Express + Mongoose server
│   ├── .env             ← MongoDB Atlas connection string (you fill this in)
│   └── package.json
│
└── frontend/
    ├── public/
    │   └── index.html
    ├── src/
    │   ├── App.js       ← Main React component
    │   ├── App.css      ← Component styles
    │   ├── index.js     ← React entry point
    │   └── index.css    ← Global styles
    └── package.json
```

---

## Setup Instructions

### Step 1 — MongoDB Atlas

1. Go to [https://cloud.mongodb.com](https://cloud.mongodb.com) and create a free account.
2. Create a new **Cluster** (free M0 tier is fine).
3. Click **Connect → Drivers**, select Node.js, and copy the connection string.
4. It looks like: `mongodb+srv://yourname:yourpassword@cluster0.xxxxx.mongodb.net/`

### Step 2 — Backend Setup

```bash
cd backend
npm install
```

Open `.env` and replace the placeholder with your actual MongoDB Atlas connection string:

```
MONGO_URI=mongodb+srv://yourname:yourpassword@cluster0.xxxxx.mongodb.net/todo-db?retryWrites=true&w=majority
PORT=5000
```

Start the backend server:

```bash
npm run dev      # development (auto-restarts with nodemon)
# or
npm start        # production
```

You should see:
```
✓ MongoDB connected
✓ Server running on http://localhost:5000
```

### Step 3 — Frontend Setup

```bash
cd frontend
npm install
npm start
```

React will open at [http://localhost:3000](http://localhost:3000) automatically.

---

## API Endpoints

| Method | Route          | Description               |
|--------|----------------|---------------------------|
| GET    | `/tasks`       | Fetch all tasks           |
| POST   | `/add`         | Add a new task            |
| PATCH  | `/tasks/:id`   | Toggle task done status   |
| DELETE | `/tasks/:id`   | Delete a task             |

### Test with Postman

- **GET** `http://localhost:5000/tasks`
- **POST** `http://localhost:5000/add` → Body (JSON): `{ "text": "My task" }`
- **PATCH** `http://localhost:5000/tasks/<task_id>`
- **DELETE** `http://localhost:5000/tasks/<task_id>`

---

## How Frontend & Backend Talk

```
React (port 3000)
    │
    │  axios.get("/tasks")          →   Express /tasks route
    │  axios.post("/add", {text})   →   Express /add route
    │  axios.patch("/tasks/:id")    →   Express PATCH route
    │  axios.delete("/tasks/:id")   →   Express DELETE route
    │
Express (port 5000)
    │
    │  Task.find()                  →   MongoDB Atlas (reads)
    │  new Task().save()            →   MongoDB Atlas (writes)
    │
MongoDB Atlas (cloud)
```

The `"proxy": "http://localhost:5000"` in `frontend/package.json` means you can
use `/tasks` instead of `http://localhost:5000/tasks` in Axios calls during development.

---

## Common Issues

**"Could not connect to backend"**
→ Make sure your backend server is running (`npm run dev` in the backend folder).

**MongoDB connection error**
→ Check your `.env` MONGO_URI string. Make sure your IP address is whitelisted in Atlas (Network Access → Add IP → Allow from anywhere: `0.0.0.0/0`).

**Port already in use**
→ Change `PORT=5001` in `.env` and update the proxy in `frontend/package.json`.
