/**
 * BrowseJobs.js — Job & Internship Browser
 *
 * Fetches all active jobs from GET /student/jobs with optional search/type filters. Each job card shows a skill match %, company info (via modal), and an Apply button that opens a cover letter modal. Shows "Already Applied" badge if the student applied.
 */
import React, { useEffect, useState } from 'react';
import DashboardLayout from '../../components/common/DashboardLayout';
import { studentAPI } from '../../services';

export default function BrowseJobs() {
  const [jobs,     setJobs]     = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [filters,  setFilters]  = useState({ search:'', type:'' });
  const [selected, setSelected] = useState(null);
  const [cover,    setCover]    = useState('');
  const [applying, setApplying] = useState(false);
  const [msg,      setMsg]      = useState({ type:'', text:'' });
  const [appliedIds, setAppliedIds] = useState(new Set());
  // ── NEW: View Company modal state ──
  const [companyModal,     setCompanyModal]     = useState(null);   // holds company profile data
  const [companyLoading,   setCompanyLoading]   = useState(false);
  const [companyError,     setCompanyError]     = useState('');

  async function load() {
    setLoading(true);
    try {
      const params = {};
      if (filters.search) params.search = filters.search;
      if (filters.type)   params.type   = filters.type;
      const { data } = await studentAPI.getJobs(params);
      setJobs(data.jobs);
    } catch(err) { console.error(err); }
    finally { setLoading(false); }
  }

  useEffect(() => {
    
    studentAPI.getApplications().then(({ data }) => {
      setAppliedIds(new Set(data.applications.map(a => a.job_id)));
    }).catch(() => {});
    load();
  }, []);

  useEffect(() => { load(); }, [filters.type]);

  // ── NEW: Fetch and open company profile modal ──
  async function openCompanyModal(companyId) {
    setCompanyModal({ loading: true });
    setCompanyLoading(true);
    setCompanyError('');
    try {
      const { data } = await studentAPI.getCompanyPublicProfile(companyId);
      setCompanyModal(data.profile);
    } catch (err) {
      setCompanyError('Could not load company info.');
      setCompanyModal(null);
    } finally {
      setCompanyLoading(false);
    }
  }

  async function handleApply(e) {
    e.preventDefault();
    setApplying(true); setMsg({ type:'', text:'' });
    try {
      const { data } = await studentAPI.applyToJob(selected.id, { cover_letter: cover });
      setMsg({ type:'success', text:`✅ Applied! Your match score: ${data.match_score}%` });
      setAppliedIds(prev => new Set([...prev, selected.id]));
      setTimeout(() => { setSelected(null); setCover(''); setMsg({type:'',text:''}); }, 2000);
    } catch(err) {
      setMsg({ type:'error', text: err.response?.data?.message || 'Application failed.' });
    } finally { setApplying(false); }
  }

  return (
    <DashboardLayout>
      <div className="page-header">
        <h1>Browse Jobs</h1>
        <p className="subtitle">Find opportunities that match your skills</p>
      </div>

      {}
      <div style={{ display:'flex', gap:10, marginBottom:20, flexWrap:'wrap' }}>
        <input placeholder="🔍 Search jobs, keywords…" value={filters.search}
          onChange={e => setFilters(f => ({...f, search:e.target.value}))}
          onKeyDown={e => e.key === 'Enter' && load()} style={{ maxWidth:280 }}/>
        <select value={filters.type} onChange={e => setFilters(f => ({...f, type:e.target.value}))} style={{ maxWidth:160 }}>
          <option value="">All Types</option>
          {['full-time','part-time','internship','remote','project'].map(t => <option key={t}>{t}</option>)}
        </select>
        <button className="btn btn-ghost btn-sm" onClick={load}>Search</button>
      </div>

      {loading ? <div className="loading-screen" style={{ minHeight:'40vh' }}><div className="spinner"/></div>
      : jobs.length === 0 ? <div className="empty-state card"><p style={{ fontSize:'2rem',marginBottom:12 }}>💼</p><p>No jobs found.</p></div>
      : (
        <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
          {jobs.map(job => (
            <div key={job.id} className="card" style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', gap:16 }}>
              <div style={{ flex:1 }}>
                <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:6, flexWrap:'wrap' }}>
                  <h3 style={{ fontSize:'1rem', marginBottom:0 }}>{job.title}</h3>
                  <span style={{ fontFamily:'var(--font-display)', fontWeight:800, fontSize:'0.85rem',
                    color:job.match_score>=70?'var(--accent-green)':job.match_score>=40?'var(--accent-amber)':'var(--accent-red)',
                    background:job.match_score>=70?'rgba(52,217,155,0.1)':'rgba(245,166,35,0.1)',
                    padding:'2px 10px', borderRadius:20 }}>
                    {job.match_score}% match
                  </span>
                </div>
                <div style={{ fontSize:'0.85rem', color:'var(--text-muted)', marginBottom:8 }}>
                  {job.company_name || '—'} · {job.location || 'Remote'} ·{' '}
                  <span className="badge badge-applied" style={{ padding:'1px 8px', fontSize:'0.7rem' }}>{job.type}</span>
                </div>
                <p style={{ fontSize:'0.85rem', lineHeight:1.5, marginBottom:10 }}>{job.description?.slice(0,160)}…</p>
                {job.requirements && (
                  <div style={{ display:'flex', flexWrap:'wrap', gap:6 }}>
                    {job.requirements.split(',').slice(0, 6).map(r => (
                      <span key={r} style={{ background:'var(--bg-surface)',border:'1px solid var(--border)',borderRadius:20,padding:'2px 10px',fontSize:'0.75rem',color:'var(--text-secondary)' }}>
                        {r.trim()}
                      </span>
                    ))}
                  </div>
                )}
              </div>
              <div style={{ display:'flex', flexDirection:'column', gap:8, flexShrink:0, alignItems:'flex-end' }}>
                {job.salary_range && <span style={{ fontSize:'0.8rem', color:'var(--accent-amber)', fontWeight:700 }}>{job.salary_range}</span>}
                {/* ── NEW: View Company button ── */}
                <button className="btn btn-ghost btn-sm" onClick={() => openCompanyModal(job.company_id)}>🏢 View Company</button>
                {appliedIds.has(job.id)
                  ? <span className="badge badge-active">✓ Applied</span>
                  : <button className="btn btn-primary btn-sm" onClick={() => { setSelected(job); setMsg({type:'',text:''}); setCover(''); }}>Apply →</button>
                }
              </div>
            </div>
          ))}
        </div>
      )}

      {}
      {selected && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setSelected(null)}>
          <div className="modal" style={{ maxWidth:520 }}>
            <div className="modal-header">
              <h3>Apply: {selected.title}</h3>
              <button className="modal-close" onClick={() => setSelected(null)}>✕</button>
            </div>
            <p style={{ marginBottom:8, fontSize:'0.9rem', color:'var(--text-muted)' }}>{selected.company_name} · {selected.location}</p>
            <div style={{ display:'inline-block', fontFamily:'var(--font-display)', fontWeight:800,
              color:selected.match_score>=70?'var(--accent-green)':'var(--accent-amber)', marginBottom:16, fontSize:'0.9rem' }}>
              {selected.match_score}% skill match
            </div>
            {msg.text && <div className={`alert alert-${msg.type}`}>{msg.text}</div>}
            <form onSubmit={handleApply}>
              <div className="form-group">
                <label>Cover Letter</label>
                <textarea value={cover} onChange={e => setCover(e.target.value)}
                  placeholder="Explain why you're a great fit for this role…" style={{ minHeight:140 }}/>
              </div>
              <button type="submit" className="btn btn-primary btn-full" disabled={applying}>
                {applying ? 'Submitting…' : 'Submit Application'}
              </button>
            </form>
          </div>
        </div>
      )}
      {/* ── NEW: View Company modal ── */}
      {(companyModal || companyLoading) && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setCompanyModal(null)}>
          <div className="modal" style={{ maxWidth: 540 }}>
            <div className="modal-header">
              <h3>Company Profile</h3>
              <button className="modal-close" onClick={() => setCompanyModal(null)}>✕</button>
            </div>

            {companyLoading ? (
              <div style={{ textAlign:'center', padding:'32px 0' }}>
                <div className="spinner" style={{ margin:'0 auto' }} />
              </div>
            ) : companyError ? (
              <div className="alert alert-error">{companyError}</div>
            ) : companyModal && (
              <>
                {/* Logo + name */}
                <div style={{ display:'flex', alignItems:'center', gap:14, marginBottom:18 }}>
                  {companyModal.logo_url
                    ? <img src={companyModal.logo_url} alt="logo"
                        style={{ width:64, height:64, borderRadius:'var(--radius-md)', objectFit:'cover',
                                 border:'2px solid var(--border)' }} />
                    : <div style={{ width:64, height:64, borderRadius:'var(--radius-md)',
                                    background:'var(--bg-surface)', border:'1px solid var(--border)',
                                    display:'flex', alignItems:'center', justifyContent:'center',
                                    fontSize:'1.8rem' }}>🏢</div>
                  }
                  <div>
                    <h2 style={{ fontSize:'1.1rem', marginBottom:2 }}>{companyModal.company_name || '—'}</h2>
                    <span style={{ fontSize:'0.82rem', color:'var(--text-secondary)' }}>
                      {companyModal.industry || ''}{companyModal.industry && companyModal.location ? ' · ' : ''}{companyModal.location || ''}
                    </span>
                  </div>
                </div>

                {/* Info grid */}
                <div className="grid-2" style={{ marginBottom:14 }}>
                  {[
                    ['Industry',   companyModal.industry],
                    ['Location',   companyModal.location],
                    ['Employees',  companyModal.employee_count],
                    ['Founded',    companyModal.founded_year],
                  ].map(([label, val]) => val ? (
                    <div key={label} style={{ background:'var(--bg-surface)', padding:'10px 14px',
                      borderRadius:'var(--radius-md)', border:'1px solid var(--border)' }}>
                      <div style={{ fontSize:'0.7rem', color:'var(--text-muted)', textTransform:'uppercase', fontWeight:700 }}>{label}</div>
                      <div style={{ fontWeight:700, marginTop:4 }}>{val}</div>
                    </div>
                  ) : null)}
                </div>

                {/* Description */}
                {companyModal.description && (
                  <div style={{ marginBottom:14 }}>
                    <div style={{ fontSize:'0.8rem', fontWeight:700, marginBottom:6 }}>About</div>
                    <p style={{ fontSize:'0.875rem', lineHeight:1.6, color:'var(--text-secondary)',
                                background:'var(--bg-surface)', padding:12, borderRadius:'var(--radius-md)',
                                border:'1px solid var(--border)' }}>
                      {companyModal.description}
                    </p>
                  </div>
                )}

                {/* Links */}
                <div style={{ display:'flex', gap:8, flexWrap:'wrap' }}>
                  {companyModal.website && (
                    <a href={companyModal.website} target="_blank" rel="noreferrer" className="btn btn-ghost btn-sm">🌐 Website</a>
                  )}
                  {companyModal.linkedin_url && (
                    <a href={companyModal.linkedin_url} target="_blank" rel="noreferrer" className="btn btn-ghost btn-sm">💼 LinkedIn</a>
                  )}
                  {companyModal.twitter_url && (
                    <a href={companyModal.twitter_url} target="_blank" rel="noreferrer" className="btn btn-ghost btn-sm">𝕏 Twitter/X</a>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
