"use client";

import React, { useState, useEffect } from 'react';
import { KeyRound, Database, Download, RotateCcw } from 'lucide-react';
import { api, SCORE_SCOPE_OPTIONS } from '@/lib/api-client';
import { SurfaceCard, SectionTitle } from './ui/Primitives';

export function AdminCoordinatorsView({ notify }: { notify: (msg: string) => void }) {
  const [coordinators, setCoordinators] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [email, setEmail] = useState('');
  const [selectedScopes, setSelectedScopes] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.listCoordinators();
      setCoordinators(res.coordinators || []);
    } catch (err: any) {
      notify(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const toggleNewScope = (key: string) => {
    setSelectedScopes((prev) => (prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]));
  };

  const handleAssign = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.createCoordinator({ email, permissionScopes: selectedScopes, canScore: true });
      setEmail('');
      setSelectedScopes([]);
      await load();
      notify('Coordinator promoted.');
    } catch (err: any) {
      notify(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleTogglePerm = async (coord: any, field: string) => {
    try {
      await api.updateCoordinator({ id: coord.id, [field]: !coord[field] });
      await load();
      notify('Permissions updated.');
    } catch (err: any) {
      notify(err.message);
    }
  };

  const handleRevoke = async (id: string) => {
    try {
      await api.deleteCoordinator(id);
      await load();
      notify('Coordinator revoked.');
    } catch (err: any) {
      notify(err.message);
    }
  };

  return (
    <div className="space-y-5">
      <SectionTitle title="Coordinators" subtitle="Super admin · promote accounts and assign section scopes" />

      <SurfaceCard className="p-5 space-y-4 text-xs">
        <form onSubmit={handleAssign} className="space-y-3">
          <div className="flex flex-col sm:flex-row gap-2.5">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="student@srmist.edu.in"
              className="pm-input flex-1 h-9 px-3"
            />
            <button type="submit" disabled={saving} className="pm-btn-primary h-9 px-4 shrink-0">
              {saving ? 'Promoting...' : 'Promote'}
            </button>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {SCORE_SCOPE_OPTIONS.map((sc) => {
              const active = selectedScopes.includes(sc.key);
              return (
                <button
                  key={sc.key}
                  type="button"
                  onClick={() => toggleNewScope(sc.key)}
                  className={`px-2 py-0.5 border rounded font-mono text-[11px] ui-transition ${
                    active
                      ? 'border-[var(--accent)] bg-[var(--accent-subtle)] text-[var(--accent-text)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-muted)]'
                  }`}
                >
                  {sc.key}
                </button>
              );
            })}
          </div>
        </form>

        <div className="divide-y divide-[var(--border-subtle)] pt-2">
          {loading ? (
            <div className="py-6 text-center text-[var(--text-muted)]">Loading coordinators...</div>
          ) : coordinators.length === 0 ? (
            <div className="py-6 text-center text-[var(--text-muted)]">No coordinators assigned yet.</div>
          ) : (
            coordinators.map((c) => (
              <div key={c.id} className="py-3 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-sm">{c.fullName}</span>
                    <span className="text-[var(--text-muted)] font-mono">{c.registerNumber}</span>
                    {c.isSuperAdmin && (
                      <span className="px-2 py-0.5 rounded bg-[var(--accent-subtle)] text-[var(--accent-text)] text-[11px]">Super Admin</span>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {(c.permissionScopes?.length ? c.permissionScopes : ['ALL SECTIONS']).map((sc: string) => (
                      <span key={sc} className="px-2 py-0.5 rounded bg-[var(--bg-subtle)] border border-[var(--border-subtle)] font-mono text-[10px]">
                        {sc}
                      </span>
                    ))}
                  </div>
                </div>
                {!c.isSuperAdmin && (
                  <div className="flex flex-wrap items-center gap-2">
                    <button type="button" onClick={() => handleTogglePerm(c, 'canScore')} className="pm-btn-secondary h-8 px-3">
                      Score & verify: {c.canScore ? 'On' : 'Off'}
                    </button>
                    <button type="button" onClick={() => handleTogglePerm(c, 'canViewSubmissions')} className="pm-btn-secondary h-8 px-3">
                      View roster: {c.canViewSubmissions ? 'On' : 'Off'}
                    </button>
                    <button type="button" onClick={() => handleRevoke(c.id)} className="pm-btn-secondary h-8 px-3 text-red-400">
                      Revoke
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </SurfaceCard>
    </div>
  );
}

export function AdminForgotRequestsView({ notify }: { notify: (msg: string) => void }) {
  const [requests, setRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.listForgotRequests();
      setRequests(res.requests || []);
    } catch (err: any) {
      notify(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleAction = async (id: string, action: string) => {
    try {
      await api.manageForgotRequest(id, action);
      await load();
      notify(`Request ${action.toLowerCase()}.`);
    } catch (err: any) {
      notify(err.message);
    }
  };

  return (
    <div className="space-y-5">
      <SectionTitle title="Password Resets" subtitle="Approve requests so users can claim a new password on their next sign-in" />
      <SurfaceCard className="divide-y divide-[var(--border-subtle)]">
        {loading ? (
          <div className="p-8 text-center text-xs text-[var(--text-muted)]">Loading requests...</div>
        ) : requests.length === 0 ? (
          <div className="p-8 text-center text-xs text-[var(--text-muted)]">No password reset requests.</div>
        ) : (
          requests.map((r) => (
            <div key={r.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <KeyRound className="w-4 h-4 text-[var(--text-muted)]" strokeWidth={1.5} />
                  <span className="font-semibold text-sm">{r.fullName || r.student?.fullName || r.email}</span>
                  <span className="font-mono text-[var(--text-muted)]">{r.registerNumber || r.student?.registerNumber}</span>
                </div>
                <div className="text-[var(--text-muted)]">
                  {r.email} · {r.status} · Requested {new Date(r.createdAt).toLocaleDateString()}
                </div>
              </div>
              {r.status === 'PENDING' && (
                <div className="flex items-center gap-2">
                  <button type="button" onClick={() => handleAction(r.id, 'APPROVE')} className="pm-btn-primary h-8 px-3">
                    Approve
                  </button>
                  <button type="button" onClick={() => handleAction(r.id, 'REJECT')} className="pm-btn-secondary h-8 px-3 text-red-400">
                    Reject
                  </button>
                </div>
              )}
            </div>
          ))
        )}
      </SurfaceCard>
    </div>
  );
}

export function AdminSettingsArchivesView({ notify }: { notify: (msg: string) => void }) {
  const [settings, setSettings] = useState<any>(null);
  const [archives, setArchives] = useState<any[]>([]);
  const [busy, setBusy] = useState(false);

  const load = async () => {
    try {
      const [sRes, aRes] = await Promise.all([api.getSettings(), api.listArchives()]);
      setSettings(sRes);
      setArchives(aRes.archives || []);
    } catch (err: any) {
      notify(err.message);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const toggleLock = async () => {
    if (!settings) return;
    setBusy(true);
    try {
      await api.updateSettings({ submissionsLocked: !settings.submissionsLocked });
      await load();
      notify(`Submissions ${!settings.submissionsLocked ? 'locked' : 'unlocked'}.`);
    } catch (err: any) {
      notify(err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleCreateArchive = async () => {
    setBusy(true);
    try {
      await api.createArchive();
      await load();
      notify('Snapshot archive created.');
    } catch (err: any) {
      notify(err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleRestore = async (filename: string) => {
    setBusy(true);
    try {
      await api.restoreArchive(filename);
      await load();
      notify(`Restored snapshot ${filename}.`);
    } catch (err: any) {
      notify(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-5">
      <SectionTitle title="Governance & backups" subtitle="Portal submission locks, database snapshots, and JSON exports" />

      <div className="grid sm:grid-cols-2 gap-4">
        <SurfaceCard className="p-5 flex items-center justify-between gap-4 text-xs">
          <div>
            <div className="text-sm font-semibold">Portal submissions</div>
            <div className="mt-1">
              <span className={`px-2 py-0.5 rounded font-medium ${settings?.submissionsLocked ? 'bg-amber-500/15 text-amber-400' : 'bg-emerald-500/15 text-emerald-400'}`}>
                {settings?.submissionsLocked ? 'Locked' : 'Open'}
              </span>
            </div>
          </div>
          <button type="button" disabled={busy || !settings} onClick={toggleLock} className="pm-btn-secondary h-9 px-4 shrink-0">
            {settings?.submissionsLocked ? 'Unlock submissions' : 'Lock submissions'}
          </button>
        </SurfaceCard>

        <SurfaceCard className="p-5 flex items-center justify-between gap-4 text-xs">
          <div>
            <div className="text-sm font-semibold">Database backup</div>
            <div className="text-[var(--text-muted)] mt-0.5">Download JSON or create server snapshot</div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <a href="/api/admin/backup" className="pm-btn-secondary h-9 px-3 inline-flex items-center gap-1.5">
              <Download className="w-3.5 h-3.5" strokeWidth={1.5} /> JSON
            </a>
            <button type="button" disabled={busy} onClick={handleCreateArchive} className="pm-btn-primary h-9 px-3 inline-flex items-center gap-1.5">
              <Database className="w-3.5 h-3.5" strokeWidth={1.5} /> Create snapshot
            </button>
          </div>
        </SurfaceCard>
      </div>

      <SurfaceCard className="divide-y divide-[var(--border-subtle)]">
        <div className="p-4 text-sm font-semibold">Saved snapshots ({archives.length})</div>
        {archives.length === 0 ? (
          <div className="p-8 text-center text-xs text-[var(--text-muted)]">No snapshot archives found.</div>
        ) : (
          archives.map((a) => (
            <div key={a.filename} className="p-4 flex items-center justify-between gap-4 text-xs">
              <div>
                <div className="font-mono font-medium">{a.filename}</div>
                <div className="text-[var(--text-muted)]">
                  Created {new Date(a.createdAt).toLocaleString()} · {(a.sizeBytes / 1024).toFixed(1)} KB
                </div>
              </div>
              <button type="button" disabled={busy} onClick={() => handleRestore(a.filename)} className="pm-btn-secondary h-8 px-3 inline-flex items-center gap-1.5">
                <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.5} /> Restore
              </button>
            </div>
          ))
        )}
      </SurfaceCard>
    </div>
  );
}
