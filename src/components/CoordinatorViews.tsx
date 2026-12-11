"use client";

import React, { useState } from 'react';
import {
  Search, Download, RefreshCw, Check, X, ExternalLink,
  Mail, Send, Unlock, ShieldCheck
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
    <div className="space-y-6">
      <SectionTitle
        title="Coordinator desk"
        subtitle="Section AD2 evaluation queue, verification status, and institutional exports"
        right={
          <>
            <button
              type="button"
              disabled={busy}
              onClick={handleRecalculate}
              className="pm-btn-secondary h-9 px-3 text-xs inline-flex items-center gap-1.5"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${busy ? 'animate-spin' : ''}`} strokeWidth={1.5} />
              Recalculate ranks
            </button>
            <a href="/api/students/export" className="pm-btn-primary h-9 px-3 text-xs inline-flex items-center gap-1.5">
              <Download className="w-3.5 h-3.5" strokeWidth={1.5} /> Export XLSX
            </a>
            <a href="/api/students/export/live" className="pm-btn-secondary h-9 px-3 text-xs inline-flex items-center gap-1.5">
              <Download className="w-3.5 h-3.5" strokeWidth={1.5} /> Live scrape XLSX
            </a>
            <a href="/api/students/basic-data/export" className="pm-btn-secondary h-9 px-3 text-xs inline-flex items-center gap-1.5">
              <Download className="w-3.5 h-3.5" strokeWidth={1.5} /> Basic data
            </a>
          </>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatTile label="Total candidates" value={students.length} meta="Active AD2 submissions" accent />
        <StatTile label="Verified candidates" value={verifiedCount} meta={`of ${students.length} total`} />
        <StatTile label="Pending documents" value={pendingDocsCount} meta="Awaiting review" />
        <StatTile label="Batch average" value={avgScore} meta={`${missingMandatoryCount} missing mandatory docs`} />
      </div>

      <SurfaceCard className="overflow-hidden">
        <div className="p-5 border-b border-[var(--border-subtle)] flex items-center justify-between">
          <div>
            <h2 className="text-sm font-medium">Top ranked candidates</h2>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">Click any row to open the scoring and verification drawer</p>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="border-b border-[var(--border-subtle)] text-[var(--text-muted)] bg-[var(--bg-subtle)]">
              <tr>
                <th className="p-3.5 font-medium">Rank</th>
                <th className="p-3.5 font-medium">Reg No</th>
                <th className="p-3.5 font-medium">Student</th>
                <th className="p-3.5 font-medium">CGPA</th>
                <th className="p-3.5 font-medium">Score</th>
                <th className="p-3.5 font-medium">Docs</th>
                <th className="p-3.5 font-medium">Status</th>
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
                    <td className="p-3.5 font-mono tabular-nums">#{s.rank ?? '—'}</td>
                    <td className="p-3.5 font-mono tabular-nums">{s.registerNumber}</td>
                    <td className="p-3.5 font-medium">{s.fullName}</td>
                    <td className="p-3.5 font-mono tabular-nums">{Number(s.cgpa || 0).toFixed(2)}</td>
                    <td className="p-3.5 font-mono tabular-nums font-medium">{Number(s.totalScore || 0).toFixed(1)}</td>
                    <td className="p-3.5 font-mono tabular-nums">{(s.documents || []).length}</td>
                    <td className="p-3.5"><StatusPill status={s.status} /></td>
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
    <div className="space-y-6">
      <SectionTitle
        title="Student roster"
        subtitle={`${filtered.length} of ${students.length} candidates shown`}
        right={
          <>
            <div className="pm-input flex items-center gap-2 h-9 px-3 w-64">
              <Search className="w-4 h-4 text-[var(--text-muted)]" strokeWidth={1.5} />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search name or reg no"
                className="bg-transparent text-xs w-full focus:outline-none"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="pm-input h-9 px-3 text-xs"
            >
              <option value="ALL">All statuses</option>
              <option value="VERIFIED">Verified</option>
              <option value="PENDING">Pending</option>
            </select>
            <button
              type="button"
              disabled={unlocking || filtered.length === 0}
              onClick={handleBatchUnlock}
              className="pm-btn-secondary h-9 px-3 text-xs inline-flex items-center gap-1.5 disabled:opacity-50"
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
              <th className="p-3.5 font-medium">Rank</th>
              <th className="p-3.5 font-medium">Reg No</th>
              <th className="p-3.5 font-medium">Name</th>
              <th className="p-3.5 font-medium">10th / 12th / CGPA</th>
              <th className="p-3.5 font-medium">Score</th>
              <th className="p-3.5 font-medium">Docs</th>
              <th className="p-3.5 font-medium">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-subtle)]">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={7} className="p-8 text-center text-[var(--text-muted)]">
                  No matching candidates found.
                </td>
              </tr>
            ) : (
              filtered.map((s) => (
                <tr
                  key={s.id}
                  onClick={() => onSelectStudent(s.id)}
                  className="cursor-pointer hover:bg-[var(--bg-hover)] ui-transition"
                >
                  <td className="p-3.5 font-mono tabular-nums">#{s.rank ?? '—'}</td>
                  <td className="p-3.5 font-mono tabular-nums">{s.registerNumber}</td>
                  <td className="p-3.5 font-medium">{s.fullName}</td>
                  <td className="p-3.5 font-mono tabular-nums">
                    {Number(s.tenthPercent || 0).toFixed(1)}% · {Number(s.twelfthPercent || 0).toFixed(1)}% · {Number(s.cgpa || 0).toFixed(2)}
                  </td>
                  <td className="p-3.5 font-mono tabular-nums font-medium">{Number(s.totalScore || 0).toFixed(1)}</td>
                  <td className="p-3.5 font-mono tabular-nums">{(s.documents || []).length}</td>
                  <td className="p-3.5"><StatusPill status={s.status} /></td>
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

  const pendingDocs: any[] = [];
  const pendingLinks: any[] = [];
  for (const s of students) {
    for (const d of s.documents || []) {
      if (d.status === 'PENDING') pendingDocs.push({ ...d, studentName: s.fullName, regNo: s.registerNumber });
    }
    for (const l of s.projectLinks || []) {
      if (l.status === 'PENDING') pendingLinks.push({ ...l, studentName: s.fullName, regNo: s.registerNumber });
    }
  }

  const handleVerify = async (kind: 'document' | 'link', id: string, status: 'VERIFIED' | 'REJECTED') => {
    setBusyId(id);
    try {
      await api.verifyDocument({ kind, id, status, reviewNote: notes[id] || '' });
      await onRefresh();
      notify(`${kind === 'document' ? 'Document' : 'Link'} marked ${status.toLowerCase()}.`);
    } catch (err: any) {
      notify(err.message);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <SectionTitle
        title="Verification queue"
        subtitle={`${pendingDocs.length} pending documents · ${pendingLinks.length} pending project links`}
      />

      <SurfaceCard className="divide-y divide-[var(--border-subtle)]">
        {pendingDocs.length === 0 && pendingLinks.length === 0 ? (
          <div className="p-8 text-center text-xs text-[var(--text-muted)]">
            All submitted documents and project links have been reviewed.
          </div>
        ) : (
          <>
            {pendingDocs.map((d) => (
              <div key={d.id} className="p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4 text-xs">
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-medium text-sm">{d.studentName}</span>
                    <span className="font-mono text-[var(--text-muted)]">{d.regNo}</span>
                    <span className="px-2 py-0.5 bg-[var(--bg-subtle)] rounded-md">
                      {docCategoryLabel(d.category)}
                    </span>
                  </div>
                  <div className="font-mono text-[var(--text-muted)]">{d.fileName}</div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {d.fileUrl && (
                    <a href={d.fileUrl} target="_blank" rel="noreferrer" className="pm-btn-secondary h-8 px-3 inline-flex items-center gap-1">
                      View <ExternalLink className="w-3.5 h-3.5" strokeWidth={1.5} />
                    </a>
                  )}
                  <input
                    placeholder="Review note (optional)"
                    value={notes[d.id] || ''}
                    onChange={(e) => setNotes({ ...notes, [d.id]: e.target.value })}
                    className="pm-input h-8 px-2.5 w-44"
                  />
                  <button
                    type="button"
                    disabled={busyId === d.id}
                    onClick={() => handleVerify('document', d.id, 'VERIFIED')}
                    className="pm-btn-primary h-8 px-3 inline-flex items-center gap-1"
                  >
                    <Check className="w-3.5 h-3.5" strokeWidth={1.5} /> Verify
                  </button>
                  <button
                    type="button"
                    disabled={busyId === d.id}
                    onClick={() => handleVerify('document', d.id, 'REJECTED')}
                    className="pm-btn-secondary h-8 px-3 inline-flex items-center gap-1"
                  >
                    <X className="w-3.5 h-3.5" strokeWidth={1.5} /> Reject
                  </button>
                </div>
              </div>
            ))}
            {pendingLinks.map((l) => (
              <div key={l.id} className="p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4 text-xs">
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-medium text-sm">{l.studentName}</span>
                    <span className="font-mono text-[var(--text-muted)]">{l.regNo}</span>
                    <span className="px-2 py-0.5 bg-[var(--bg-subtle)] rounded-md">
                      {linkCategoryLabel(l.category)}
                    </span>
                  </div>
                  <a href={l.url} target="_blank" rel="noreferrer" className="text-[var(--accent-text)] hover:underline">
                    {l.label} — {l.url}
                  </a>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    placeholder="Review note (optional)"
                    value={notes[l.id] || ''}
                    onChange={(e) => setNotes({ ...notes, [l.id]: e.target.value })}
                    className="pm-input h-8 px-2.5 w-44"
                  />
                  <button
                    type="button"
                    disabled={busyId === l.id}
                    onClick={() => handleVerify('link', l.id, 'VERIFIED')}
                    className="pm-btn-primary h-8 px-3 inline-flex items-center gap-1"
                  >
                    <Check className="w-3.5 h-3.5" strokeWidth={1.5} /> Verify
                  </button>
                  <button
                    type="button"
                    disabled={busyId === l.id}
                    onClick={() => handleVerify('link', l.id, 'REJECTED')}
                    className="pm-btn-secondary h-8 px-3 inline-flex items-center gap-1"
                  >
                    <X className="w-3.5 h-3.5" strokeWidth={1.5} /> Reject
                  </button>
                </div>
              </div>
            ))}
          </>
        )}
      </SurfaceCard>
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
  const [customSubject, setCustomSubject] = useState('Reminder: Pending Placement Documents — Section AD2');
  const [customMessage, setCustomMessage] = useState('Please upload your pending 10th, 12th, and CGPA marksheets on the Placement Metrics portal.');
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
    <div className="space-y-6">
      <SectionTitle
        title="Missing documents & outreach"
        subtitle={`${missingStudents.length} students missing at least one mandatory marksheet (${REQUIRED_KEYS.length} required)`}
      />

      <div className="grid lg:grid-cols-12 gap-4">
        <SurfaceCard className="lg:col-span-7 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-medium">Students missing mandatory documents</h2>
            <button
              type="button"
              onClick={() =>
                setSelectedIds(selectedIds.length === missingStudents.length ? [] : missingStudents.map((s) => s.id))
              }
              className="text-xs font-medium text-[var(--accent-text)] hover:underline"
            >
              {selectedIds.length === missingStudents.length ? 'Clear all' : 'Select all'}
            </button>
          </div>
          <div className="divide-y divide-[var(--border-subtle)] max-h-96 overflow-y-auto">
            {missingStudents.length === 0 ? (
              <div className="py-8 text-center text-xs text-[var(--text-muted)]">
                All students have uploaded mandatory documents.
              </div>
            ) : (
              missingStudents.map((s) => (
                <label key={s.id} className="py-3 flex items-start gap-3 text-xs cursor-pointer">
                  <input
                    type="checkbox"
                    checked={selectedIds.includes(s.id)}
                    onChange={() => toggleId(s.id)}
                    className="mt-0.5"
                  />
                  <div>
                    <div className="font-medium">
                      {s.fullName} <span className="font-mono text-[var(--text-muted)]">({s.registerNumber})</span>
                    </div>
                    <div className="text-[var(--text-muted)] mt-0.5">Missing: {getMissingMandatory(s).join(', ')}</div>
                  </div>
                </label>
              ))
            )}
          </div>
        </SurfaceCard>

        <div className="lg:col-span-5 space-y-4">
          <SurfaceCard className="p-6 space-y-3 text-xs">
            <div className="flex items-center gap-2">
              <Mail className="w-4 h-4 text-[var(--text-muted)]" strokeWidth={1.5} />
              <h2 className="text-sm font-medium">Send reminder emails</h2>
            </div>
            <div>
              <label className="block font-medium mb-1 text-[var(--text-secondary)]">Subject</label>
              <input value={customSubject} onChange={(e) => setCustomSubject(e.target.value)} className="pm-input w-full h-9 px-3" />
            </div>
            <div>
              <label className="block font-medium mb-1 text-[var(--text-secondary)]">Message</label>
              <textarea rows={3} value={customMessage} onChange={(e) => setCustomMessage(e.target.value)} className="pm-input w-full p-3" />
            </div>
            <div className="flex flex-wrap gap-2 pt-1">
              <button
                type="button"
                disabled={sending || selectedIds.length === 0}
                onClick={() => handleSendEmails('CUSTOM_IDS')}
                className="pm-btn-primary h-9 px-3 disabled:opacity-50 inline-flex items-center gap-1.5"
              >
                <Send className="w-3.5 h-3.5" strokeWidth={1.5} /> Send to selected ({selectedIds.length})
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

          <SurfaceCard className="p-6">
            <form onSubmit={handleBroadcast} className="space-y-3 text-xs">
              <h2 className="text-sm font-medium">Portal broadcast notification</h2>
              <input
                required
                placeholder="Announcement title"
                value={broadcastTitle}
                onChange={(e) => setBroadcastTitle(e.target.value)}
                className="pm-input w-full h-9 px-3"
              />
              <textarea
                required
                rows={2}
                placeholder="Announcement message"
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
      await api.scoreStudent(student.id, {
        scores: payloadScores,
        verify,
        coordinatorNote
      });
      await onRefresh(student.id);
      notify('Scores and verification status saved.');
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
      notify('Student sections unlocked for editing.');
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
    <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-[2px] flex items-center justify-center p-4">
      <SurfaceCard className="max-w-4xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-6">
        <div className="flex items-start justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
          <div>
            <div className="flex items-center gap-3 flex-wrap">
              <h2 className="text-lg font-medium">{student.fullName}</h2>
              <span className="text-xs font-mono text-[var(--text-muted)]">{student.registerNumber}</span>
              <StatusPill status={student.status} />
            </div>
            <p className="text-xs mt-1 text-[var(--text-muted)]">
              {student.email} · 10th: {student.tenthPercent}% · 12th: {student.twelfthPercent}% · CGPA: {Number(student.cgpa || 0).toFixed(2)}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={rescraping}
              onClick={handleRescrape}
              className="pm-btn-secondary h-8 px-3 text-xs inline-flex items-center gap-1.5"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${rescraping ? 'animate-spin' : ''}`} strokeWidth={1.5} />
              Rescrape
            </button>
            <button type="button" onClick={handleUnlock} className="pm-btn-secondary h-8 px-3 text-xs inline-flex items-center gap-1.5">
              <Unlock className="w-3.5 h-3.5" strokeWidth={1.5} /> Unlock
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close modal"
              className="pm-btn-secondary h-8 w-8 flex items-center justify-center"
            >
              <X className="w-4 h-4" strokeWidth={1.5} />
            </button>
          </div>
        </div>

        <form onSubmit={handleSaveScores} className="space-y-4">
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
            {SCORE_RUBRIC.map((item) => {
              const allowed = canEditScope(item.scope);
              return (
                <div key={item.key} className="p-3 border border-[var(--border-subtle)] bg-[var(--bg-subtle)] rounded-lg">
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="font-medium">{item.label}</label>
                    <span className="font-mono text-[var(--text-muted)]">max {item.max}</span>
                  </div>
                  <input
                    type="number"
                    step="0.5"
                    min="0"
                    max={item.max}
                    disabled={!allowed || !user.canScore}
                    value={scores[item.key] ?? 0}
                    onChange={(e) => setScores({ ...scores, [item.key]: e.target.value })}
                    className="pm-input w-full h-8 px-2.5 font-mono tabular-nums disabled:opacity-50"
                  />
                </div>
              );
            })}
          </div>

          <div className="grid sm:grid-cols-12 gap-3 items-center text-xs">
            <div className="sm:col-span-7">
              <input
                placeholder="Coordinator note"
                value={coordinatorNote}
                onChange={(e) => setCoordinatorNote(e.target.value)}
                className="pm-input w-full h-9 px-3"
              />
            </div>
            <label className="sm:col-span-3 flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={verify} onChange={(e) => setVerify(e.target.checked)} />
              <span className="font-medium inline-flex items-center gap-1">
                <ShieldCheck className="w-4 h-4" strokeWidth={1.5} /> Mark Verified
              </span>
            </label>
            <div className="sm:col-span-2 text-right">
              <button
                type="submit"
                disabled={saving || !user.canScore}
                className="pm-btn-primary w-full h-9 px-3 disabled:opacity-50"
              >
                {saving ? 'Saving...' : 'Save'}
              </button>
            </div>
          </div>
        </form>

        <div className="space-y-2">
          <h3 className="text-sm font-medium">Documents ({(student.documents || []).length})</h3>
          <div className="divide-y divide-[var(--border-subtle)] border border-[var(--border-subtle)] rounded-lg">
            {(student.documents || []).length === 0 ? (
              <div className="p-4 text-xs text-[var(--text-muted)]">No documents uploaded.</div>
            ) : (
              student.documents.map((d: any) => (
                <div key={d.id} className="p-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div>
                    <span className="font-medium">{docCategoryLabel(d.category)}</span>{' '}
                    <span className="font-mono text-[var(--text-muted)]">· {d.fileName}</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <StatusPill status={d.status} />
                    {d.fileUrl && (
                      <a href={d.fileUrl} target="_blank" rel="noreferrer" className="text-[var(--accent-text)] hover:underline">
                        Open
                      </a>
                    )}
                    {user.canScore && (
                      <>
                        <button type="button" onClick={() => handleVerifyItem('document', d.id, 'VERIFIED')} className="text-emerald-600 dark:text-emerald-400 hover:underline">
                          Verify
                        </button>
                        <button type="button" onClick={() => handleVerifyItem('document', d.id, 'REJECTED')} className="text-red-600 dark:text-red-400 hover:underline">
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
      </SurfaceCard>
    </div>
  );
}
