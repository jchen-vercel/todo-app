import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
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

  return (
    <AnimatePresence mode="wait">
      {!user ? (
        <Login key="login" onLogin={handleLogin} />
      ) : (
        <motion.div
          key="app"
          className="container"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -30 }}
          transition={{ duration: 0.4, ease: 'easeOut' }}
        >
          <motion.header
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
          >
            <h1>To-Do List</h1>
            <motion.div
              className="user-info"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
            >
              <span>Hi, {user}</span>
              <motion.button
                onClick={handleLogout}
                className="logout-btn"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                Logout
              </motion.button>
            </motion.div>
          </motion.header>

          <motion.div
            className="input-section"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.2 }}
          >
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Add a new task..."
            />
            <motion.button
              onClick={addTask}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              Add
            </motion.button>
          </motion.div>

          <ul className="task-list">
            <AnimatePresence mode="popLayout">
              {tasks.length === 0 ? (
                <motion.li
                  key="empty"
                  className="empty-state"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.3 }}
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"/>
                  </svg>
                  <p>No tasks yet. Add one above!</p>
                </motion.li>
              ) : (
                tasks.map((task, index) => (
                  <motion.li
                    key={task.id}
                    className={`task-item ${task.completed ? 'completed' : ''}`}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 40, height: 0, paddingTop: 0, paddingBottom: 0, marginTop: 0, marginBottom: 0 }}
                    transition={{ duration: 0.3, delay: index * 0.03 }}
                    layout
                  >
                    <motion.div
                      className="checkbox"
                      onClick={() => toggleTask(task.id)}
                      whileHover={{ scale: 1.2 }}
                      whileTap={{ scale: 0.85 }}
                      animate={task.completed ? { scale: [1, 1.3, 1] } : {}}
                      transition={{ duration: 0.3 }}
                    />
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
                      <motion.button
                        className="edit-btn"
                        onClick={() => startEdit(task.id)}
                        title="Edit"
                        whileHover={{ scale: 1.15 }}
                        whileTap={{ scale: 0.9 }}
                      >
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#666" strokeWidth="2">
                          <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/>
                          <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/>
                        </svg>
                      </motion.button>
                      <motion.button
                        className="delete-btn"
                        onClick={() => deleteTask(task.id)}
                        title="Delete"
                        whileHover={{ scale: 1.15 }}
                        whileTap={{ scale: 0.9 }}
                      >
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#e53935" strokeWidth="2">
                          <path d="M3 6h18M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2"/>
                        </svg>
                      </motion.button>
                    </div>
                  </motion.li>
                ))
              )}
            </AnimatePresence>
          </ul>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export default App
