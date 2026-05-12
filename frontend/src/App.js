import React, { useEffect, useState } from "react";
import axios from "axios";
import "./App.css";

// Base URL — uses proxy in package.json so no need for full URL in dev
const API = "";

function App() {
  const [tasks, setTasks] = useState([]);
  const [text, setText] = useState("");
  const [filter, setFilter] = useState("all"); // "all" | "active" | "done"
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [inputError, setInputError] = useState(false);
  const [editID, setEditID] = useState(null);
  const [editText, setEditText] = useState("");

  // ── Fetch all tasks on mount ──────────────────────────────────
  useEffect(() => {
    axios
      .get(`${API}/tasks`)
      .then((res) => {
        setTasks(res.data);
        setLoading(false);
      })
      .catch(() => {
        setError("Could not connect to backend. Is your server running on port 5000?");
        setLoading(false);
      });
  }, []);

  // ── Add a new task ────────────────────────────────────────────
  const addTask = () => {
    if (!text.trim()) {
      setInputError(true);
      setTimeout(() => setInputError(false), 600);
      return;
    }

    axios
      .post(`${API}/add`, { text })
      .then((res) => {
        setTasks([res.data, ...tasks]);
        setText("");
      })
      .catch(() => setError("Failed to add task."));
  };

  // ── Toggle done status ────────────────────────────────────────
  const toggleTask = (id) => {
    axios
      .patch(`${API}/tasks/${id}`)
      .then((res) => {
        setTasks(tasks.map((t) => (t._id === id ? res.data : t)));
      })
      .catch(() => setError("Failed to update task."));
  };

  // ── Delete a task ─────────────────────────────────────────────
  const deleteTask = (id) => {
    axios
      .delete(`${API}/tasks/${id}`)
      .then(() => {
        setTasks(tasks.filter((t) => t._id !== id));
      })
      .catch(() => setError("Failed to delete task."));
  };

  // ── Edit task ─────────────────────────────────────────────
  const editTask = (id) => {
    if(!editText.trim()) return;

    axios
      .put(`${API}/tasks/${id}`, { text: editText})
      .then((res) => {
        setTasks(tasks.map((t) => (t._id === id ? res.data : t)));
        setEditID(null);
        setEditText("");
      })
      .catch(() => setError("failed to edit task,"));
  };

  // ── Filter tasks ──────────────────────────────────────────────
  const filtered = tasks.filter((t) => {
    if (filter === "active") return !t.done;
    if (filter === "done") return t.done;
    return true;
  });

  const doneCount = tasks.filter((t) => t.done).length;

  return (
    <div className="app">
      <div className="container">

        {/* Header */}
        <header className="header">
          <p className="header-label">Task Manager</p>
          <h1 className="header-title">
            Stay on<br /><em>top of things.</em>
          </h1>
          <p className="task-count">
            {tasks.length === 0
              ? "No tasks yet"
              : `${doneCount} of ${tasks.length} completed`}
          </p>
        </header>

        {/* Error banner */}
        {error && (
          <div className="error-banner">
            <InfoIcon />
            <span>{error}</span>
            <button className="dismiss-btn" onClick={() => setError("")}>✕</button>
          </div>
        )}

        {/* Input area */}
        <div className={`input-card ${inputError ? "shake" : ""}`}>
          <div className="input-icon">
            <PlusIcon />
          </div>
          <input
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && addTask()}
            placeholder="Add a new task..."
            maxLength={200}
            className={inputError ? "input-error" : ""}
          />
          <button className="add-btn" onClick={addTask}>
            <PlusIcon size={14} strokeWidth={2.5} />
            Add Task
          </button>
        </div>

        {/* Filter tabs */}
        <div className="filter-tabs">
          {["all", "active", "done"].map((f) => (
            <button
              key={f}
              className={`tab ${filter === f ? "active" : ""}`}
              onClick={() => setFilter(f)}
            >
              {f === "all" ? "All" : f === "active" ? "Active" : "Completed"}
            </button>
          ))}
        </div>

        {/* Task list */}
        <div className="task-list">
          {loading ? (
            <div className="loading">
              <div className="spinner" />
              <span>Loading tasks...</span>
            </div>
          ) : filtered.length === 0 ? (
            <EmptyState filter={filter} />
          ) : (
            filtered.map((task) => (
              <TaskItem
                key={task._id}
                task={task}
                onToggle={toggleTask}
                onDelete={deleteTask}

                editID={editID}
                editText={editText}
                setEditID={setEditID}
                setEditText={setEditText}
                onEdit={editTask}
              />
            ))
          )}
        </div>

      </div>
    </div>
  );
}

