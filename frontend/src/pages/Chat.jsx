import { useEffect, useRef, useState } from 'react'
import { io } from 'socket.io-client'
import { api } from '../api'
import { useAuth } from '../AuthContext'

export default function Chat() {
  const [messages, setMessages] = useState([])
  const [users, setUsers] = useState([])
  const [content, setContent] = useState('')
  const [typingIds, setTypingIds] = useState([])
  const [presence, setPresence] = useState({ online: [], inactive: [] })
  const socketRef = useRef(null)
  const messagesRef = useRef(null)
  const { user, logout } = useAuth()

  const API_BASE = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:4000'

  useEffect(() => {
    let active = true
    async function load() {
      const { data } = await api.get('/messages')
      if (!active) return
      setMessages(data)
      const usersRes = await api.get('/users')
      if (!active) return
      setUsers(usersRes.data)
    }
    load()
    return () => { active = false }
  }, [])

  useEffect(() => {
    const s = io(API_BASE, { transports: ['websocket'] })
    socketRef.current = s
    s.on('message:incoming', msg => setMessages(prev => [...prev, msg]))
    s.on('users:online', ids => {
      setUsers(prev => prev.map(u => ({ ...u, online: ids.includes(u.id) })))
    })
    s.on('presence:update', p => {
      setPresence(p)
      setUsers(prev => prev.map(u => ({
        ...u,
        online: p.online.includes(u.id),
        inactive: p.inactive.includes(u.id)
      })))
    })
    s.on('typing:update', ids => setTypingIds(ids))
    s.on('user:registered', newUser => {
      setUsers(prev => [...prev, { ...newUser, online: false, inactive: false }])
    })
    if (user?.id) s.emit('user:online', user.id)
    return () => s.disconnect()
  }, [API_BASE, user?.id])

  // auto-scroll à chaque nouveau message ou update typing
  useEffect(() => {
    const el = messagesRef.current
    if (!el) return
    el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' })
  }, [messages, typingIds])

  async function sendMessage(e) {
    e.preventDefault()
    if (!content.trim()) return
    const { data } = await api.post('/messages', { content })
    socketRef.current?.emit('message:new', data)
    socketRef.current?.emit('typing:stop', user?.id)
    setContent('')
  }

  function onInputChange(e) {
    const val = e.target.value
    setContent(val)
    if (!socketRef.current) return
    if (val && user?.id) socketRef.current.emit('typing:start', user.id)
    if (!val && user?.id) socketRef.current.emit('typing:stop', user.id)
  }

  return (
    <div className="chat-grid">
      <div className="sidebar">
        <div className="sidebar-header">
          <h1 className="brand" style={{ marginBottom: 0 }}>KOUAK</h1>
          <button className="logout" onClick={logout}>Déconnexion</button>
        </div>
        <ul>
          {users.map(u => (
            <li key={u.id} className="user-row">
              <span className={u.online ? 'dot dot-online' : (u.inactive ? 'dot dot-inactive' : 'dot dot-offline')} />
              <span>
                {u.username}{' '}
                <small style={{ opacity:.7 }}>
                  ({u.online ? 'en ligne' : (u.inactive ? 'inactif' : 'hors ligne')})
                </small>
              </span>
            </li>
          ))}
        </ul>
        <div className="user-pill">
          <span className="dot dot-online" style={{ marginRight: 6 }} />
          <span style={{ fontWeight: 700 }}>{user?.username}</span>
        </div>
      </div>
      <div className="main">
        <div className="messages" ref={messagesRef}>
          {messages.map(m => (
            <div key={m.id} className={`message ${m.user?.id === user?.id ? 'me' : 'them'}`}>
              <b>
                {m.user?.username ?? 'Inconnu'}
                <span style={{ marginLeft: 6, fontSize: 12, opacity:.7 }}>
                  ({(() => {
                    const u = users.find(u => u.id === m.user?.id)
                    return u?.online ? 'en ligne' : (u?.inactive ? 'inactif' : 'hors ligne')
                  })()})
                </span>
                :
              </b>{' '}
              {m.content}
            </div>
          ))}
          {typingIds.length > 0 && (
            <div className="message" style={{ opacity:.8 }}>
              <i>
                {users.filter(u => typingIds.includes(u.id)).map(u => u.username).join(', ') || 'Quelqu\'un'} est en train d'écrire...
              </i>
            </div>
          )}
        </div>
        <form onSubmit={sendMessage} className="composer">
          <input
            className="neon-input flex-1"
            value={content}
            onChange={onInputChange}
            placeholder="Votre message..."
          />
          <button type="submit" className="neon-button">Envoyer</button>
        </form>
      </div>
    </div>
  )
}
