import { useEffect, useState } from 'react'
import { supabase } from './supabaseClient'
import './App.css'

function App() {
  const [myLinks, setMyLinks] = useState([])
  const [title, setTitle] = useState('')
  const [url, setUrl] = useState('')
  
  const [session, setSession] = useState(null)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showLoginModal, setShowLoginModal] = useState(false)

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session)
    })
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session)
    })
    return () => subscription.unsubscribe()
  }, [])

  async function getLinks() {
    const { data } = await supabase.from('links').select('*').order('id', { ascending: true })
    setMyLinks(data || [])
  }

  useEffect(() => {
    getLinks()
  }, [])

  async function handleLogin(e) {
    e.preventDefault()
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) alert('အီးမေးလ် သို့မဟုတ် စကားဝှက် မှားယွင်းနေပါသည်။')
    else setShowLoginModal(false)
  }

  async function handleLogout() {
    await supabase.auth.signOut()
  }

  async function handleAddLink(e) {
    e.preventDefault()
    if (!title || !url) return alert('အချက်အလက်များကို ပြည့်စုံစွာ ဖြည့်သွင်းပေးပါ။')
    const { error } = await supabase.from('links').insert([{ title, url }])
    if (error) alert('အမှားတစ်ခု ဖြစ်ပွားခဲ့သည်။')
    else { setTitle(''); setUrl(''); getLinks(); }
  }

  async function handleDeleteLink(id) {
    const { error } = await supabase.from('links').delete().eq('id', id)
    if (error) alert('ဖျက်၍မရပါ ဖြစ်နေပါသည်။')
    else getLinks()
  }

  return (
    <div className="app-container">
      
      {/* Top Action Button (Login/Logout) */}
      {session ? (
        <button onClick={handleLogout} className="admin-trigger-btn" style={{ borderColor: '#ef4444', color: '#ef4444' }}>
          🔒 Logout
        </button>
      ) : (
        <button onClick={() => setShowLoginModal(true)} className="admin-trigger-btn">
          ⚙️ Dashboard
        </button>
      )}

      {/* Profile Identity Section */}
      <header className="profile-card">
        <img src="https://placedog.net/150/150" alt="Avatar" className="avatar" />
        <h2>Wut Yee Thin</h2>
        <p className="bio-text">Digital Creator | Connect with me across platforms ✨</p>
      </header>

      {/* Admin Operations Panel (Visible only when authenticated) */}
      {session && (
        <section className="admin-panel">
          <h4>➕ Add New Social Link</h4>
          <form onSubmit={handleAddLink} className="form-group">
            <input type="text" placeholder="Platform Name (e.g. Telegram)" value={title} onChange={(e) => setTitle(e.target.value)} />
            <input type="text" placeholder="Destination URL (https://...)" value={url} onChange={(e) => setUrl(e.target.value)} />
            <button type="submit" className="btn btn-success">Save Link</button>
          </form>
        </section>
      )}

      {/* Main Stream Links (Public View) */}
      <main className="links-list">
        {myLinks.map((link) => (
          <div key={link.id} className="link-row">
            <a href={link.url} target="_blank" rel="noreferrer" className="main-link-btn">
              {link.title}
            </a>
            {session && (
              <button onClick={() => handleDeleteLink(link.id)} className="btn btn-danger">
                🗑️
              </button>
            )}
          </div>
        ))}
      </main>

      {/* Elegant Glassmorphic Login Modal */}
      {showLoginModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <button onClick={() => setShowLoginModal(false)} className="close-btn">×</button>
            <h3 style={{ margin: '0 0 24px 0', textAlign: 'center' }}>🔐 Security Authentication</h3>
            <form onSubmit={handleLogin} className="form-group">
              <input type="email" placeholder="Administrator Email" value={email} onChange={(e) => setEmail(e.target.value)} />
              <input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} />
              <button type="submit" className="btn btn-primary">Authenticate</button>
            </form>
          </div>
        </div>
      )}

    </div>
  )
}

export default App