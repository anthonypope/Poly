import * as React from 'react'


const FORMSPREE_ENDPOINT = 'https://formspree.io/f/mnnzlpaw'


const MAILTO_FALLBACK = 'info@atelier7llc.com'


type Option = { label: string; value: string; note?: string }


const solutions: Option[] = [
  { label: 'Single-Unit Studio (320–480 sf)', value: 'studio', note: 'ADUs, rentals, suites' },
  { label: 'Stacked Living (640–1,280 sf)', value: 'stacked', note: '2–4 modules, mid-century' },
  { label: 'Community Cluster', value: 'cluster', note: 'Parks, markets, incubators' },
  { label: 'Rapid Response Clinic', value: 'clinic', note: 'Deployable healthcare' },
  { label: 'R&D / Specialty Lab', value: 'lab', note: 'High-tolerance spaces' },
]


const finishes: Option[] = [
  { label: 'Economy', value: 'economy' },
  { label: 'Standard', value: 'standard' },
  { label: 'Luxury', value: 'luxury' },
]


const pcms: Option[] = [
  { label: 'None', value: 'none' },
  { label: 'PCM Wall Panels', value: 'pcm-walls' },
  { label: 'PCM Roof Panels', value: 'pcm-roof' },
  { label: 'PCM Walls + Roof', value: 'pcm-both' },
]


