import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Pager } from '../components/DesignCard'
import { Empty } from '../components/Guards'
import Avatar from '../components/Avatar'
import { ArrowDown, Download, External } from '../components/Icons'
import { label, timeAgo, useApi } from '../hooks'
import { DesignNote, downloadHtml, openHtml, Preview } from './Generate'

const screensOf = (g) => (g.screens || []).length || 1

function ShowcaseCard({ g, index }) {
  const palette = (g.design?.palette || []).filter(Boolean).slice(0, 5)
  const brand = g.design?.brand || g.prompt
  const mobile = g.platform === 'mobile'
  return (
    <Link to={`/mockups/${g.id}`} className="sc-card">
      <div className="sc-poster" style={palette.length ? { '--p1': palette[0], '--p2': palette[1] || palette[0] } : undefined}>
        <span className="sc-no">{String(index).padStart(2, '0')}</span>
        <div className={`sc-device ${mobile ? 'is-mobile' : ''}`} aria-hidden="true">
          <i /><i /><i />
        </div>
        {palette.length > 0 && (
          <span className="sc-swatches" aria-hidden="true">{palette.map((c, i) => <span key={i} style={{ background: c }} />)}</span>
        )}
      </div>
      <div className="sc-body">
        <h3 className="clamp-1">{brand}</h3>
        <p className="clamp-2">{g.prompt}</p>
        <span className="sc-meta">
          {[g.design?.framework_name, label(g.platform), `${screensOf(g)} screen${screensOf(g) === 1 ? '' : 's'}`].filter(Boolean).join(' · ')}
        </span>
      </div>
      <div className="sc-foot">
        <span className="sc-author">
          {g.user && <Avatar user={g.user} size={26} />}
          <span>{g.user?.name || 'Someone'}</span>
        </span>
        <span className="sc-time">{timeAgo(g.created_at)}</span>
      </div>
    </Link>
  )
}

export default function Showcase() {
  const [page, setPage] = useState(1)
  const { data, loading } = useApi('/generations/public', { page }, [page])
  const total = data?.meta?.total
  const perPage = data?.meta?.per_page || data?.data?.length || 12

  return (
    <div className="sc">
      <section className="sc-hero">
        <div className="wrap sc-hero-inner">
          <div>
            <p className="kicker">Showcase</p>
            <h1>Community mockups</h1>
            <p className="sc-lead">Screens that makers generated with UISpark and chose to share. Open one to preview every screen, download the HTML or remix the idea.</p>
          </div>
          <div className="sc-hero-side">
            <dl className="sc-count"><dt>Shared mockups</dt><dd>{total ?? '–'}</dd></dl>
            <Link to="/generate" className="btn">Generate your own</Link>
          </div>
        </div>
      </section>

      <section className="sec sc-list">
        <div className="wrap">
          <div className="sec-head">
            <div className="sec-label"><h2 className="kicker">Latest</h2><ArrowDown /></div>
            <p className="statement">Ideas from the community, newest first</p>
          </div>

          {loading && !data ? (
            <div className="sc-grid">{[0, 1, 2].map((i) => <div key={i} className="skeleton" style={{ height: 380 }} />)}</div>
          ) : !data?.data?.length ? (
            <div className="sc-empty">
              <h3>Nothing shared yet</h3>
              <p>Generate a mockup, then press Share to add it here for everyone to see.</p>
              <Link to="/generate" className="btn">Generate a mockup</Link>
            </div>
          ) : (
            <>
              <div className="sc-grid">
                {data.data.map((g, i) => <ShowcaseCard key={g.id} g={g} index={(page - 1) * perPage + i + 1} />)}
              </div>
              <Pager meta={data.meta} onPage={(p) => { setPage(p); window.scrollTo({ top: 0, behavior: 'smooth' }) }} />
            </>
          )}
        </div>
      </section>
    </div>
  )
}

export function MockupView() {
  const { id } = useParams()
  const { data, error } = useApi(`/generations/${id}`)
  if (error) return <div className="wrap" style={{ padding: '60px 0' }}><Empty title="Mockup not found" action={<Link className="btn" to="/showcase">Back to showcase</Link>}>It may be private or deleted.</Empty></div>
  if (!data) return <div className="wrap" style={{ padding: 40 }}><div className="skeleton" style={{ height: 600 }} /></div>
  const g = data.data

  return (
    <div className="wrap" style={{ paddingBottom: 40 }}>
      <div className="page-head">
        <div>
          <span className="eyebrow">Shared mockup</span>
          <h1>{g.prompt}</h1>
          <p>{label(g.platform)} {label(g.screen_type).toLowerCase()} screen in the {g.style} style, shared by {g.user ? <Link to={`/u/${g.user.username}`}>{g.user.name}</Link> : 'someone'}.</p>
        </div>
        <span className="spacer" />
        <div className="row">
          <button className="btn secondary" onClick={() => openHtml(g.html)}><External />Open full size</button>
          <button className="btn secondary" onClick={() => downloadHtml(g.html, `uispark-mockup-${g.id}.html`)}><Download />Download HTML</button>
          <Link className="btn" to={`/generate?prompt=${encodeURIComponent(g.prompt)}&platform=${g.platform}&screen_type=${g.screen_type}`}>Remix</Link>
        </div>
      </div>
      <DesignNote design={g.design} compact />
      <div className="viewer" style={{ marginTop: 12 }}><div className="viewer-stage"><Preview generation={g} /></div></div>
    </div>
  )
}