// ── Task Item Component ───────────────────────────────────────
function TaskItem({ 
  task, 
  onToggle, 
  onDelete,
  editID,
  editText,
  setEditID,
  setEditText,
  onEdit,
   }) {
  const date = new Date(task.createdAt).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });

  return (
    <div className={`task-item ${task.done ? "done" : ""}`}>
      <button
        className="check-btn"
        onClick={() => onToggle(task._id)}
        title={task.done ? "Mark incomplete" : "Mark complete"}
      >
        {task.done && <CheckIcon />}
      </button>
      {editID === task._id ? (
        <input 
        type="text"
        value={editText}
        onChange={(e) => setEditText(e.target.value)}
        className="edit-input"
        />
      ) : (
        <span className="task-text">{task.text}</span>
      )}
      <span className="task-meta">{date}</span>
      
      {editID == task._id ? (
        <>
         <button
          className="save-btn"
          onClick={() => onEdit(task._id)}
        >
          Save
        </button>

        <button
          className="cancel-btn"
          onClick={() => {
            setEditID(null);
            setEditText("");
          }}
        >
          Cancel
        </button>
        </>
      ) : (
        <>
         <button
          className="edit-btn"
          onClick={() => {
            setEditID(task._id);
            setEditText(task.text);
          }}
        >
          Edit
        </button>

        <button
          className="delete-btn"
          onClick={() => onDelete(task._id)}
          title="Delete task"
        >
          <TrashIcon />
        </button>
      </>
      )}
    </div>
  );
}

// ── Empty State ───────────────────────────────────────────────
function EmptyState({ filter }) {
  const messages = {
    all: { title: "No tasks yet", sub: "Add your first task above to get started." },
    active: { title: "All caught up", sub: "All your tasks are done. Great work." },
    done: { title: "Nothing completed yet", sub: "Complete a task to see it here." },
  };
  const { title, sub } = messages[filter];

  return (
    <div className="empty-state">
      <div className="empty-icon">
        <MinusIcon />
      </div>
      <h3>{title}</h3>
      <p>{sub}</p>
    </div>
  );
}

// ── SVG Icons ─────────────────────────────────────────────────
const PlusIcon = ({ size = 16, strokeWidth = 2 }) => (
  <svg width={size} height={size} fill="none" stroke="currentColor" strokeWidth={strokeWidth} viewBox="0 0 24 24">
    <line x1="12" y1="5" x2="12" y2="19" />
    <line x1="5" y1="12" x2="19" y2="12" />
  </svg>
);

const CheckIcon = () => (
  <svg width="11" height="11" fill="none" stroke="#fff" strokeWidth="2.5" viewBox="0 0 24 24">
    <polyline points="20 6 9 17 4 12" />
  </svg>
);

const TrashIcon = () => (
  <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
    <polyline points="3 6 5 6 21 6" />
    <path d="M19 6l-1 14H6L5 6" />
    <path d="M10 11v6" />
    <path d="M14 11v6" />
    <path d="M9 6V4h6v2" />
  </svg>
);

const InfoIcon = () => (
  <svg width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
    <circle cx="12" cy="12" r="10" />
    <line x1="12" y1="8" x2="12" y2="12" />
    <line x1="12" y1="16" x2="12.01" y2="16" />
  </svg>
);

const MinusIcon = () => (
  <svg width="22" height="22" fill="none" stroke="#A09A93" strokeWidth="1.8" viewBox="0 0 24 24">
    <rect x="3" y="3" width="18" height="18" rx="3" />
    <line x1="8" y1="12" x2="16" y2="12" />
  </svg>
);

export default App;
