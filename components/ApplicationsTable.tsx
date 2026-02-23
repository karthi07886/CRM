import React, { useEffect, useState, useCallback } from 'react';

/* ------------------------------------------------------------------ */
/*  Types                                                               */
/* ------------------------------------------------------------------ */
interface Section1 {
    solutionTitle: string;
    category: string;
    websiteUrl?: string;
    teamComposition: string;
    implementationReadiness: string;
}
interface Section2 {
    mechanismOfAction: string;
    noveltyDescription: string;
    targetPollutants?: string;
    wasteType?: string;
    deploymentStatus: string;
}
interface Section3 {
    baselinePlan: string;
    controlStrategy: string;
    deploymentMappingFile?: string;
}
interface Section4 {
    totalCostOfOwnership: string;
    unitCostOfImpact: string;
    regulatoryCompliance: string;
    scalability: string;
    policyAlignment: string;
    financialsFile?: string;
    businessPlanFile?: string;
}
interface Section5 {
    communityEngagement?: string;
    socialLivelihoodBenefits?: string;
}
interface Section6 {
    priorAwards?: string;
    fundingReceived?: string;
    recognitions?: string;
    supportingDocumentsFile?: string;
}
interface Application {
    _id?: string;
    id?: string | number;
    section1: Section1;
    section2: Section2;
    section3: Section3;
    section4: Section4;
    section5: Section5;
    section6: Section6;
    status: string;
    reviewNotes?: string;
    createdAt?: string;
    created_at?: string;
}

/* ------------------------------------------------------------------ */
/*  Constants                                                           */
/* ------------------------------------------------------------------ */
const CATEGORY_META: Record<string, { color: string; bg: string; border: string; icon: string }> = {
    'Air Pollution': { color: '#6366f1', bg: '#eef2ff', border: '#c7d2fe', icon: '💨' },
    'Water Pollution': { color: '#0284c7', bg: '#e0f2fe', border: '#bae6fd', icon: '💧' },
    'Land Pollution': { color: '#059669', bg: '#dcfce7', border: '#a7f3d0', icon: '🌱' },
};

const STATUS_META: Record<string, { label: string; color: string; bg: string; border: string }> = {
    submitted: { label: 'Submitted', color: '#6366f1', bg: '#eef2ff', border: '#c7d2fe' },
    under_review: { label: 'Under Review', color: '#d97706', bg: '#fef3c7', border: '#fde68a' },
    shortlisted: { label: 'Shortlisted', color: '#0284c7', bg: '#e0f2fe', border: '#bae6fd' },
    approved: { label: 'Approved', color: '#059669', bg: '#dcfce7', border: '#a7f3d0' },
    rejected: { label: 'Rejected', color: '#dc2626', bg: '#fee2e2', border: '#fecaca' },
};

const SECTIONS = [
    { key: 's1', label: 'Applicant Profile', icon: '👤' },
    { key: 's2', label: 'Technical', icon: '⚙️' },
    { key: 's3', label: 'Impact Verification', icon: '📊' },
    { key: 's4', label: 'Feasibility', icon: '💰' },
    { key: 's5', label: 'Community', icon: '🤝' },
    { key: 's6', label: 'Prior Awards', icon: '🏆' },
];

/* ------------------------------------------------------------------ */
/*  Helpers                                                             */
/* ------------------------------------------------------------------ */
function getId(a: Application) { return a._id ?? String(a.id ?? ''); }
function getTitle(a: Application) { return a.section1?.solutionTitle ?? '—'; }
function formatDate(iso?: string) {
    if (!iso) return '—';
    try { return new Date(iso).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }); }
    catch { return iso; }
}
function getCreatedAt(a: Application) { return a.createdAt ?? a.created_at ?? ''; }

/* ------------------------------------------------------------------ */
/*  Sub-components                                                      */
/* ------------------------------------------------------------------ */
function Field({ label, value }: { label: string; value?: string | null }) {
    if (!value) return null;
    return (
        <div style={{ marginBottom: 14 }}>
            <p style={{ margin: 0, fontSize: 10, fontWeight: 800, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 3 }}>{label}</p>
            <p style={{ margin: 0, fontSize: 13, color: '#334155', lineHeight: 1.65 }}>{value}</p>
        </div>
    );
}