export default function Configurator(){
  const [form, setForm] = React.useState({
    solution: 'studio', modules: 2, finish: 'standard', pcm: 'none',
    location: '', timeline: '3-6 months', name: '', email: '', notes: ''
  })
  const [status, setStatus] = React.useState<string | null>(null)
  const [loading, setLoading] = React.useState(false)
  function update(k: keyof typeof form, v: any){ setForm(s=>({...s,[k]:v})) }
  const estimate = React.useMemo(()=>{
    const baseMap: Record<string, number> = { studio:120000, stacked:240000, cluster:800000, clinic:450000, lab:600000 }
    const base = baseMap[form.solution] ?? 180000
    const modAdj = Math.max(1, form.modules * 0.85)
    const finishAdj = ({ economy:0.9, standard:1.0, luxury:1.25 } as any)[form.finish] ?? 1.0
    const pcmAdj = ({ none:1.0, 'pcm-walls':1.06, 'pcm-roof':1.04, 'pcm-both':1.1 } as any)[form.pcm] ?? 1.0
    const low = base * modAdj * finishAdj * pcmAdj * 0.9
    const high = base * modAdj * finishAdj * pcmAdj * 1.15
    return { low: Math.round(low/1000)*1000, high: Math.round(high/1000)*1000 }
  }, [form])
  async function onSubmit(e: React.FormEvent){
    e.preventDefault()
    const payload = {
      name: form.name, email: form.email, location: form.location,
      message: [`Configurator Inquiry`,
        `Solution: ${form.solution}`,
        `Modules: ${form.modules}`,
        `Finish: ${form.finish}`,
        `PCM: ${form.pcm}`,
        `Timeline: ${form.timeline}`,
        `Est. Budget: $${new Intl.NumberFormat().format(estimate.low)} - $${new Intl.NumberFormat().format(estimate.high)}`,
        ``,
        `Notes:`, form.notes].join('\n')
    } as any
    setLoading(true); setStatus(null)
    if (FORMSPREE_ENDPOINT){
      try {
        const res = await fetch(FORMSPREE_ENDPOINT, { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(payload) })
        if (!res.ok){ const t = await res.text(); setStatus(`Server responded ${res.status}: ${t}`) }
        else { setStatus('Sent! We’ll be in touch shortly.') }
      } catch(e:any){ setStatus(e?.message || 'Network error') }
      finally { setLoading(false) }
    } else {
      const subject = encodeURIComponent('New Configurator Inquiry')
      const body = encodeURIComponent(`Name: ${payload.name}\nEmail: ${payload.email}\nLocation: ${payload.location}\n\n${payload.message}`)
      window.location.href = `mailto:${MAILTO_FALLBACK}?subject=${subject}&body=${body}`
      setLoading(false); setStatus('Opening your email client…')
    }
  }
  const s = {
    wrap:{background:'#fff',color:'#111',border:'1px solid rgba(0,0,0,0.1)',borderRadius:16,padding:24,width:'min(960px,100%)',boxShadow:'0 10px 30px rgba(0,0,0,0.07)'},
    h1:{fontSize:22,fontWeight:600,margin:0}, p:{margin:'8px 0 16px',lineHeight:1.5},
    grid2:{display:'grid',gap:16,gridTemplateColumns:'1fr 1fr'}, grid3:{display:'grid',gap:16,gridTemplateColumns:'1fr 1fr 1fr'},
    label:{fontSize:12,fontWeight:600}, input:{border:'1px solid #d1d5db',borderRadius:12,padding:'10px 12px',width:'100%'},
    select:{border:'1px solid #d1d5db',borderRadius:12,padding:'10px 12px',width:'100%',background:'#fff'},
    area:{border:'1px solid #d1d5db',borderRadius:12,padding:'10px 12px',width:'100%',minHeight:96},
    budget:{background:'#f5f5f5',border:'1px solid #e5e7eb',borderRadius:12,padding:12},
    buttonRow:{display:'flex',gap:12,alignItems:'center',flexWrap:'wrap'},
    btn:{background:'#111',color:'#fff',padding:'10px 16px',borderRadius:16,border:'none',cursor:'pointer',fontWeight:600},
    ghost:{background:'#fff',color:'#111',padding:'10px 16px',borderRadius:16,border:'1px solid #e5e7eb',cursor:'pointer'}
  } as const
  return (
    <form onSubmit={onSubmit} style={s.wrap as React.CSSProperties}>
      <h1 style={s.h1}>Container Configurator</h1>
      <p style={s.p}>Choose a path, estimate a budget, and send it to our team.</p>
      <div style={s.grid2 as React.CSSProperties}>
        <div><div style={s.label}>Solution</div>
          <select style={s.select as React.CSSProperties} value={form.solution} onChange={e=>update('solution', e.target.value)}>
            {solutions.map(o=>(<option key={o.value} value={o.value}>{o.label}</option>))}
          </select>
        </div>
        <div><div style={s.label}>Modules</div>
          <input type='number' min={1} max={20} style={s.input as React.CSSProperties} value={form.modules} onChange={e=>update('modules', Math.max(1, Math.min(20, Number(e.target.value)||1)))} />
        </div>
      </div>
      <div style={{height:16}} />
      <div style={s.grid3 as React.CSSProperties}>
        <div><div style={s.label}>Finish Level</div>
          <select style={s.select as React.CSSProperties} value={form.finish} onChange={e=>update('finish', e.target.value)}>
            {finishes.map(o=>(<option key={o.value} value={o.value}>{o.label}</option>))}
          </select>
        </div>
        <div><div style={s.label}>PCM Option</div>
          <select style={s.select as React.CSSProperties} value={form.pcm} onChange={e=>update('pcm', e.target.value)}>
            {pcms.map(o=>(<option key={o.value} value={o.value}>{o.label}</option>))}
          </select>
        </div>
        <div><div style={s.label}>Timeline</div>
          <select style={s.select as React.CSSProperties} value={form.timeline} onChange={e=>update('timeline', e.target.value)}>
            {['3-6 months','6-9 months','9-12 months','ASAP'].map(t=>(<option key={t} value={t}>{t}</option>))}
          </select>
        </div>
      </div>
      <div style={{height:16}} />
      <div style={s.budget as React.CSSProperties}>
        <div style={{fontSize:12,color:'#6b7280'}}>Estimated Budget</div>
        <div style={{fontSize:22,fontWeight:700}}>${new Intl.NumberFormat().format(estimate.low)} – ${new Intl.NumberFormat().format(estimate.high)}</div>
        <div style={{fontSize:11,color:'#6b7280'}}>Range reflects scope/finish/PCM selections. Final pricing follows site + code review.</div>
      </div>
      <div style={{height:16}} />
      <div style={s.grid2 as React.CSSProperties}>
        <div><div style={s.label}>Project Location</div>
          <input style={s.input as React.CSSProperties} placeholder='City, State' value={form.location} onChange={e=>update('location', e.target.value)} />
        </div>
        <div><div style={s.label}>Your Name</div>
          <input style={s.input as React.CSSProperties} placeholder='Full name' required value={form.name} onChange={e=>update('name', e.target.value)} />
        </div>
        <div><div style={s.label}>Email</div>
          <input type='email' style={s.input as React.CSSProperties} placeholder='you@company.com' required value={form.email} onChange={e=>update('email', e.target.value)} />
        </div>
        <div><div style={s.label}>Notes</div>
          <textarea style={s.area as React.CSSProperties} placeholder='Site constraints, goals, must-haves…' value={form.notes} onChange={e=>update('notes', e.target.value)} />
        </div>
      </div>
      <div style={{height:16}} />
      <div style={s.buttonRow as React.CSSProperties}>
        <button type='submit' style={s.btn as React.CSSProperties} disabled={loading}>{loading ? 'Sending…' : 'Send inquiry'}</button>
        <a href={'mailto:'+MAILTO_FALLBACK} style={s.ghost as React.CSSProperties}>Email us</a>
        {status && <span style={{fontSize:12,color:'#6b7280'}}>{status}</span>}
      </div>
    </form>
  )
}