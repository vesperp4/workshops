import { useEffect, useState } from 'react'

const API = '/api/tasks'

export default function App() {
  const [tasks, setTasks] = useState([])
  const [title, setTitle] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    fetch(API)
      .then((r) => (r.ok ? r.json() : Promise.reject(r.statusText)))
      .then(setTasks)
      .catch((e) => setError(String(e)))
      .finally(() => setLoading(false))
  }, [])

  async function addTask(e) {
    e.preventDefault()
    const t = title.trim()
    if (!t) return
    setTitle('')
    try {
      const res = await fetch(API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: t }),
      })
      if (!res.ok) throw new Error(res.statusText)
      const created = await res.json()
      setTasks((prev) => [created, ...prev])
    } catch (err) {
      setError(String(err))
    }
  }

  async function toggle(id) {
    // Optimistic update; revert on failure.
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t)),
    )
    try {
      const res = await fetch(`${API}/${id}`, { method: 'PATCH' })
      if (!res.ok) throw new Error(res.statusText)
    } catch (err) {
      setError(String(err))
      setTasks((prev) =>
        prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t)),
      )
    }
  }

  async function remove(id) {
    const prev = tasks
    setTasks((p) => p.filter((t) => t.id !== id))
    try {
      const res = await fetch(`${API}/${id}`, { method: 'DELETE' })
      if (!res.ok) throw new Error(res.statusText)
    } catch (err) {
      setError(String(err))
      setTasks(prev)
    }
  }

  return (
    <main className="app">
      <header>
        <h1>Task Tracker</h1>
        <span className="count">{tasks.length} task{tasks.length === 1 ? '' : 's'}</span>
      </header>

      <form onSubmit={addTask} className="add">
        <input
          type="text"
          placeholder="What needs doing?"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <button type="submit">Add</button>
      </form>

      {error && <div className="error" onClick={() => setError(null)}>{error} (click to dismiss)</div>}

      {loading ? (
        <p className="empty">Loading…</p>
      ) : tasks.length === 0 ? (
        <p className="empty">No tasks yet. Add one above.</p>
      ) : (
        <ul className="tasks">
          {tasks.map((t) => (
            <li key={t.id} className={t.completed ? 'done' : ''}>
              <label>
                <input
                  type="checkbox"
                  checked={t.completed}
                  onChange={() => toggle(t.id)}
                />
                <span>{t.title}</span>
              </label>
              <button
                className="delete"
                aria-label={`Delete ${t.title}`}
                onClick={() => remove(t.id)}
              >
                ×
              </button>
            </li>
          ))}
        </ul>
      )}
    </main>
  )
}
