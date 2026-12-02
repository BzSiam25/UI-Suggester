import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import Avatar from './Avatar'
import { useScrollReveal } from '../hooks'
import { ArrowDown, Menu, Upload } from './Icons'

const REVEAL = [
  '.sec-head',
  '.steps-row li',
  '.cell',
  '.faq-list details',
  '.page-head > div',
  '.filters',
  '.shot',
  '.panel',
  '.section-title',
  '.history-item',
  '.empty',
  '.tabs',
  '.queue-item',
  '.kpi',
  '.auth .panel',
  '.detail .stage',
  '.aside > *',
  '.viewer',
]

export default function Layout() {
  const { user, logout, isAdmin } = useAuth()
  useScrollReveal(REVEAL)
  const [menuOpen, setMenuOpen] = useState(false)
  const [navOpen, setNavOpen] = useState(false)
  const location = useLocation()
  const isAuthPage = ['/login', '/register'].includes(location.pathname)
  const isHome = location.pathname === '/'
  const navigate = useNavigate()
  const menuRef = useRef(null)

  useEffect(() => { setMenuOpen(false); setNavOpen(false) }, [location.pathname])
  useEffect(() => {
    document.body.classList.toggle('auth-locked', isAuthPage)
    return () => document.body.classList.remove('auth-locked')
  }, [isAuthPage])
  useEffect(() => {
    const isProfile = location.pathname.startsWith('/u/')
    const isShowcase = location.pathname === '/showcase' || location.pathname.startsWith('/mockups/')
    document.body.classList.toggle('is-profile', isProfile)
    document.body.classList.toggle('is-showcase', isShowcase)
    return () => document.body.classList.remove('is-profile', 'is-showcase')
  }, [location.pathname])
  useEffect(() => {
    document.body.classList.toggle('is-home', isHome)
    return () => document.body.classList.remove('is-home')
  }, [isHome])
  useEffect(() => {
    const close = (e) => { if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false) }
    document.addEventListener('mousedown', close)
    return () => document.removeEventListener('mousedown', close)
  }, [])

  return (
    <>
      <header className="topbar">
        <div className="wrap topbar-inner">
          <button className="btn quiet icon-btn mobile-toggle" aria-label="Menu" aria-expanded={navOpen} onClick={() => setNavOpen((o) => !o)}><Menu /></button>
          <Link to="/" className="brand"><span className="brand-mark" aria-hidden="true" />UISpark</Link>
          <nav className={`nav ${navOpen ? 'open' : ''}`} aria-label="Main">
            <NavLink to="/" end>Explore</NavLink>
            <NavLink to="/generate">Generate</NavLink>
            <NavLink to="/showcase">Showcase</NavLink>
            {isAdmin && <NavLink to="/admin">Admin</NavLink>}
          </nav>
          <div className="account" ref={menuRef}>
            {user ? (
              <>
                <Link to="/upload" className="btn secondary small hide-sm"><Upload />Upload</Link>
                <button className={`avatar ${user.avatar_url ? 'has-photo' : ''}`} aria-label="Account menu" aria-expanded={menuOpen} onClick={() => setMenuOpen((o) => !o)}>
                  {user.avatar_url ? <Avatar user={user} size={36} /> : user.name.charAt(0).toUpperCase()}
                </button>
                {menuOpen && (
                  <div className="menu" role="menu">
                    <Link to={`/u/${user.username}`} className="menu-head menu-profile">
                      <Avatar user={user} size={36} />
                      <span className="menu-profile-text"><strong>{user.name}</strong><span className="muted">@{user.username}</span></span>
                    </Link>
                    <hr />
                    <Link to={`/u/${user.username}`}>My profile</Link>
                    <Link to="/upload">Upload a design</Link>
                    <Link to="/me/bookmarks">Bookmarks</Link>
                    <Link to="/me/uploads">My uploads</Link>
                    <Link to="/generate">My projects</Link>
                    <Link to="/me/settings">Profile settings</Link>
                    {isAdmin && <Link to="/admin">Admin dashboard</Link>}
                    <hr />
                    <button onClick={async () => { await logout(); navigate('/') }}>Log out</button>
                  </div>
                )}
              </>
            ) : (
              <>
                <Link to="/login" className="btn quiet small hide-sm">Log in</Link>
                <Link to="/register" className="btn secondary small">Sign up</Link>
              </>
            )}
          </div>
        </div>
      </header>
      <main>
        <Outlet />
      </main>
      {!isAuthPage && (
      <footer className="footer">
        <div className="wrap">
          <div className="footer-cta">
            <div className="sec-label"><h2 className="kicker">Start a project</h2><ArrowDown /></div>
            <div className="footer-cta-copy">
              <p className="statement">Have an idea for a screen? Let Qwen draw the first version.</p>
              <Link to="/generate" className="btn">Start generating</Link>
            </div>
          </div>
          <div className="footer-grid">
            <div className="footer-brand">
              <Link to="/" className="brand"><span className="brand-mark" aria-hidden="true" />UISpark</Link>
              <p>Real UI screens to learn from, and a local AI that designs and codes your own. Browse what works, then build yours.</p>
            </div>
            <div className="footer-col">
              <span className="footer-label">Browse</span>
              <Link to="/">All designs</Link>
              <Link to="/?platform=mobile">Mobile screens</Link>
              <Link to="/?sort=trending">Trending this week</Link>
            </div>
            <div className="footer-col">
              <span className="footer-label">Create</span>
              <Link to="/generate">Generate UI and code</Link>
              <Link to="/upload">Share a design</Link>
              <Link to="/showcase">Community showcase</Link>
            </div>
            <div className="footer-col">
              <span className="footer-label">{user ? 'Your account' : 'Get started'}</span>
              {user ? (
                <>
                  <Link to={`/u/${user.username}`}>My profile</Link>
                  <Link to="/me/bookmarks">Bookmarks</Link>
                  <Link to="/me/uploads">My uploads</Link>
                  <Link to="/me/settings">Profile settings</Link>
                </>
              ) : (
                <>
                  <Link to="/register">Create an account</Link>
                  <Link to="/login">Log in</Link>
                </>
              )}
            </div>
          </div>
          <div className="footer-bar">
            <span>© {new Date().getFullYear()} Md. Bayezid Hasan Siam. All rights reserved.</span>
            <span className="spacer" />
            <a href="#top" onClick={(e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }) }}>Back to top ↑</a>
          </div>
        </div>
      </footer>
      )}
    </>
  )
}
