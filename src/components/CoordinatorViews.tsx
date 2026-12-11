"use client";

import React, { useState } from 'react';
import {
  Search, Download, RefreshCw, ExternalLink,
  Mail, Send, Unlock, ShieldCheck, X
} from 'lucide-react';
import {
  api, SCORE_RUBRIC, DOC_CATEGORIES, docCategoryLabel, linkCategoryLabel
} from '@/lib/api-client';
import { SurfaceCard, StatusPill, StatTile, SectionTitle } from './ui/Primitives';

const REQUIRED_KEYS = DOC_CATEGORIES.filter((c) => c.required).map((c) => c.key);

function getMissingMandatory(student: any): string[] {
  const uploaded = new Set((student.documents || []).map((d: any) => d.category));
  return DOC_CATEGORIES.filter((c) => c.required && !uploaded.has(c.key)).map((c) => c.label);
}

export function CoordinatorDashboardView({
  students,
  onRefresh,
  onSelectStudent,
  notify
}: {
  students: any[];
  onRefresh: () => Promise<void>;
  onSelectStudent: (id: string) => void;
  notify: (msg: string) => void;
}) {
  const [busy, setBusy] = useState(false);

  const verifiedCount = students.filter((s) => s.status === 'VERIFIED').length;
  const pendingDocsCount = students.reduce(
    (acc, s) => acc + (s.documents || []).filter((d: any) => d.status === 'PENDING').length,
    0
  );
  const missingMandatoryCount = students.filter((s) => getMissingMandatory(s).length > 0).length;
  const avgScore = students.length
    ? (students.reduce((a, s) => a + Number(s.totalScore || 0), 0) / students.length).toFixed(1)
    : '0.0';

  const handleRecalculate = async () => {
    setBusy(true);
    try {
      await api.recalculateAll();
      await onRefresh();
      notify('Scores and batch ranks recalculated.');
    } catch (err: any) {
      notify(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-5">
      <SectionTitle
        title="Coordinator Desk"
        subtitle="Batch overview for II Year · Section AD2"
        right={
          <>
            <button
              type="button"
              disabled={busy}
              onClick={handleRecalculate}
              className="pm-btn-primary h-8 px-3 text-xs inline-flex items-center gap-1.5"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${busy ? 'animate-spin' : ''}`} strokeWidth={1.5} />
              Recalculate ranks
            </button>
            <a href="/api/students/export" className="pm-btn-secondary h-8 px-3 text-xs inline-flex items-center gap-1.5">
              <Download className="w-3.5 h-3.5" strokeWidth={1.5} /> Export XLSX
            </a>
            <a href="/api/students/export/live" className="pm-btn-secondary h-8 px-3 text-xs inline-flex items-center gap-1.5">
              <Download className="w-3.5 h-3.5" strokeWidth={1.5} /> Live scrape XLSX
            </a>
            <a href="/api/students/basic-data/export" className="pm-btn-secondary h-8 px-3 text-xs inline-flex items-center gap-1.5">
              <Download className="w-3.5 h-3.5" strokeWidth={1.5} /> Basic data export
            </a>
          </>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5">
        <StatTile label="Total candidates" value={students.length} meta="In II Year · AD2" />
        <StatTile label="Verified candidates" value={verifiedCount} meta="Marksheets and proofs checked" accent />
        <StatTile label="Pending documents" value={pendingDocsCount} meta="Across 11 categories" />
        <StatTile label="Batch average" value={avgScore} meta={`${missingMandatoryCount} missing mandatory marksheets`} />
      </div>

      <SurfaceCard className="overflow-hidden">
        <div className="p-4 border-b border-[var(--border-subtle)] flex items-center justify-between">
          <h2 className="text-sm font-semibold">Top 10 ranked</h2>
          <span className="text-xs text-[var(--text-muted)]">Click any row to open the evaluation</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="border-b border-[var(--border-subtle)] text-[var(--text-muted)] bg-[var(--bg-subtle)]">
              <tr>
                <th className="p-3 font-medium">Rank</th>
                <th className="p-3 font-medium">Reg no</th>
                <th className="p-3 font-medium">Name</th>
                <th className="p-3 font-medium">CGPA</th>
                <th className="p-3 font-medium">Score</th>
                <th className="p-3 font-medium">Docs</th>
                <th className="p-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {students.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-[var(--text-muted)]">
                    No student submissions yet.
                  </td>
                </tr>
              ) : (
                students.slice(0, 10).map((s) => (
                  <tr
                    key={s.id}
                    onClick={() => onSelectStudent(s.id)}
                    className="cursor-pointer hover:bg-[var(--bg-hover)] ui-transition"
                  >
                    <td className="p-3 font-mono tabular-nums">{s.rank ?? '—'}</td>
                    <td className="p-3 font-mono tabular-nums text-[var(--text-muted)]">{s.registerNumber}</td>
                    <td className="p-3 font-medium">{s.fullName}</td>
                    <td className="p-3 font-mono tabular-nums">{Number(s.cgpa || 0).toFixed(1)}</td>
                    <td className="p-3 font-mono tabular-nums font-semibold text-[var(--accent-text)]">
                      {Number(s.totalScore || 0).toFixed(0)}
                    </td>
                    <td className="p-3 font-mono tabular-nums text-[var(--text-muted)]">{(s.documents || []).length} / 11</td>
                    <td className="p-3"><StatusPill status={s.status} /></td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </SurfaceCard>
    </div>
  );
}

export function CoordinatorStudentsView({
  students,
  onSelectStudent,
  onRefresh,
  notify
}: {
  students: any[];
  onSelectStudent: (id: string) => void;
  onRefresh: () => Promise<void>;
  notify: (msg: string) => void;
}) {
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [unlocking, setUnlocking] = useState(false);

  const filtered = students.filter((s) => {
    const q = query.toLowerCase();
    const matchQ =
      !q ||
      s.fullName.toLowerCase().includes(q) ||
      s.registerNumber.toLowerCase().includes(q) ||
      s.email.toLowerCase().includes(q);
    const matchStatus = statusFilter === 'ALL' || s.status === statusFilter;
    return matchQ && matchStatus;
  });

  const handleBatchUnlock = async () => {
    if (filtered.length === 0) return;
    setUnlocking(true);
    try {
      await api.unlockBatch(
        filtered.map((s) => s.id),
        ['BASIC_DATA', 'DOCUMENTS', 'LINKS']
      );
      await onRefresh();
      notify(`Unlocked ${filtered.length} students for editing.`);
    } catch (err: any) {
      notify(err.message);
    } finally {
      setUnlocking(false);
    }
  };

  return (
    <div className="space-y-5">
      <SectionTitle
        title="Student Roster"
        subtitle={`${filtered.length} candidates · filter: ${statusFilter === 'ALL' ? 'All' : statusFilter}`}
        right={
          <>
            <div className="pm-input flex items-center gap-2 h-8 px-3 w-60">
              <Search className="w-3.5 h-3.5 text-[var(--text-muted)]" strokeWidth={1.5} />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search name or reg no"
                className="bg-transparent text-xs w-full focus:outline-none"
              />
            </div>
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="pm-input h-8 px-2.5 text-xs">
              <option value="ALL">All</option>
              <option value="VERIFIED">Verified</option>
              <option value="PENDING">Pending</option>
            </select>
            <button
              type="button"
              disabled={unlocking || filtered.length === 0}
              onClick={handleBatchUnlock}
              className="pm-btn-secondary h-8 px-3 text-xs inline-flex items-center gap-1.5 disabled:opacity-50"
            >
              <Unlock className="w-3.5 h-3.5" strokeWidth={1.5} />
              {unlocking ? 'Unlocking...' : 'Batch unlock'}
            </button>
          </>
        }
      />

      <SurfaceCard className="overflow-x-auto">
        <table className="w-full text-xs text-left">
          <thead className="border-b border-[var(--border-subtle)] text-[var(--text-muted)] bg-[var(--bg-subtle)]">
            <tr>
              <th className="p-3 font-medium">Rank</th>
              <th className="p-3 font-medium">Reg no</th>
              <th className="p-3 font-medium">Name</th>
              <th className="p-3 font-medium">10th / 12th / CGPA</th>
              <th className="p-3 font-medium">Score</th>
              <th className="p-3 font-medium">Docs</th>
              <th className="p-3 font-medium">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-subtle)]">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={7} className="p-8 text-center text-[var(--text-muted)]">No matching candidates found.</td>
              </tr>
            ) : (
              filtered.map((s) => (
                <tr key={s.id} onClick={() => onSelectStudent(s.id)} className="cursor-pointer hover:bg-[var(--bg-hover)] ui-transition">
                  <td className="p-3 font-mono tabular-nums">#{s.rank ?? '—'}</td>
                  <td className="p-3 font-mono tabular-nums text-[var(--text-muted)]">{s.registerNumber}</td>
                  <td className="p-3 font-medium">{s.fullName}</td>
                  <td className="p-3 font-mono tabular-nums">
                    {Number(s.tenthPercent || 0).toFixed(1)}% · {Number(s.twelfthPercent || 0).toFixed(1)}% · {Number(s.cgpa || 0).toFixed(2)}
                  </td>
                  <td className="p-3 font-mono tabular-nums font-semibold text-[var(--accent-text)]">
                    {Number(s.totalScore || 0).toFixed(1)}
                  </td>
                  <td className="p-3 font-mono tabular-nums">{(s.documents || []).length}</td>
                  <td className="p-3"><StatusPill status={s.status} /></td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </SurfaceCard>
    </div>
  );
}

export function CoordinatorVerifyQueueView({
  students,
  onRefresh,
  notify
}: {
  students: any[];
  onRefresh: () => Promise<void>;
  notify: (msg: string) => void;
}) {
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [busyId, setBusyId] = useState<string | null>(null);
  const [filterKind, setFilterKind] = useState<'all' | 'document' | 'link'>('all');
  const [previewItem, setPreviewItem] = useState<any>(null);

  const pendingDocs: any[] = [];
  const pendingLinks: any[] = [];
  for (const s of students) {
    for (const d of s.documents || []) {
      if (d.status === 'PENDING') pendingDocs.push({ ...d, _kind: 'document', studentName: s.fullName, regNo: s.registerNumber });
    }
    for (const l of s.projectLinks || []) {
      if (l.status === 'PENDING') pendingLinks.push({ ...l, _kind: 'link', studentName: s.fullName, regNo: s.registerNumber });
    }
  }

  const allItems = [
    ...(filterKind === 'link' ? [] : pendingDocs),
    ...(filterKind === 'document' ? [] : pendingLinks)
  ];
  const activePreview = previewItem || allItems[0] || null;

  const handleVerify = async (kind: 'document' | 'link', id: string, status: 'VERIFIED' | 'REJECTED') => {
    setBusyId(id);
    try {
      await api.verifyDocument({ kind, id, status, reviewNote: notes[id] || '' });
      if (previewItem?.id === id) setPreviewItem(null);
      await onRefresh();
      notify(`${kind === 'document' ? 'Document' : 'Link'} marked ${status.toLowerCase()}.`);
    } catch (err: any) {
      notify(err.message);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-5">
      <SectionTitle title="Verification Queue" subtitle="Pending documents and project links across all students" />

      <div className="flex items-center gap-2 text-xs">
        {[
          { id: 'all', label: `All ${pendingDocs.length + pendingLinks.length}` },
          { id: 'document', label: `Documents ${pendingDocs.length}` },
          { id: 'link', label: `Project links ${pendingLinks.length}` }
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setFilterKind(t.id as any)}
            className={`h-8 px-3 rounded-md font-medium border ui-transition ${
              filterKind === t.id
                ? 'border-[var(--accent)] bg-[var(--accent-subtle)] text-[var(--accent-text)]'
                : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="grid lg:grid-cols-12 gap-4 items-start">
        <div className="lg:col-span-8 space-y-3">
          {allItems.length === 0 ? (
            <SurfaceCard className="p-8 text-center text-xs text-[var(--text-muted)]">
              All submitted documents and project links have been reviewed.
            </SurfaceCard>
          ) : (
            allItems.map((item) => {
              const isDoc = item._kind === 'document';
              const selected = activePreview?.id === item.id;
              return (
                <SurfaceCard
                  key={item.id}
                  className={`p-4 space-y-3 text-xs cursor-pointer ui-transition ${selected ? 'border-[var(--accent)]' : ''}`}
                >
                  <div onClick={() => setPreviewItem(item)} className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="px-2 py-0.5 rounded bg-[var(--bg-subtle)] text-[var(--text-secondary)] font-medium">
                        {isDoc ? 'Document' : 'Project link'}
                      </span>
                      <span className="font-semibold text-sm">{item.studentName}</span>
                      <span className="font-mono text-[var(--text-muted)]">· {item.regNo}</span>
                    </div>
                    <span className="text-[11px] text-[var(--text-muted)]">
                      {isDoc ? docCategoryLabel(item.category) : linkCategoryLabel(item.category)}
                    </span>
                  </div>
                  <div onClick={() => setPreviewItem(item)} className="font-mono text-[var(--text-muted)] truncate">
                    {isDoc ? item.fileName : `${item.label} · ${item.url}`}
                  </div>
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <input
                      placeholder="Optional review note"
                      value={notes[item.id] || ''}
                      onChange={(e) => setNotes({ ...notes, [item.id]: e.target.value })}
                      className="pm-input flex-1 min-w-[180px] h-8 px-2.5"
                    />
                    <button
                      type="button"
                      disabled={busyId === item.id}
                      onClick={() => handleVerify(item._kind, item.id, 'VERIFIED')}
                      className="pm-btn-primary h-8 px-3"
                    >
                      Verify
                    </button>
                    <button
                      type="button"
                      disabled={busyId === item.id}
                      onClick={() => handleVerify(item._kind, item.id, 'REJECTED')}
                      className="pm-btn-secondary h-8 px-3 text-red-400"
                    >
                      Reject
                    </button>
                  </div>
                </SurfaceCard>
              );
            })
          )}
        </div>

        <SurfaceCard className="lg:col-span-4 p-5 space-y-3 text-xs sticky top-20">
          <h2 className="text-sm font-semibold">Preview</h2>
          {!activePreview ? (
            <div className="py-12 text-center text-[var(--text-muted)]">Select a pending item to inspect.</div>
          ) : (
            <div className="space-y-3">
              <div className="p-4 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] space-y-2">
                <div className="font-medium text-sm">{activePreview.studentName}</div>
                <div className="font-mono text-[var(--text-muted)]">{activePreview.regNo}</div>
                <div className="text-[var(--accent-text)]">
                  {activePreview._kind === 'document'
                    ? docCategoryLabel(activePreview.category)
                    : linkCategoryLabel(activePreview.category)}
                </div>
                <div className="font-mono break-all text-[var(--text-secondary)]">
                  {activePreview._kind === 'document' ? activePreview.fileName : activePreview.url}
                </div>
              </div>
              {activePreview._kind === 'document' && activePreview.fileUrl && (
                <a
                  href={activePreview.fileUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="pm-btn-secondary w-full h-9 inline-flex items-center justify-center gap-1.5"
                >
                  Open file <ExternalLink className="w-3.5 h-3.5" strokeWidth={1.5} />
                </a>
              )}
              {activePreview._kind === 'link' && activePreview.url && (
                <a
                  href={activePreview.url}
                  target="_blank"
                  rel="noreferrer"
                  className="pm-btn-secondary w-full h-9 inline-flex items-center justify-center gap-1.5"
                >
                  Open link <ExternalLink className="w-3.5 h-3.5" strokeWidth={1.5} />
                </a>
              )}
            </div>
          )}
        </SurfaceCard>
      </div>
    </div>
  );
}

export function CoordinatorMissingDocsView({
  students,
  notify
}: {
  students: any[];
  notify: (msg: string) => void;
}) {
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [customSubject, setCustomSubject] = useState('Action needed: upload your marksheet');
  const [customMessage, setCustomMessage] = useState(
    'Your placement profile is missing a mandatory marksheet. Please upload it under Documents before the coordinator review.'
  );
  const [sending, setSending] = useState(false);

  const [broadcastTitle, setBroadcastTitle] = useState('');
  const [broadcastMsg, setBroadcastMsg] = useState('');
  const [broadcasting, setBroadcasting] = useState(false);

  const missingStudents = students.filter((s) => getMissingMandatory(s).length > 0);

  const toggleId = (id: string) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleSendEmails = async (target: string) => {
    setSending(true);
    try {
      const res = await api.sendMissingDocEmail({
        target,
        studentIds: target === 'CUSTOM_IDS' ? selectedIds : undefined,
        customSubject,
        customMessage
      });
      notify(`Email dispatch complete (${res.sent ?? 0} sent, ${res.failed ?? 0} failed).`);
    } catch (err: any) {
      notify(err.message);
    } finally {
      setSending(false);
    }
  };

  const handleBroadcast = async (e: React.FormEvent) => {
    e.preventDefault();
    setBroadcasting(true);
    try {
      await api.broadcastNotification(broadcastTitle, broadcastMsg, 'ALL');
      setBroadcastTitle('');
      setBroadcastMsg('');
      notify('Broadcast notification sent to all students.');
    } catch (err: any) {
      notify(err.message);
    } finally {
      setBroadcasting(false);
    }
  };

  return (
    <div className="space-y-5">
      <SectionTitle
        title="Missing Docs & Email"
        subtitle="Remind students who haven't uploaded their mandatory marksheets"
      />

      <div className="grid lg:grid-cols-12 gap-4 items-start">
        <SurfaceCard className="lg:col-span-6 p-5 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-semibold">Missing mandatory marksheets</h2>
              <span className="px-2 py-0.5 rounded bg-amber-500/15 text-amber-400 text-[11px] font-mono">
                {missingStudents.length} students
              </span>
            </div>
            <div className="flex items-center gap-2 text-xs">
              <button
                type="button"
                onClick={() => setSelectedIds(missingStudents.map((s) => s.id))}
                className="text-[var(--accent-text)] hover:underline"
              >
                Select all
              </button>
              <button type="button" onClick={() => setSelectedIds([])} className="text-[var(--text-muted)] hover:underline">
                Clear all
              </button>
            </div>
          </div>
          <div className="divide-y divide-[var(--border-subtle)] max-h-[420px] overflow-y-auto">
            {missingStudents.length === 0 ? (
              <div className="py-8 text-center text-xs text-[var(--text-muted)]">
                All {REQUIRED_KEYS.length} mandatory marksheets uploaded.
              </div>
            ) : (
              missingStudents.map((s) => (
                <label key={s.id} className="py-2.5 flex items-center justify-between gap-3 text-xs cursor-pointer">
                  <span className="flex items-center gap-2.5 min-w-0">
                    <input type="checkbox" checked={selectedIds.includes(s.id)} onChange={() => toggleId(s.id)} />
                    <span className="min-w-0">
                      <span className="font-medium block truncate">{s.fullName}</span>
                      <span className="font-mono text-[11px] text-[var(--text-muted)]">{s.registerNumber}</span>
                    </span>
                  </span>
                  <span className="px-2 py-0.5 rounded bg-amber-500/15 text-amber-400 text-[11px] shrink-0">
                    {getMissingMandatory(s).join(' + ')}
                  </span>
                </label>
              ))
            )}
          </div>
        </SurfaceCard>

        <div className="lg:col-span-6 space-y-4">
          <SurfaceCard className="p-5 space-y-3 text-xs">
            <div className="flex items-center gap-2">
              <Mail className="w-4 h-4 text-[var(--accent-text)]" strokeWidth={1.5} />
              <h2 className="text-sm font-semibold">Email reminder</h2>
            </div>
            <div>
              <label className="block text-[11px] font-medium mb-1 text-[var(--text-muted)]">Subject</label>
              <input value={customSubject} onChange={(e) => setCustomSubject(e.target.value)} className="pm-input w-full h-9 px-3" />
            </div>
            <div>
              <label className="block text-[11px] font-medium mb-1 text-[var(--text-muted)]">Message</label>
              <textarea rows={3} value={customMessage} onChange={(e) => setCustomMessage(e.target.value)} className="pm-input w-full p-3" />
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={sending || selectedIds.length === 0}
                onClick={() => handleSendEmails('CUSTOM_IDS')}
                className="pm-btn-primary h-9 px-3 disabled:opacity-50 inline-flex items-center gap-1.5"
              >
                <Send className="w-3.5 h-3.5" strokeWidth={1.5} /> Send to {selectedIds.length} selected
              </button>
              <button
                type="button"
                disabled={sending}
                onClick={() => handleSendEmails('MISSING_MANDATORY')}
                className="pm-btn-secondary h-9 px-3 disabled:opacity-50"
              >
                Email all missing
              </button>
            </div>
          </SurfaceCard>

          <SurfaceCard className="p-5">
            <form onSubmit={handleBroadcast} className="space-y-3 text-xs">
              <h2 className="text-sm font-semibold">Portal broadcast</h2>
              <input
                required
                placeholder="Placement drive opens 20 Dec"
                value={broadcastTitle}
                onChange={(e) => setBroadcastTitle(e.target.value)}
                className="pm-input w-full h-9 px-3"
              />
              <textarea
                required
                rows={2}
                placeholder="Verification review is on Friday. Upload any pending proofs before then."
                value={broadcastMsg}
                onChange={(e) => setBroadcastMsg(e.target.value)}
                className="pm-input w-full p-3"
              />
              <button type="submit" disabled={broadcasting} className="pm-btn-secondary h-9 px-3">
                {broadcasting ? 'Sending...' : 'Broadcast to all students'}
              </button>
            </form>
          </SurfaceCard>
        </div>
      </div>
    </div>
  );
}

export function StudentDetailModal({
  student,
  user,
  onClose,
  onRefresh,
  notify
}: {
  student: any;
  user: any;
  onClose: () => void;
  onRefresh: (id: string) => Promise<void>;
  notify: (msg: string) => void;
}) {
  const [scores, setScores] = useState<Record<string, any>>({ ...(student.scores || {}) });
  const [verify, setVerify] = useState(student.status === 'VERIFIED');
  const [coordinatorNote, setCoordinatorNote] = useState(student.coordinatorNote || '');
  const [saving, setSaving] = useState(false);
  const [rescraping, setRescraping] = useState(false);

  const scopes: string[] = user.permissionScopes || [];
  const canEditScope = (scope: string) => user.isSuperAdmin || scopes.length === 0 || scopes.includes(scope);

  const liveTotal = SCORE_RUBRIC.reduce((sum, item) => sum + (Number(scores[item.key]) || 0), 0);

  const handleSaveScores = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payloadScores: Record<string, number> = {};
      for (const item of SCORE_RUBRIC) {
        if (canEditScope(item.scope) && scores[item.key] !== undefined) {
          payloadScores[item.key] = Number(scores[item.key]);
        }
      }
      await api.scoreStudent(student.id, { scores: payloadScores, verify, coordinatorNote });
      await onRefresh(student.id);
      notify('Evaluation saved.');
    } catch (err: any) {
      notify(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleRescrape = async () => {
    setRescraping(true);
    try {
      await api.rescrapeStudent(student.id);
      await onRefresh(student.id);
      notify('GitHub and LeetCode profiles rescraped.');
    } catch (err: any) {
      notify(err.message);
    } finally {
      setRescraping(false);
    }
  };

  const handleUnlock = async () => {
    try {
      await api.unlockStudent(student.id, ['BASIC_DATA', 'DOCUMENTS', 'LINKS']);
      await onRefresh(student.id);
      notify('Student sections unlocked.');
    } catch (err: any) {
      notify(err.message);
    }
  };

  const handleVerifyItem = async (kind: 'document' | 'link', id: string, status: 'VERIFIED' | 'REJECTED') => {
    try {
      await api.verifyDocument({ kind, id, status });
      await onRefresh(student.id);
      notify('Item updated.');
    } catch (err: any) {
      notify(err.message);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/65 backdrop-blur-[2px] flex items-center justify-center p-4">
      <SurfaceCard className="max-w-4xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-5">
        <div className="flex items-start justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <h2 className="text-lg font-semibold">{student.fullName}</h2>
              <StatusPill status={student.status} />
            </div>
            <p className="text-xs font-mono mt-1 text-[var(--text-muted)]">
              {student.registerNumber} · {student.email} · Section {student.section || 'AD2'}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button type="button" disabled={rescraping} onClick={handleRescrape} className="pm-btn-secondary h-8 px-3 text-xs inline-flex items-center gap-1.5">
              <RefreshCw className={`w-3.5 h-3.5 ${rescraping ? 'animate-spin' : ''}`} strokeWidth={1.5} /> Rescrape
            </button>
            <button type="button" onClick={handleUnlock} className="pm-btn-secondary h-8 px-3 text-xs inline-flex items-center gap-1.5">
              <Unlock className="w-3.5 h-3.5" strokeWidth={1.5} /> Unlock sections
            </button>
            <button type="button" onClick={onClose} aria-label="Close modal" className="pm-btn-secondary h-8 w-8 flex items-center justify-center">
              <X className="w-4 h-4" strokeWidth={1.5} />
            </button>
          </div>
        </div>

        <form onSubmit={handleSaveScores} className="grid lg:grid-cols-12 gap-5">
          <div className="lg:col-span-7 space-y-3">
            <div>
              <h3 className="text-sm font-semibold">Rubric scores</h3>
              <p className="text-[11px] text-[var(--text-muted)]">Greyed fields are outside your scope and can't be edited.</p>
            </div>
            <div className="grid sm:grid-cols-2 gap-2.5 text-xs">
              {SCORE_RUBRIC.map((item) => {
                const allowed = canEditScope(item.scope);
                return (
                  <div key={item.key} className="p-2.5 border border-[var(--border-subtle)] bg-[var(--bg-subtle)] rounded-lg">
                    <div className="flex items-center justify-between mb-1">
                      <label className="font-medium">{item.label}</label>
                      <span className="font-mono text-[11px] text-[var(--text-muted)]">/{item.max}</span>
                    </div>
                    {allowed && user.canScore ? (
                      <input
                        type="number"
                        step="0.5"
                        min="0"
                        max={item.max}
                        value={scores[item.key] ?? 0}
                        onChange={(e) => setScores({ ...scores, [item.key]: e.target.value })}
                        className="pm-input w-full h-8 px-2.5 font-mono tabular-nums"
                      />
                    ) : (
                      <div className="h-8 px-2.5 flex items-center rounded bg-[var(--bg-canvas)] text-[11px] text-[var(--text-muted)]">
                        Locked · outside scope
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
            <div className="flex items-center justify-between pt-2 text-xs font-mono">
              <span className="text-[var(--text-muted)]">Total</span>
              <span className="text-sm font-semibold text-[var(--accent-text)]">{liveTotal.toFixed(1)} / 100</span>
            </div>
          </div>

          <div className="lg:col-span-5 space-y-4 text-xs">
            <div className="space-y-2">
              <label className="block font-semibold text-sm">Coordinator note</label>
              <textarea
                rows={3}
                placeholder="Certificate dates need checking before I verify."
                value={coordinatorNote}
                onChange={(e) => setCoordinatorNote(e.target.value)}
                className="pm-input w-full p-3"
              />
              <label className="flex items-center gap-2 cursor-pointer pt-1">
                <input type="checkbox" checked={verify} onChange={(e) => setVerify(e.target.checked)} />
                <span className="font-medium inline-flex items-center gap-1">
                  <ShieldCheck className="w-4 h-4 text-[var(--accent-text)]" strokeWidth={1.5} /> Mark as verified
                </span>
              </label>
              <button type="submit" disabled={saving || !user.canScore} className="pm-btn-primary w-full h-9 disabled:opacity-50">
                {saving ? 'Saving...' : 'Save evaluation'}
              </button>
            </div>

            <div className="space-y-2 pt-2 border-t border-[var(--border-subtle)]">
              <h3 className="text-sm font-semibold">Uploaded documents ({(student.documents || []).length})</h3>
              <div className="divide-y divide-[var(--border-subtle)] border border-[var(--border-subtle)] rounded-lg max-h-56 overflow-y-auto">
                {(student.documents || []).length === 0 ? (
                  <div className="p-3 text-[var(--text-muted)]">No documents uploaded.</div>
                ) : (
                  student.documents.map((d: any) => (
                    <div key={d.id} className="p-2.5 flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <div className="font-mono truncate">{d.fileName}</div>
                        <div className="text-[11px] text-[var(--text-muted)]">{docCategoryLabel(d.category)} · {d.status}</div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        {d.fileUrl && (
                          <a href={d.fileUrl} target="_blank" rel="noreferrer" className="text-[var(--text-secondary)] hover:underline">
                            Open
                          </a>
                        )}
                        {user.canScore && (
                          <>
                            <button type="button" onClick={() => handleVerifyItem('document', d.id, 'VERIFIED')} className="text-emerald-400 hover:underline">
                              Verify
                            </button>
                            <button type="button" onClick={() => handleVerifyItem('document', d.id, 'REJECTED')} className="text-red-400 hover:underline">
                              Reject
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </form>
      </SurfaceCard>
    </div>
  );
}
