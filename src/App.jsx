import { useState, useEffect, useRef } from 'react'
import Login from './Login'

function App() {
  const [user, setUser] = useState(null)
  const [tasks, setTasks] = useState([])
  const [inputValue, setInputValue] = useState('')
  const [editingId, setEditingId] = useState(null)
  const editRef = useRef(null)

  useEffect(() => {
    const savedUser = localStorage.getItem('currentUser')
    if (savedUser) {
      setUser(savedUser)
    }
  }, [])

  useEffect(() => {
    if (user) {
      const saved = localStorage.getItem(`todos_${user}`)
      if (saved) {
        setTasks(JSON.parse(saved))
      } else {
        setTasks([])
      }
    }
  }, [user])

  useEffect(() => {
    if (user) {
      localStorage.setItem(`todos_${user}`, JSON.stringify(tasks))
    }
  }, [tasks, user])

  useEffect(() => {
    if (editingId && editRef.current) {
      editRef.current.focus()
      const range = document.createRange()
      range.selectNodeContents(editRef.current)
      range.collapse(false)
      const sel = window.getSelection()
      sel.removeAllRanges()
      sel.addRange(range)
    }
  }, [editingId])

  const handleLogin = (username) => {
    localStorage.setItem('currentUser', username)
    setUser(username)
  }

  const handleLogout = () => {
    localStorage.removeItem('currentUser')
    setUser(null)
    setTasks([])
  }

  const generateId = () => {
    return Date.now().toString(36) + Math.random().toString(36).substr(2)
  }

  const addTask = () => {
    const text = inputValue.trim()
    if (!text) return

    setTasks([...tasks, { id: generateId(), text, completed: false }])
    setInputValue('')
  }

  const toggleTask = (id) => {
    setTasks(tasks.map(task =>
      task.id === id ? { ...task, completed: !task.completed } : task
    ))
  }

  const deleteTask = (id) => {
    setTasks(tasks.filter(task => task.id !== id))
  }

  const startEdit = (id) => {
    setEditingId(id)
  }

  const finishEdit = (id, newText) => {
    const trimmed = newText.trim()
    if (trimmed) {
      setTasks(tasks.map(task =>
        task.id === id ? { ...task, text: trimmed } : task
      ))
    }
    setEditingId(null)
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      addTask()
    }
  }

  const handleEditKeyDown = (e, id, text) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      finishEdit(id, e.target.textContent)
    }
    if (e.key === 'Escape') {
      e.target.textContent = text
      setEditingId(null)
    }
  }

  if (!user) {
    return <Login onLogin={handleLogin} />
  }

  return (
    <div className="container">
      <header>
        <h1>To-Do List</h1>
        <div className="user-info">
          <span>Hi, {user}</span>
          <button onClick={handleLogout} className="logout-btn">Logout</button>
        </div>
      </header>

      <div className="input-section">
        <input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Add a new task..."
        />
        <button onClick={addTask}>Add</button>
      </div>

      <ul className="task-list">
        {tasks.length === 0 ? (
          <li className="empty-state">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"/>
            </svg>
            <p>No tasks yet. Add one above!</p>
          </li>
        ) : (
          tasks.map(task => (
            <li key={task.id} className={`task-item ${task.completed ? 'completed' : ''}`}>
              <div className="checkbox" onClick={() => toggleTask(task.id)} />
              <span
                className="task-text"
                ref={editingId === task.id ? editRef : null}
                contentEditable={editingId === task.id}
                suppressContentEditableWarning
                onBlur={(e) => editingId === task.id && finishEdit(task.id, e.target.textContent)}
                onKeyDown={(e) => editingId === task.id && handleEditKeyDown(e, task.id, task.text)}
              >
                {task.text}
              </span>
              <div className="task-actions">
                <button className="edit-btn" onClick={() => startEdit(task.id)} title="Edit">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#666" strokeWidth="2">
                    <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/>
                    <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/>
                  </svg>
                </button>
                <button className="delete-btn" onClick={() => deleteTask(task.id)} title="Delete">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#e53935" strokeWidth="2">
                    <path d="M3 6h18M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2"/>
                  </svg>
                </button>
              </div>
            </li>
          ))
        )}
      </ul>
    </div>
  )
}

export default App