function FileLink({ label, url }: { label: string; url?: string | null }) {
    if (!url) return null;
    return (
        <div style={{ marginBottom: 14 }}>
            <p style={{ margin: 0, fontSize: 10, fontWeight: 800, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 4 }}>{label}</p>
            <a href={`http://localhost:5000${url}`} target="_blank" rel="noopener noreferrer"
                style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '5px 12px', background: '#f8fafc', border: '1.5px solid #e2e8f0', borderRadius: 8, fontSize: 12, color: '#6366f1', fontWeight: 600, textDecoration: 'none' }}>
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5}><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" /></svg>
                Download
            </a>
        </div>
    );
}

function SectionBlock({ title, icon, children }: { title: string; icon: string; children: React.ReactNode }) {
    return (
        <div style={{ marginBottom: 28 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12, paddingBottom: 8, borderBottom: '1.5px solid #f1f5f9' }}>
                <span style={{ fontSize: 16 }}>{icon}</span>
                <span style={{ fontSize: 12, fontWeight: 800, color: '#6366f1', letterSpacing: '0.08em', textTransform: 'uppercase' }}>{title}</span>
            </div>
            {children}
        </div>
    );
}

/* ------------------------------------------------------------------ */
/*  Detail Drawer                                                       */
/* ------------------------------------------------------------------ */
function DetailDrawer({ app, onClose, onStatusChange }: {
    app: Application;
    onClose: () => void;
    onStatusChange: (id: string, status: string) => void;
}) {
    const cat = CATEGORY_META[app.section1?.category] ?? { color: '#64748b', bg: '#f1f5f9', border: '#e2e8f0', icon: '📋' };
    const [activeTab, setActiveTab] = useState('s1');
    const [reviewNote, setReviewNote] = useState(app.reviewNotes ?? '');
    const [saving, setSaving] = useState(false);

    const handleStatus = async (newStatus: string) => {
        setSaving(true);
        try {
            const res = await fetch(`/api/applications/${getId(app)}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status: newStatus, reviewNotes: reviewNote }),
            });
            if (res.ok) onStatusChange(getId(app), newStatus);
        } finally { setSaving(false); }
    };

    return (
        <div style={{ position: 'fixed', inset: 0, zIndex: 300, display: 'flex', background: 'rgba(15,23,42,0.55)', backdropFilter: 'blur(6px)' }}
            onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
            <div style={{ marginLeft: 'auto', width: '100%', maxWidth: 640, height: '100vh', background: '#fff', display: 'flex', flexDirection: 'column', boxShadow: '-24px 0 80px rgba(0,0,0,0.18)' }}>

                {/* Header */}
                <div style={{ padding: '22px 28px', background: cat.bg, borderBottom: `2px solid ${cat.border}`, flexShrink: 0 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
                        <div style={{ flex: 1 }}>
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 8 }}>
                                <span style={{ fontSize: 10, fontWeight: 800, color: cat.color, background: '#fff', border: `1.5px solid ${cat.border}`, borderRadius: 6, padding: '2px 10px', letterSpacing: '0.06em' }}>
                                    {cat.icon} {app.section1?.category?.toUpperCase()}
                                </span>
                                {(() => {
                                    const s = STATUS_META[app.status] ?? STATUS_META['submitted']; return (
                                        <span style={{ fontSize: 10, fontWeight: 800, color: s.color, background: s.bg, border: `1.5px solid ${s.border}`, borderRadius: 6, padding: '2px 10px', letterSpacing: '0.06em' }}>
                                            {s.label.toUpperCase()}
                                        </span>
                                    );
                                })()}
                            </div>
                            <h2 style={{ margin: 0, fontSize: 19, fontWeight: 800, color: '#0f172a', lineHeight: 1.3 }}>{app.section1?.solutionTitle}</h2>
                            <p style={{ margin: '5px 0 0', fontSize: 12, color: '#64748b', fontWeight: 500 }}>Submitted {formatDate(getCreatedAt(app))} • {app.section1?.teamComposition}</p>
                        </div>
                        <button onClick={onClose} style={{ background: 'rgba(0,0,0,0.07)', border: 'none', borderRadius: 8, width: 32, height: 32, cursor: 'pointer', fontSize: 18, color: '#475569', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>×</button>
                    </div>

                    {/* Status Controls */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 14, flexWrap: 'wrap' }}>
                        <span style={{ fontSize: 10, color: '#64748b', fontWeight: 700, marginRight: 2 }}>SET STATUS:</span>
                        {Object.entries(STATUS_META).map(([key, meta]) => (
                            <button key={key} disabled={saving} onClick={() => handleStatus(key)}
                                style={{
                                    fontSize: 10, fontWeight: 800, padding: '3px 10px', borderRadius: 20, cursor: 'pointer',
                                    background: app.status === key ? meta.bg : '#fff',
                                    color: app.status === key ? meta.color : '#94a3b8',
                                    border: `1.5px solid ${app.status === key ? meta.border : '#e2e8f0'}`,
                                    transition: 'all 0.15s', opacity: saving ? 0.6 : 1
                                }}>
                                {meta.label}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Section Tabs */}
                <div style={{ display: 'flex', borderBottom: '1.5px solid #e2e8f0', overflowX: 'auto', flexShrink: 0, background: '#fafafa' }}>
                    {SECTIONS.map(s => (
                        <button key={s.key} onClick={() => setActiveTab(s.key)}
                            style={{
                                padding: '10px 16px', border: 'none', background: 'none', cursor: 'pointer', whiteSpace: 'nowrap', fontSize: 11, fontWeight: 700,
                                color: activeTab === s.key ? '#6366f1' : '#94a3b8',
                                borderBottom: `2.5px solid ${activeTab === s.key ? '#6366f1' : 'transparent'}`,
                                transition: 'all 0.15s'
                            }}>
                            {s.icon} {s.label}
                        </button>
                    ))}
                </div>

                {/* Tab Content */}
                <div style={{ flex: 1, overflowY: 'auto', padding: '24px 28px' }}>
                    {activeTab === 's1' && (
                        <SectionBlock title="Applicant Profile & Eligibility" icon="👤">
                            <Field label="Solution Title" value={app.section1?.solutionTitle} />
                            <Field label="Category" value={app.section1?.category} />
                            <Field label="Team Composition" value={app.section1?.teamComposition} />
                            <Field label="Implementation Readiness" value={app.section1?.implementationReadiness} />
                            {app.section1?.websiteUrl && (
                                <div style={{ marginBottom: 14 }}>
                                    <p style={{ margin: 0, fontSize: 10, fontWeight: 800, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 4 }}>Website</p>
                                    <a href={app.section1.websiteUrl} target="_blank" rel="noopener noreferrer" style={{ fontSize: 13, color: '#6366f1', fontWeight: 600 }}>{app.section1.websiteUrl}</a>
                                </div>
                            )}
                        </SectionBlock>
                    )}
                    {activeTab === 's2' && (
                        <SectionBlock title="Technical Description & Innovation" icon="⚙️">
                            <Field label="Mechanism of Action" value={app.section2?.mechanismOfAction} />
                            <Field label="Novelty" value={app.section2?.noveltyDescription} />
                            <Field label="Target Pollutants" value={app.section2?.targetPollutants} />
                            <Field label="Waste Type" value={app.section2?.wasteType} />
                            <Field label="Deployment Status" value={app.section2?.deploymentStatus} />
                        </SectionBlock>
                    )}
                    {activeTab === 's3' && (
                        <SectionBlock title="Impact Verification Strategy" icon="📊">
                            <Field label="Baseline Plan" value={app.section3?.baselinePlan} />
                            <Field label="Control Strategy" value={app.section3?.controlStrategy} />
                            <FileLink label="Deployment Mapping" url={app.section3?.deploymentMappingFile} />
                        </SectionBlock>
                    )}
                    {activeTab === 's4' && (
                        <SectionBlock title="Feasibility & Economic Viability" icon="💰">
                            <Field label="Total Cost of Ownership" value={app.section4?.totalCostOfOwnership} />
                            <Field label="Unit Cost of Impact" value={app.section4?.unitCostOfImpact} />
                            <Field label="Regulatory Compliance" value={app.section4?.regulatoryCompliance} />
                            <Field label="Scalability" value={app.section4?.scalability} />
                            <Field label="Policy Alignment" value={app.section4?.policyAlignment} />
                            <FileLink label="Financials Document" url={app.section4?.financialsFile} />
                            <FileLink label="Business Plan" url={app.section4?.businessPlanFile} />
                        </SectionBlock>
                    )}
                    {activeTab === 's5' && (
                        <SectionBlock title="Community & Secondary Impacts" icon="🤝">
                            <Field label="Community Engagement" value={app.section5?.communityEngagement} />
                            <Field label="Social & Livelihood Benefits" value={app.section5?.socialLivelihoodBenefits} />
                        </SectionBlock>
                    )}
                    {activeTab === 's6' && (
                        <SectionBlock title="Prior Awards, Funding & Recognition" icon="🏆">
                            <Field label="Prior Awards" value={app.section6?.priorAwards} />
                            <Field label="Funding Received" value={app.section6?.fundingReceived} />
                            <Field label="Recognitions" value={app.section6?.recognitions} />
                            <FileLink label="Supporting Documents" url={app.section6?.supportingDocumentsFile} />
                        </SectionBlock>
                    )}

                    {/* Review Notes - always visible at bottom */}
                    <div style={{ marginTop: 8, paddingTop: 20, borderTop: '1.5px solid #f1f5f9' }}>
                        <p style={{ margin: '0 0 6px', fontSize: 10, fontWeight: 800, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.07em' }}>Review Notes</p>
                        <textarea
                            value={reviewNote}
                            onChange={e => setReviewNote(e.target.value)}
                            placeholder="Add internal review notes…"
                            rows={3}
                            style={{ width: '100%', padding: '10px 12px', borderRadius: 10, border: '1.5px solid #e2e8f0', fontSize: 13, color: '#334155', resize: 'vertical', outline: 'none', boxSizing: 'border-box' }}
                        />
                        <button onClick={() => handleStatus(app.status)} disabled={saving}
                            style={{ marginTop: 8, padding: '8px 16px', background: '#6366f1', color: '#fff', border: 'none', borderRadius: 8, fontSize: 12, fontWeight: 700, cursor: 'pointer', opacity: saving ? 0.7 : 1 }}>
                            {saving ? 'Saving…' : 'Save Notes'}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

/* ------------------------------------------------------------------ */
/*  Application Card                                                    */
/* ------------------------------------------------------------------ */
function AppCard({ app, onClick }: { app: Application; onClick: () => void }) {
    const cat = CATEGORY_META[app.section1?.category] ?? { color: '#64748b', bg: '#f1f5f9', border: '#e2e8f0', icon: '📋' };
    const st = STATUS_META[app.status] ?? STATUS_META['submitted'];
    const hasFiles = !!(
        app.section3?.deploymentMappingFile ||
        app.section4?.financialsFile ||
        app.section4?.businessPlanFile ||
        app.section6?.supportingDocumentsFile
    );

    return (
        <div onClick={onClick} style={{ background: '#fff', borderRadius: 16, border: `1.5px solid #e2e8f0`, padding: '20px 22px', cursor: 'pointer', transition: 'all 0.2s', boxShadow: '0 1px 4px rgba(0,0,0,0.04)', display: 'flex', flexDirection: 'column', gap: 12 }}
            onMouseEnter={e => { (e.currentTarget as HTMLDivElement).style.boxShadow = '0 8px 28px rgba(99,102,241,0.13)'; (e.currentTarget as HTMLDivElement).style.borderColor = '#a5b4fc'; (e.currentTarget as HTMLDivElement).style.transform = 'translateY(-2px)'; }}
            onMouseLeave={e => { (e.currentTarget as HTMLDivElement).style.boxShadow = '0 1px 4px rgba(0,0,0,0.04)'; (e.currentTarget as HTMLDivElement).style.borderColor = '#e2e8f0'; (e.currentTarget as HTMLDivElement).style.transform = 'translateY(0)'; }}>

            {/* Top row */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
                <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 7 }}>
                        <span style={{ fontSize: 11, fontWeight: 700, color: cat.color, background: cat.bg, borderRadius: 6, padding: '2px 8px' }}>{cat.icon} {app.section1?.category}</span>
                        {hasFiles && <span style={{ fontSize: 10, fontWeight: 700, color: '#64748b', background: '#f1f5f9', borderRadius: 6, padding: '2px 8px' }}>📎 Files</span>}
                    </div>
                    <h3 style={{ margin: 0, fontSize: 15, fontWeight: 800, color: '#0f172a', lineHeight: 1.35 }}>{app.section1?.solutionTitle}</h3>
                </div>
                <span style={{ flexShrink: 0, fontSize: 10, fontWeight: 800, color: st.color, background: st.bg, border: `1.5px solid ${st.border}`, borderRadius: 20, padding: '3px 10px', whiteSpace: 'nowrap' }}>{st.label}</span>
            </div>

            {/* Snippet */}
            <p style={{ margin: 0, fontSize: 12, color: '#64748b', lineHeight: 1.65, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                {app.section2?.mechanismOfAction}
            </p>

            {/* Key info pills */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {[
                    { icon: '⚡', val: app.section1?.implementationReadiness },
                    { icon: '🚀', val: app.section2?.deploymentStatus },
                    { icon: '💰', val: app.section4?.totalCostOfOwnership },
                    { icon: '📈', val: app.section4?.scalability },
                ].filter(x => x.val).map(({ icon, val }, i) => (
                    <span key={i} style={{ fontSize: 10, fontWeight: 600, color: '#64748b', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 6, padding: '2px 8px' }}>{icon} {val}</span>
                ))}
            </div>

            {/* Footer */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid #f1f5f9', paddingTop: 10 }}>
                <span style={{ fontSize: 11, color: '#94a3b8', fontWeight: 500 }}>👥 {app.section1?.teamComposition?.slice(0, 40)}{(app.section1?.teamComposition?.length ?? 0) > 40 ? '…' : ''}</span>
                <span style={{ fontSize: 11, color: '#cbd5e1', fontWeight: 500 }}>{formatDate(getCreatedAt(app))}</span>
            </div>
        </div>
    );
}

/* ------------------------------------------------------------------ */
/*  Table Row                                                           */
/* ------------------------------------------------------------------ */
function TableRow({ app, idx, onClick }: { app: Application; idx: number; onClick: () => void }) {
    const cat = CATEGORY_META[app.section1?.category] ?? { color: '#64748b', bg: '#f1f5f9', border: '#e2e8f0', icon: '📋' };
    const st = STATUS_META[app.status] ?? STATUS_META['submitted'];
    return (
        <tr style={{ borderBottom: '1px solid #f1f5f9', background: idx % 2 === 0 ? '#fff' : '#fafafa', cursor: 'pointer', transition: 'background 0.1s' }}
            onClick={onClick}
            onMouseEnter={e => (e.currentTarget.style.background = '#eef2ff')}
            onMouseLeave={e => (e.currentTarget.style.background = idx % 2 === 0 ? '#fff' : '#fafafa')}>
            <td style={{ padding: '13px 16px', fontWeight: 700, color: '#1e293b', maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{app.section1?.solutionTitle}</td>
            <td style={{ padding: '13px 16px', whiteSpace: 'nowrap' }}>
                <span style={{ fontSize: 11, fontWeight: 700, color: cat.color, background: cat.bg, borderRadius: 6, padding: '3px 8px' }}>{cat.icon} {app.section1?.category}</span>
            </td>
            <td style={{ padding: '13px 16px', color: '#64748b', fontSize: 12, whiteSpace: 'nowrap' }}>{app.section1?.implementationReadiness}</td>
            <td style={{ padding: '13px 16px', color: '#64748b', fontSize: 12, whiteSpace: 'nowrap' }}>{app.section2?.deploymentStatus}</td>
            <td style={{ padding: '13px 16px', color: '#64748b', fontSize: 12, whiteSpace: 'nowrap' }}>{app.section4?.totalCostOfOwnership}</td>
            <td style={{ padding: '13px 16px', color: '#64748b', fontSize: 12, whiteSpace: 'nowrap' }}>{app.section4?.scalability}</td>
            <td style={{ padding: '13px 16px', color: '#64748b', fontSize: 12, whiteSpace: 'nowrap' }}>{app.section4?.regulatoryCompliance?.slice(0, 30)}</td>
            <td style={{ padding: '13px 16px', whiteSpace: 'nowrap' }}>
                <span style={{ fontSize: 10, fontWeight: 800, color: st.color, background: st.bg, border: `1.5px solid ${st.border}`, borderRadius: 20, padding: '3px 10px' }}>{st.label}</span>
            </td>
            <td style={{ padding: '13px 16px', color: '#94a3b8', fontSize: 12, whiteSpace: 'nowrap' }}>{formatDate(getCreatedAt(app))}</td>
            <td style={{ padding: '13px 16px' }}>
                <span style={{ fontSize: 11, fontWeight: 800, color: '#6366f1' }}>View →</span>
            </td>
        </tr>
    );
}

/* ------------------------------------------------------------------ */
/*  Main Component                                                      */
/* ------------------------------------------------------------------ */
interface ApplicationsTableProps {
    searchQuery?: string;
}

export const ApplicationsTable: React.FC<ApplicationsTableProps> = ({ searchQuery = '' }) => {
    const [applications, setApplications] = useState<Application[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [selected, setSelected] = useState<Application | null>(null);
    const [viewMode, setViewMode] = useState<'cards' | 'table'>('cards');
    const [filterCategory, setFilterCategory] = useState('all');
    const [filterStatus, setFilterStatus] = useState('all');
    const [internalSearchTerm, setInternalSearchTerm] = useState('');
    
    // Use searchQuery prop if provided, otherwise use internal search
    const searchTerm = searchQuery || internalSearchTerm;

    const fetchApplications = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const res = await fetch('/api/applications');
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            const data: Application[] = await res.json();
            setApplications(data);
        } catch (e: any) {
            setError('Could not load applications. Make sure the backend is running.');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => { fetchApplications(); }, [fetchApplications]);

    const handleStatusChange = (id: string, newStatus: string) => {
        setApplications(prev => prev.map(a => getId(a) === id ? { ...a, status: newStatus } : a));
        setSelected(prev => prev && getId(prev) === id ? { ...prev, status: newStatus } : prev);
    };

    const filtered = applications.filter(a => {
        if (filterCategory !== 'all' && a.section1?.category !== filterCategory) return false;
        if (filterStatus !== 'all' && a.status !== filterStatus) return false;
        if (searchTerm) {
            const q = searchTerm.toLowerCase();
            return (
                getTitle(a).toLowerCase().includes(q) ||
                (a.section2?.mechanismOfAction ?? '').toLowerCase().includes(q) ||
                (a.section1?.teamComposition ?? '').toLowerCase().includes(q)
            );
        }
        return true;
    });

    // Summary counts
    const catCounts = applications.reduce((acc: Record<string, number>, a) => {
        const c = a.section1?.category ?? 'Unknown';
        acc[c] = (acc[c] || 0) + 1;
        return acc;
    }, {});
    const statusCounts = applications.reduce((acc: Record<string, number>, a) => {
        acc[a.status] = (acc[a.status] || 0) + 1;
        return acc;
    }, {});

    return (
        <div style={{ fontFamily: "'Inter', -apple-system, sans-serif" }}>

            {/* ── Page Header ───────────────────────────────────────────────── */}
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, marginBottom: 24 }}>
                <div>
                    <h1 style={{ margin: 0, fontSize: 28, fontWeight: 800, color: '#0f172a', letterSpacing: '-0.5px' }}>Zero Prize Applications</h1>
                    <p style={{ margin: '5px 0 0', fontSize: 14, color: '#64748b' }}>{applications.length} applications across 6 structured sections</p>
                </div>
                <button onClick={fetchApplications}
                    style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '9px 18px', background: '#6366f1', color: '#fff', border: 'none', borderRadius: 10, fontSize: 13, fontWeight: 700, cursor: 'pointer', boxShadow: '0 4px 14px rgba(99,102,241,0.35)' }}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5}><polyline points="23 4 23 10 17 10" /><polyline points="1 20 1 14 7 14" /><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" /></svg>
                    Refresh
                </button>
            </div>

            {/* ── Summary Stats ─────────────────────────────────────────────── */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: 14, marginBottom: 28 }}>
                {Object.entries(CATEGORY_META).map(([cat, meta]) => (
                    <div key={cat} style={{ background: meta.bg, border: `1.5px solid ${meta.border}`, borderRadius: 14, padding: '14px 18px', cursor: 'pointer' }}
                        onClick={() => setFilterCategory(filterCategory === cat ? 'all' : cat)}>
                        <span style={{ fontSize: 20 }}>{meta.icon}</span>
                        <p style={{ margin: '6px 0 0', fontSize: 26, fontWeight: 800, color: meta.color }}>{catCounts[cat] ?? 0}</p>
                        <p style={{ margin: '2px 0 0', fontSize: 10, fontWeight: 700, color: meta.color, letterSpacing: '0.05em', textTransform: 'uppercase' }}>{cat}</p>
                    </div>
                ))}
                {Object.entries(STATUS_META).slice(3).map(([key, meta]) => (
                    <div key={key} style={{ background: meta.bg, border: `1.5px solid ${meta.border}`, borderRadius: 14, padding: '14px 18px', cursor: 'pointer' }}
                        onClick={() => setFilterStatus(filterStatus === key ? 'all' : key)}>
                        <p style={{ margin: 0, fontSize: 26, fontWeight: 800, color: meta.color }}>{statusCounts[key] ?? 0}</p>
                        <p style={{ margin: '2px 0 0', fontSize: 10, fontWeight: 700, color: meta.color, letterSpacing: '0.05em', textTransform: 'uppercase' }}>{meta.label}</p>
                    </div>
                ))}
            </div>

            {/* ── Filters bar ───────────────────────────────────────────────── */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10, marginBottom: 20 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    {/* Search */}
                    <div style={{ position: 'relative' }}>
                        <svg style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: '#94a3b8', pointerEvents: 'none' }} width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5}><circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" /></svg>
<input type="text" placeholder="Search solutions…" value={internalSearchTerm} onChange={e => setInternalSearchTerm(e.target.value)}
                            style={{ paddingLeft: 30, paddingRight: 12, paddingTop: 8, paddingBottom: 8, border: '1.5px solid #e2e8f0', borderRadius: 8, fontSize: 13, color: '#334155', outline: 'none', width: 220 }} />
                    </div>
                    <select value={filterCategory} onChange={e => setFilterCategory(e.target.value)}
                        style={{ padding: '8px 12px', border: '1.5px solid #e2e8f0', borderRadius: 8, fontSize: 13, color: '#334155', background: '#fff', cursor: 'pointer', outline: 'none' }}>
                        <option value="all">All Categories</option>
                        {Object.keys(CATEGORY_META).map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                    <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)}
                        style={{ padding: '8px 12px', border: '1.5px solid #e2e8f0', borderRadius: 8, fontSize: 13, color: '#334155', background: '#fff', cursor: 'pointer', outline: 'none' }}>
                        <option value="all">All Statuses</option>
                        {Object.entries(STATUS_META).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
                    </select>
{(filterCategory !== 'all' || filterStatus !== 'all' || searchTerm) && (
                        <button onClick={() => { setFilterCategory('all'); setFilterStatus('all'); setInternalSearchTerm(''); }}
                            style={{ padding: '7px 12px', background: '#fee2e2', color: '#dc2626', border: '1.5px solid #fecaca', borderRadius: 8, fontSize: 12, fontWeight: 700, cursor: 'pointer' }}>
                            ✕ Clear
                        </button>
                    )}
                </div>
                {/* View toggle */}
                <div style={{ display: 'flex', background: '#f1f5f9', borderRadius: 8, padding: 3, gap: 2 }}>
                    {(['cards', 'table'] as const).map(m => (
                        <button key={m} onClick={() => setViewMode(m)}
                            style={{
                                padding: '5px 14px', borderRadius: 6, border: 'none', fontSize: 11, fontWeight: 700, cursor: 'pointer',
                                background: viewMode === m ? '#fff' : 'transparent',
                                color: viewMode === m ? '#6366f1' : '#94a3b8',
                                boxShadow: viewMode === m ? '0 1px 4px rgba(0,0,0,0.08)' : 'none',
                                transition: 'all 0.15s'
                            }}>
                            {m === 'cards' ? '⊞ Cards' : '☰ Table'}
                        </button>
                    ))}
                </div>
            </div>

            {/* ── Results count ─────────────────────────────────────────────── */}
            {!loading && !error && (
                <p style={{ margin: '0 0 16px', fontSize: 12, color: '#94a3b8', fontWeight: 500 }}>
                    Showing {filtered.length} of {applications.length} applications
                </p>
            )}

            {/* ── Loading ───────────────────────────────────────────────────── */}
            {loading && (
                <div style={{ textAlign: 'center', padding: '60px 0', color: '#94a3b8' }}>
                    <div style={{ fontSize: 34, marginBottom: 12 }}>⏳</div>
                    <p style={{ margin: 0, fontSize: 14, fontWeight: 500 }}>Loading applications…</p>
                </div>
            )}

            {/* ── Error ─────────────────────────────────────────────────────── */}
            {error && !loading && (
                <div style={{ background: '#fef2f2', border: '1.5px solid #fecaca', borderRadius: 14, padding: '20px 24px', display: 'flex', alignItems: 'center', gap: 12 }}>
                    <span style={{ fontSize: 24 }}>⚠️</span>
                    <div>
                        <p style={{ margin: 0, fontWeight: 700, color: '#dc2626' }}>Failed to load applications</p>
                        <p style={{ margin: '4px 0 0', fontSize: 13, color: '#ef4444' }}>{error}</p>
                    </div>
                </div>
            )}

            {/* ── Empty ─────────────────────────────────────────────────────── */}
            {!loading && !error && filtered.length === 0 && (
                <div style={{ textAlign: 'center', padding: '80px 0' }}>
                    <div style={{ fontSize: 52, marginBottom: 16 }}>🌍</div>
                    <h3 style={{ margin: 0, fontSize: 18, fontWeight: 700, color: '#64748b' }}>
                        {applications.length === 0 ? 'No applications yet' : 'No results match your filters'}
                    </h3>
                    <p style={{ margin: '8px 0 0', fontSize: 14, color: '#94a3b8' }}>
                        {applications.length === 0 ? 'Submitted applications will appear here automatically.' : 'Try adjusting your search or filter criteria.'}
                    </p>
                </div>
            )}

            {/* ── Card Grid ─────────────────────────────────────────────────── */}
            {!loading && !error && filtered.length > 0 && viewMode === 'cards' && (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(330px, 1fr))', gap: 18 }}>
                    {filtered.map(app => (
                        <AppCard key={getId(app)} app={app} onClick={() => setSelected(app)} />
                    ))}
                </div>
            )}

            {/* ── Table View ────────────────────────────────────────────────── */}
            {!loading && !error && filtered.length > 0 && viewMode === 'table' && (
                <div style={{ background: '#fff', border: '1.5px solid #e2e8f0', borderRadius: 16, overflow: 'hidden' }}>
                    <div style={{ overflowX: 'auto' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
                            <thead>
                                <tr style={{ background: '#f8fafc', borderBottom: '1.5px solid #e2e8f0' }}>
                                    {['Solution Title', 'Category', 'Readiness', 'Deployment', 'TCO', 'Scalability', 'Compliance', 'Status', 'Date', ''].map(h => (
                                        <th key={h} style={{ padding: '11px 16px', textAlign: 'left', fontSize: 10, fontWeight: 800, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.07em', whiteSpace: 'nowrap' }}>{h}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {filtered.map((app, i) => (
                                    <TableRow key={getId(app)} app={app} idx={i} onClick={() => setSelected(app)} />
                                ))}
                            </tbody>
                        </table>
                    </div>
                    <div style={{ padding: '11px 20px', background: '#f8fafc', borderTop: '1px solid #e2e8f0' }}>
                        <span style={{ fontSize: 12, color: '#94a3b8', fontWeight: 500 }}>Showing {filtered.length} of {applications.length} applications</span>
                    </div>
                </div>
            )}

            {/* ── Detail Drawer ─────────────────────────────────────────────── */}
            {selected && (
                <DetailDrawer
                    app={selected}
                    onClose={() => setSelected(null)}
                    onStatusChange={handleStatusChange}
                />
            )}
        </div>
    );
};

export default ApplicationsTable;
