import { useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
// Photo by Jonathan Borba on Pexels (13451104).
import heroPhoto from '../assets/uispark-hero-photo.webp'
import { Pager, Wall } from '../components/DesignCard'
import { Empty } from '../components/Guards'
import { ArrowDown, Search } from '../components/Icons'
import { label, useApi, useMeta } from '../hooks'

const STEPS = [
  ['Research', 'UISpark searches the web for products like yours and reads their pages for layout, navigation and colour ideas.'],
  ['Plan', 'Qwen, running on your own computer, settles a brand, a palette and what every screen should contain.'],
  ['Design', 'Each screen is drawn as a live preview you can open, compare and share with your team.'],
  ['Code', 'The screens are rewritten in your framework, from React and Vue to Laravel Blade and Flutter, with routing and a README.'],
]

const ico = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round', viewBox: '0 0 24 24' }
const MAKES = [
  [<svg key="w" {...ico}><rect x="3" y="4" width="18" height="15" rx="2.5" /><path d="M3 8.5h18M7 6.3h.01M9.5 6.3h.01" /></svg>, 'Web pages', 'Landing pages, dashboards and admin panels at desktop width.'],
  [<svg key="m" {...ico}><rect x="7" y="2.5" width="10" height="19" rx="2.5" /><path d="M11 18.5h2" /></svg>, 'Mobile screens', 'App screens with status bars and tab bars, sized for a phone.'],
  [<svg key="c" {...ico}><path d="m8.5 8-4 4 4 4M15.5 8l4 4-4 4M13.5 5.5l-3 13" /></svg>, 'Framework code', 'Download a ZIP with pages, styles, routes and setup notes.'],
  [<svg key="p" {...ico}><rect x="3" y="4" width="18" height="13" rx="1.5" /><path d="M8 21h8M12 17v4M7 9l3 2.5L7 14" /></svg>, 'Live previews', 'Open every screen in the browser and compare versions side by side.'],
  [<svg key="l" {...ico}><rect x="5" y="10.5" width="14" height="10" rx="1.5" /><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" /></svg>, 'Private by default', 'Qwen runs on your own computer, so your idea never leaves it.'],
  [<svg key="s" {...ico}><path d="M12 3.5l2.4 5 5.4.6-4 3.7 1.1 5.3L12 15.4l-4.9 2.7 1.1-5.3-4-3.7 5.4-.6z" /></svg>, 'A public showcase', 'Share what you made and see what other makers built.'],
]

const FAQ = [
  ['Does UISpark send my ideas to an online AI service?', 'No. Designs and code are written by a Qwen model running on your own computer through LM Studio or Ollama. Only the optional web research goes online, to look at public pages for inspiration.'],
  ['Which languages and frameworks can it write?', 'HTML with plain CSS, Tailwind or Bootstrap, React, Vue, Next.js, Angular, Laravel Blade, plain PHP, Django, Flask, Flutter, Jetpack Compose and SwiftUI. You can add your own language or framework from the generator.'],
  ['How long does a project take?', 'It depends on your computer. A small model on a CPU needs a few minutes per screen; a larger model on a GPU is much faster. You can leave the page while it works.'],
  ['Can I add screens or domains that are not in the list?', 'Yes. Type a new screen or domain in the generator and it is saved to your own list for next time.'],
  ['Who can see my designs and projects?', 'Uploads are public once an admin approves them. Generated projects stay private until you press Share, and your profile can be made private in settings.'],
]

const COLOR_HEX = {
  red: '#e5484d', orange: '#f76b15', yellow: '#ffc53d', green: '#30a46c', teal: '#12a594', blue: '#3e63dd',
  purple: '#8e4ec6', pink: '#d6409f', brown: '#a07553', black: '#1c1c1f', white: '#ffffff', gray: '#8b8d98',
}

export default function Explore() {
  const [params, setParams] = useSearchParams()
  const meta = useMeta()
  const [q, setQ] = useState(params.get('q') || '')
  const [idea, setIdea] = useState('')
  const [platform, setPlatform] = useState('web')
  const navigate = useNavigate()

  const filters = Object.fromEntries(['q', 'category', 'platform', 'screen_type', 'color', 'tag', 'sort', 'page'].map((k) => [k, params.get(k) || '']))
  const key = params.toString()
  const { data, loading, error } = useApi('/designs', filters, [key])

  // Debounce the search box into the URL
  useEffect(() => {
    if (q === (params.get('q') || '')) return
    const t = setTimeout(() => update({ q }), 350)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q])

  function update(patch) {
    const next = new URLSearchParams(params)
    Object.entries(patch).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)))
    if (!('page' in patch)) next.delete('page')
    setParams(next, { replace: true })
  }
  const toggle = (k, v) => update({ [k]: filters[k] === v ? '' : v })
  const anyFilter = ['q', 'category', 'platform', 'screen_type', 'color', 'tag'].some((k) => filters[k])
  const total = data?.meta?.total

  function startProject(e) {
    e.preventDefault()
    const next = new URLSearchParams()
    if (idea.trim()) next.set('prompt', idea.trim())
    if (platform !== 'web') next.set('platform', platform)
    navigate(`/generate${next.toString() ? `?${next}` : ''}`)
  }

  return (
    <>
      <section className="hero-x">
        <div className="wrap hero-x-inner">
          <div className="hero-x-copy">
            <p className="kicker">UI inspiration and generation</p>
            <h1>Screen design and code, drawn by a local AI</h1>
            <label className="line-search">
              <span className="sr-only">Search designs</span>
              <Search />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search screens: checkout, pharmacy, dark dashboard" />
            </label>
          </div>
        </div>
        <img
          className="hero-x-image"
          src={heroPhoto}
          alt="A designer studies a layout on a desktop monitor"
          width={1600}
          height={1067}
          fetchPriority="high"
        />
        <form className="hero-x-form" onSubmit={startProject}>
          <h2 className="kicker">Start a project today</h2>
          <div className="line-fields">
            <label className="line-field wide">
              <span>What are you building?</span>
              <input value={idea} onChange={(e) => setIdea(e.target.value)} placeholder="A booking app for a small dental clinic" />
            </label>
            <label className="line-field">
              <span>Platform</span>
              <select value={platform} onChange={(e) => setPlatform(e.target.value)}>
                <option value="web">Web</option>
                <option value="mobile">Mobile</option>
                <option value="tablet">Tablet</option>
              </select>
            </label>
            <button className="btn outline-light">Open the generator</button>
          </div>
        </form>
      </section>

      <section className="sec" id="mission">
        <div className="wrap">
          <div className="sec-head">
            <div className="sec-label"><h2 className="kicker">About UISpark</h2><ArrowDown /></div>
            <p className="statement">We help makers get past the blank page, from a single sentence to designed screens and working code.</p>
          </div>
          <ol className="steps-row">
            {STEPS.map(([title, text], i) => (
              <li key={title}>
                <span className="step-no">{String(i + 1).padStart(2, '0')}</span>
                <h3>{title}</h3>
                <p>{text}</p>
              </li>
            ))}
          </ol>
          <div className="sec-foot"><Link to="/generate" className="btn secondary">Try the generator</Link></div>
        </div>
      </section>

      <section className="sec sec-rust">
        <div className="wrap">
          <div className="sec-head">
            <div className="sec-label"><h2 className="kicker">What you can make</h2><ArrowDown /></div>
            <p className="statement">Screens, previews and code from one description</p>
          </div>
          <div className="cell-grid">
            {MAKES.map(([icon, title, text]) => (
              <div key={title} className="cell">
                <span className="cell-icon" aria-hidden="true">{icon}</span>
                <h3>{title}</h3>
                <p>{text}</p>
              </div>
            ))}
          </div>
          <div className="sec-foot"><Link to="/generate" className="btn outline-light">Start generating</Link></div>
        </div>
      </section>

      <section className="sec" id="design-library">
        <div className="wrap library">
          <div className="sec-head">
            <div className="sec-label"><h2 className="kicker">Design library</h2><ArrowDown /></div>
            <p className="statement">Find a screen to spark your next idea</p>
          </div>
        <div className="domains" role="group" aria-label="Domains">
          <button className="domain" aria-pressed={!filters.category} onClick={() => update({ category: '' })}>All domains</button>
          {meta?.categories.map((c) => (
            <button key={c.id} className="domain" aria-pressed={filters.category === c.slug} onClick={() => toggle('category', c.slug)}>
              <span aria-hidden="true">{c.icon}</span>{c.name}<span className="count">{c.designs_count}</span>
            </button>
          ))}
        </div>

        <div className="filters">
        <div className="segmented" role="group" aria-label="Platform">
          <button aria-pressed={!filters.platform} onClick={() => update({ platform: '' })}>All</button>
          {(meta?.platforms || []).map((p) => <button key={p} aria-pressed={filters.platform === p} onClick={() => toggle('platform', p)}>{label(p)}</button>)}
        </div>
        <select className="select" aria-label="Screen type" value={filters.screen_type} onChange={(e) => update({ screen_type: e.target.value })}>
          <option value="">Any screen</option>
          {(meta?.screen_types || []).map((s) => <option key={s} value={s}>{label(s)}</option>)}
        </select>
        <div className="colors" role="group" aria-label="Color">
          {(meta?.colors || []).map((c) => (
            <button key={c} className="color-dot" title={label(c)} aria-label={`${label(c)} designs`} aria-pressed={filters.color === c}
              style={{ background: COLOR_HEX[c] }} onClick={() => toggle('color', c)} />
          ))}
        </div>
        <span className="spacer" />
        {total !== undefined && <span className="result-count">{total} {total === 1 ? 'design' : 'designs'}</span>}
        <select className="select" aria-label="Sort" value={filters.sort || 'latest'} onChange={(e) => update({ sort: e.target.value === 'latest' ? '' : e.target.value })}>
          <option value="latest">Newest</option>
          <option value="trending">Trending this week</option>
          <option value="popular">Most liked</option>
          <option value="most_viewed">Most viewed</option>
        </select>
        {anyFilter && <button className="btn quiet small" onClick={() => { setQ(''); setParams({}, { replace: true }) }}>Clear filters</button>}
      </div>

      {filters.tag && <p className="muted" style={{ marginBottom: 16 }}>Tagged “{filters.tag}”</p>}

      {error ? (
        <Empty title="Couldn't load designs">{error.message}. Check that the API is running at the address in your .env file.</Empty>
      ) : data && data.data.length === 0 ? (
        <Empty title="No designs match these filters" action={<Link className="btn" to={`/generate?prompt=${encodeURIComponent(filters.q || '')}`}>Generate a mockup instead</Link>}>
          Try a broader search, or have UISpark draw a first idea for you.
        </Empty>
      ) : (
        <>
          <Wall designs={data?.data || []} loading={loading} />
          <Pager meta={data?.meta} onPage={(p) => { update({ page: String(p) }); document.getElementById('design-library')?.scrollIntoView({ behavior: 'smooth' }) }} />
        </>
      )}
        </div>
      </section>


      <section className="sec sec-dark">
        <div className="wrap">
          <div className="sec-head">
            <div className="sec-label"><h2 className="kicker">Questions</h2><ArrowDown /></div>
            <p className="statement">What makers ask before they start</p>
          </div>
          <div className="faq-list">
            {FAQ.map(([qn, ans], i) => (
              <details key={qn} open={i === 0}>
                <summary>{qn}<span className="faq-icon" aria-hidden="true" /></summary>
                <p>{ans}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}
