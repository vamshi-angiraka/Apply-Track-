import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CalendarDays, Check, ChevronLeft, ChevronRight, Download, Plus } from 'lucide-react';

const statuses = ['Saved', 'Applied', 'Assessment', 'Interview', 'Offer', 'Rejected', 'Withdrawn'];
const format = value => value ? new Date(value).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' }) : '—';
const localDate = value => { const d = new Date(value); return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16); };
const dayKey = value => { const d = new Date(value); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };

function useResource(api, path) {
  const [data, setData] = useState(null), [error, setError] = useState(''), [loading, setLoading] = useState(true), [version, setVersion] = useState(0);
  useEffect(() => {
    let active = true; setLoading(true); setError('');
    api(path).then(result => { if (active) setData(result.data); }).catch(err => { if (active) setError(err.message); }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [api, path, version]);
  return { data, error, loading, reload: () => setVersion(value => value + 1) };
}
function Header({ eyebrow, title, description, children }) {
  return <div className="page-head"><div><div className="page-eyebrow">{eyebrow}</div><h1>{title}</h1><p>{description}</p></div>{children}</div>;
}
function ErrorMessage({ children }) { return children ? <div role="alert" className="alert">{children}</div> : null; }
function State({ resource, children }) {
  if (resource.loading) return <div className="loading">Loading your workspace...</div>;
  if (resource.error) return <ErrorMessage>{resource.error}</ErrorMessage>;
  return children;
}

export function ActivityTimeline({ api, applicationId, version }) {
  const resource = useResource(api, `/applications/${applicationId}/activity?refresh=${version}`);
  return <section className="card interview-section"><div className="card-head"><div><h2>Activity</h2><p>Changes recorded from now on. Older records may not have history.</p></div></div>
    <State resource={resource}>{resource.data?.length ? <div className="activity-list">{resource.data.map(item => <div className="activity-item" key={item._id}><span className="activity-dot"/><div><strong>{item.message}</strong><span>{format(item.createdAt)}</span></div></div>)}</div> : <div className="inline-empty">No activity recorded yet.</div>}</State>
  </section>;
}

export function FollowUpComposer({ api, applicationId, onSaved }) {
  const [open, setOpen] = useState(false), [title, setTitle] = useState(''), [dueAt, setDueAt] = useState(''), [busy, setBusy] = useState(false), [error, setError] = useState('');
  async function submit(event) {
    event.preventDefault(); setError('');
    if (!dueAt || Number.isNaN(new Date(dueAt).getTime())) return setError('Enter a valid date and time.');
    setBusy(true);
    try { await api(`/applications/${applicationId}/followups`, { method: 'POST', body: { title, dueAt: new Date(dueAt).toISOString() } }); setTitle(''); setDueAt(''); setOpen(false); onSaved?.(); }
    catch (err) { setError(err.message); } finally { setBusy(false); }
  }
  return <section className="card interview-section"><div className="card-head"><div><h2>Follow-ups</h2><p>Keep track of your next action. No notifications are sent.</p></div><button className="button secondary" onClick={() => setOpen(!open)}>{open ? 'Cancel' : <><Plus size={16}/> Add follow-up</>}</button></div>
    {open && <form className="interview-form" onSubmit={submit}><ErrorMessage>{error}</ErrorMessage><div className="form-grid"><label className="field"><span>Task *</span><input required maxLength="200" value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g. Follow up with recruiter"/></label><label className="field"><span>Due date and time *</span><input required type="datetime-local" value={dueAt} onChange={e => setDueAt(e.target.value)}/></label></div><div className="form-actions"><button disabled={busy} className="button">{busy ? 'Saving...' : 'Save follow-up'}</button></div></form>}
    <div className="inline-empty"><Link className="view-link" to="/followups">Manage all follow-ups <ArrowRight size={15}/></Link></div>
  </section>;
}

export function FollowUps({ api }) {
  const resource = useResource(api, '/followups');
  const [editing, setEditing] = useState(null), [title, setTitle] = useState(''), [dueAt, setDueAt] = useState(''), [error, setError] = useState(''), [busy, setBusy] = useState(false);
  async function update(item, body) { setBusy(true); setError(''); try { await api(`/followups/${item._id}`, { method: 'PATCH', body }); setEditing(null); resource.reload(); } catch (err) { setError(err.message); } finally { setBusy(false); } }
  async function remove(item) { if (!window.confirm('Delete this follow-up?')) return; setBusy(true); try { await api(`/followups/${item._id}`, { method: 'DELETE' }); resource.reload(); } catch (err) { setError(err.message); } finally { setBusy(false); } }
  const today = dayKey(new Date());
  const groups = [['Overdue', item => !item.completed && dayKey(item.dueAt) < today], ['Due today', item => !item.completed && dayKey(item.dueAt) === today], ['Upcoming', item => !item.completed && dayKey(item.dueAt) > today], ['Completed', item => item.completed]];
  return <><Header eyebrow="YOUR NEXT STEPS" title="Follow-ups" description="A clear view of the things you want to do next."><Link className="button secondary" to="/applications">Browse applications <ArrowRight size={15}/></Link></Header><ErrorMessage>{error}</ErrorMessage><State resource={resource}>
    <p className="workspace-note">In-app task list only · No email or push reminders are sent. Showing up to 500 tasks.</p>
    {groups.map(([label, predicate]) => { const items = (resource.data || []).filter(predicate); return <section className="card workspace-section" key={label}><div className="card-head"><div><h2>{label} <span className="count-pill">{items.length}</span></h2></div></div>{items.length ? items.map(item => <div className="task-row" key={item._id}>
      {editing === item._id ? <form className="task-edit" onSubmit={e => { e.preventDefault(); if (!dueAt || Number.isNaN(new Date(dueAt).getTime())) return setError('Enter a valid date and time.'); update(item, { title, dueAt: new Date(dueAt).toISOString() }); }}><label className="field"><span>Task</span><input required maxLength="200" value={title} onChange={e => setTitle(e.target.value)}/></label><label className="field"><span>Due date</span><input type="datetime-local" required value={dueAt} onChange={e => setDueAt(e.target.value)}/></label><button className="button" disabled={busy}>Save</button><button type="button" className="button secondary" onClick={() => setEditing(null)}>Cancel</button></form> : <><button className={'task-check ' + (item.completed ? 'checked' : '')} disabled={busy} onClick={() => update(item, { completed: !item.completed })} aria-label={item.completed ? 'Mark incomplete' : 'Mark complete'}>{item.completed && <Check size={14}/>}</button><div className="row-main"><strong>{item.title}</strong><span>{item.applicationId?.company || 'Application'} · {item.applicationId?.role} · {format(item.dueAt)}</span></div>{item.applicationId && <Link className="view-link" to={`/applications/${item.applicationId._id}`}>View</Link>}<button className="clear-button" onClick={() => { setEditing(item._id); setTitle(item.title); setDueAt(localDate(item.dueAt)); }}>Edit</button><button className="clear-button danger-text" disabled={busy} onClick={() => remove(item)}>Delete</button></>}
    </div>) : <div className="inline-empty">No {label.toLowerCase()} follow-ups.</div>}</section>; })}
  </State></>;
}

export function Pipeline({ api }) {
  const [page, setPage] = useState(1), [search, setSearch] = useState(''), [error, setError] = useState(''), [saving, setSaving] = useState('');
  const [data, setData] = useState(null), [loading, setLoading] = useState(true), [version, setVersion] = useState(0);
  useEffect(() => { let active = true; const timer = setTimeout(() => { setLoading(true); api(`/applications?page=${page}&search=${encodeURIComponent(search)}`).then(result => { if (active) setData(result); }).catch(err => { if (active) setError(err.message); }).finally(() => { if (active) setLoading(false); }); }, 250); return () => { active = false; clearTimeout(timer); }; }, [api, page, search, version]);
  async function move(item, status) { if (item.status === status || saving) return; setError(''); setSaving(item._id); try { await api(`/applications/${item._id}`, { method: 'PATCH', body: { status } }); setVersion(v => v + 1); } catch (err) { setError(err.message); } finally { setSaving(''); } }
  return <><Header eyebrow="YOUR PIPELINE" title="Application board" description="Move opportunities through your journey, one step at a time."><Link className="button" to="/applications/new"><Plus size={16}/> Add application</Link></Header><ErrorMessage>{error}</ErrorMessage><div className="board-toolbar card"><div><strong>Pipeline overview</strong><p>Showing one page of applications at a time. Use the status menu or drag a card to move it.</p></div><input aria-label="Search pipeline" placeholder="Search company or role..." value={search} onChange={e => { setSearch(e.target.value); setPage(1); }}/><Link className="button secondary" to="/applications">Table view</Link></div>
    {loading && !data ? <div className="loading">Loading applications...</div> : <div className="board">{statuses.map(status => { const items = (data?.data || []).filter(item => item.status === status); return <section className="board-column" key={status} onDragOver={e => e.preventDefault()} onDrop={e => { e.preventDefault(); const item = data?.data.find(a => a._id === e.dataTransfer.getData('text/plain')); if (item) move(item, status); }}><div className="board-heading"><span className={'board-dot '+status.toLowerCase()}/><strong>{status}</strong><span>{items.length}</span></div>{items.map(item => <article className="board-card" key={item._id} draggable={!saving} onDragStart={e => e.dataTransfer.setData('text/plain', item._id)}><Link to={`/applications/${item._id}`}><strong>{item.role}</strong><span>{item.company}</span></Link><p>{[item.location, item.workMode].filter(Boolean).join(' · ') || 'Location not specified'}</p><small>Applied {new Date(item.appliedAt).toLocaleDateString()}</small><label>Move to <select aria-label={`Change status for ${item.role} at ${item.company}`} value={item.status} disabled={!!saving} onChange={e => move(item, e.target.value)}>{statuses.map(s => <option key={s}>{s}</option>)}</select></label></article>)}{!items.length && <div className="board-empty">No applications on this page</div>}</section>; })}</div>}
    {data && <div className="pagination board-pagination"><span>{data.meta.total} total applications · Page {data.meta.page} of {Math.max(data.meta.pages, 1)}</span><div><button disabled={page <= 1 || loading} onClick={() => setPage(page - 1)}>Previous</button><button disabled={page >= data.meta.pages || loading} onClick={() => setPage(page + 1)}>Next</button></div></div>}
  </>;
}

export function CalendarPage({ api }) {
  const [month, setMonth] = useState(() => new Date(new Date().getFullYear(), new Date().getMonth(), 1)), [selected, setSelected] = useState(() => dayKey(new Date()));
  const from = new Date(month.getFullYear(), month.getMonth(), 1).toISOString();
  const to = new Date(month.getFullYear(), month.getMonth() + 1, 1).toISOString();
  const resource = useResource(api, `/interviews?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`);
  const first = new Date(month.getFullYear(), month.getMonth(), 1), offset = (first.getDay() + 6) % 7, days = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const rows = Array.from({ length: Math.ceil((offset + days) / 7) * 7 }, (_, i) => i - offset + 1);
  const events = resource.data || [], selectedEvents = events.filter(event => dayKey(event.scheduledAt) === selected);
  function navigate(n) { setMonth(new Date(month.getFullYear(), month.getMonth() + n, 1)); }
  return <><Header eyebrow="YOUR SCHEDULE" title="Interview calendar" description="Your conversations, organized around your time."><Link className="button secondary" to="/interviews">Agenda view</Link></Header><State resource={resource}><div className="calendar-layout"><section className="card calendar-card"><div className="calendar-head"><div><h2>{month.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}</h2><p>Times shown in your local timezone</p></div><div className="calendar-controls"><button className="icon-button" aria-label="Previous month" onClick={() => navigate(-1)}><ChevronLeft size={18}/></button><button className="button secondary" onClick={() => { const now = new Date(); setMonth(new Date(now.getFullYear(), now.getMonth(), 1)); setSelected(dayKey(now)); }}>Today</button><button className="icon-button" aria-label="Next month" onClick={() => navigate(1)}><ChevronRight size={18}/></button></div></div><div className="calendar-grid">{['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(day => <div className="calendar-weekday" key={day}>{day}</div>)}{rows.map((day, index) => { if (day < 1 || day > days) return <div className="calendar-blank" key={index}/>; const key = dayKey(new Date(month.getFullYear(), month.getMonth(), day)), count = events.filter(event => dayKey(event.scheduledAt) === key).length; return <button key={key} className={'calendar-day '+(selected === key ? 'selected' : '')} onClick={() => setSelected(key)} aria-label={`${key}, ${count} interviews`}><span>{day}</span>{count > 0 && <small>{count} {count === 1 ? 'interview' : 'interviews'}</small>}</button>; })}</div></section><aside className="card selected-day"><div className="card-head"><div><div className="page-eyebrow">SELECTED DAY</div><h2>{new Date(selected+'T12:00:00').toLocaleDateString(undefined, { weekday:'long', month:'short', day:'numeric' })}</h2></div><CalendarDays size={19}/></div>{selectedEvents.length ? selectedEvents.map(item => <Link className="calendar-event" key={item._id} to={`/applications/${item.applicationId?._id}`}><strong>{item.round}</strong><span>{item.applicationId?.company} · {item.applicationId?.role}</span><small>{format(item.scheduledAt)} {item.mode ? `· ${item.mode}` : ''}</small></Link>) : <div className="empty"><p>No interviews scheduled for this day.</p></div>}</aside></div></State></>;
}

export function Analytics({ api }) {
  const [range, setRange] = useState('all'), [exporting, setExporting] = useState(false), [error, setError] = useState(''), [message, setMessage] = useState('');
  const resource = useResource(api, `/analytics?range=${range}`), d = resource.data;
  async function download() { setExporting(true); setError(''); setMessage(''); try { const res = await fetch('/api/export/applications.csv', { credentials: 'include' }); if (!res.ok) throw new Error('Could not export your applications.'); const blob = await res.blob(), url = URL.createObjectURL(blob), link = document.createElement('a'); link.href = url; link.download = 'applytrack-applications.csv'; link.click(); setTimeout(() => URL.revokeObjectURL(url), 1000); setMessage('Your application export is ready.'); } catch (err) { setError(err.message); } finally { setExporting(false); } }
  const percent = (n, denominator) => denominator ? `${Math.round(n / denominator * 100)}%` : '—';
  return <><Header eyebrow="YOUR INSIGHTS" title="Analytics" description="See the bigger picture of your job search."><button className="button secondary" disabled={exporting} onClick={download}><Download size={16}/> {exporting ? 'Exporting...' : 'Export all applications'}</button></Header><ErrorMessage>{error}</ErrorMessage>{message && <div role="status" className="success">{message}</div>}<div className="analytics-toolbar"><span>Based on application date. Export includes all applications.</span><select aria-label="Analytics date range" value={range} onChange={e => setRange(e.target.value)}><option value="all">All time</option><option value="30">Last 30 days</option><option value="90">Last 90 days</option></select></div><State resource={resource}>{d && <><div className="stats-grid analytics-stats"><div className="card stat"><div className="stat-label">Applications</div><div className="stat-number">{d.total}</div><div className="stat-note">Applied in selected period</div></div><div className="card stat"><div className="stat-label">Interview rounds</div><div className="stat-number">{d.interviews}</div><div className="stat-note">For selected applications</div></div><div className="card stat"><div className="stat-label">Offer rate</div><div className="stat-number">{percent(d.counts.Offer || 0, d.total)}</div><div className="stat-note">Offers ÷ applications</div></div><div className="card stat"><div className="stat-label">Interview to offer</div><div className="stat-number">{percent(d.interviewedOffers, d.interviewedApplications)}</div><div className="stat-note">Offers with interview ÷ applications with interview</div></div></div><div className="analytics-grid"><Breakdown title="Status breakdown" subtitle="Where applications currently stand" values={d.counts}/><Breakdown title="Application trend" subtitle="Applications by month applied" values={d.monthly}/><Breakdown title="Opportunity sources" subtitle="How you found each role" values={d.sources}/><Breakdown title="Work modes" subtitle="How these roles are structured" values={d.modes}/></div></>}</State></>;
}
function Breakdown({ title, subtitle, values }) { const items = Object.entries(values || {}).sort(([a], [b]) => title === 'Application trend' ? a.localeCompare(b) : 0), max = Math.max(1, ...items.map(([, value]) => value)); return <section className="card breakdown"><div className="card-head"><div><h2>{title}</h2><p>{subtitle}</p></div></div>{items.length ? <div className="breakdown-list">{items.map(([label, value]) => <div className="breakdown-row" key={label}><div><span>{label}</span><strong>{value}</strong></div><div className="bar-track" aria-label={`${label}: ${value}`}><i style={{ width: `${value / max * 100}%` }}/></div></div>)}</div> : <div className="inline-empty">No data for this period yet.</div>}</section>; }
