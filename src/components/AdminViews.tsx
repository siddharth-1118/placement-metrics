"use client";

import React, { useState, useEffect } from 'react';
import { Shield, KeyRound, Database, Download, RotateCcw, Plus, Trash2, Check, X } from 'lucide-react';
import { api, SCORE_SCOPE_OPTIONS } from '@/lib/api-client';
import type { ThemeConfig, CardComponent } from './StudentViews';

export function AdminCoordinatorsView({
  theme,
  Card,
  notify
}: {
  theme: ThemeConfig;
  Card: CardComponent;
  notify: (msg: string) => void;
}) {
  const [coordinators, setCoordinators] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [email, setEmail] = useState('');
  const [selectedScopes, setSelectedScopes] = useState<string[]>([]);
  const [canScore, setCanScore] = useState(true);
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
      await api.createCoordinator({
        email,
        permissionScopes: selectedScopes,
        canScore
      });
      setEmail('');
      setSelectedScopes([]);
      await load();
      notify('Coordinator assigned.');
    } catch (err: any) {
      notify(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleTogglePerm = async (coord: any, field: string) => {
    try {
      await api.updateCoordinator({
        id: coord.id,
        [field]: !coord[field]
      });
      await load();
      notify('Coordinator permissions updated.');
    } catch (err: any) {
      notify(err.message);
    }
  };

  const handleRevoke = async (id: string) => {
    try {
      await api.deleteCoordinator(id);
      await load();
      notify('Coordinator access revoked.');
    } catch (err: any) {
      notify(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-medium tracking-tight">Coordinator management</h1>
        <p className={`text-xs mt-1 ${theme.textMuted}`}>Promote registered accounts to coordinators and assign section-level scoring scopes</p>
      </div>

      <Card theme={theme} className="p-5">
        <form onSubmit={handleAssign} className="space-y-4 text-xs">
          <div className="grid sm:grid-cols-12 gap-3 items-end">
            <div className="sm:col-span-6">
              <label className={`block font-medium mb-1.5 ${theme.textSecondary}`}>Registered email to promote</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="student@srmist.edu.in"
                className={`w-full h-9 px-3 border ${theme.border} ${theme.surface} ${theme.radius}`}
              />
            </div>
            <label className="sm:col-span-3 flex items-center gap-2 h-9 cursor-pointer">
              <input type="checkbox" checked={canScore} onChange={(e) => setCanScore(e.target.checked)} />
              <span>Can score & verify</span>
            </label>
            <div className="sm:col-span-3">
              <button
                type="submit"
                disabled={saving}
                className={`w-full h-9 px-3 font-medium ${theme.radius} ${theme.btnPrimary} inline-flex items-center justify-center gap-1.5`}
              >
                <Plus className="w-4 h-4" strokeWidth={1.5} /> {saving ? 'Assigning...' : 'Assign coordinator'}
              </button>
            </div>
          </div>
          <div>
            <div className={`font-medium mb-2 ${theme.textMuted}`}>Section scopes (leave empty for all sections)</div>
            <div className="flex flex-wrap gap-2">
              {SCORE_SCOPE_OPTIONS.map((sc) => {
                const active = selectedScopes.includes(sc.key);
                return (
                  <button
                    key={sc.key}
                    type="button"
                    onClick={() => toggleNewScope(sc.key)}
                    className={`px-2.5 py-1 border rounded-md ui-transition ${
                      active ? `${theme.activeNav} font-medium` : `${theme.border} ${theme.surface} ${theme.textSecondary}`
                    }`}
                  >
                    {sc.label}
                  </button>
                );
              })}
            </div>
          </div>
        </form>
      </Card>

      <Card theme={theme} className="divide-y divide-inherit">
        {loading ? (
          <div className={`p-6 text-xs ${theme.textMuted}`}>Loading coordinators...</div>
        ) : coordinators.length === 0 ? (
          <div className={`p-6 text-xs ${theme.textMuted}`}>No coordinators assigned yet.</div>
        ) : (
          coordinators.map((c) => (
            <div key={c.id} className="p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4 text-xs">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Shield className={`w-4 h-4 ${theme.textMuted}`} strokeWidth={1.5} />
                  <span className="font-medium text-sm">{c.fullName}</span>
                  <span className={`font-mono ${theme.textMuted}`}>{c.registerNumber}</span>
                  {c.isSuperAdmin && (
                    <span className={`px-2 py-0.5 border ${theme.border} ${theme.subtle} rounded-md`}>Super Admin</span>
                  )}
                </div>
                <div className={theme.textMuted}>
                  {c.email} · Scopes: {c.permissionScopes?.length ? c.permissionScopes.join(', ') : 'All sections'}
                </div>
              </div>
              {!c.isSuperAdmin && (
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleTogglePerm(c, 'canViewSubmissions')}
                    className={`h-8 px-3 border ${theme.border} ${c.canViewSubmissions ? theme.activeNav : theme.surface} ${theme.radius}`}
                  >
                    View roster: {c.canViewSubmissions ? 'On' : 'Off'}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleTogglePerm(c, 'canScore')}
                    className={`h-8 px-3 border ${theme.border} ${c.canScore ? theme.activeNav : theme.surface} ${theme.radius}`}
                  >
                    Score: {c.canScore ? 'On' : 'Off'}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRevoke(c.id)}
                    className={`h-8 px-3 border ${theme.border} ${theme.subtle} ${theme.radius} inline-flex items-center gap-1`}
                  >
                    <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} /> Revoke
                  </button>
                </div>
              )}
            </div>
          ))
        )}
      </Card>
    </div>
  );
}

export function AdminForgotRequestsView({
  theme,
  Card,
  notify
}: {
  theme: ThemeConfig;
  Card: CardComponent;
  notify: (msg: string) => void;
}) {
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
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-medium tracking-tight">Password reset requests</h1>
        <p className={`text-xs mt-1 ${theme.textMuted}`}>Approve requests to let users claim a new password on their next sign-in</p>
      </div>
      <Card theme={theme} className="divide-y divide-inherit">
        {loading ? (
          <div className={`p-6 text-xs ${theme.textMuted}`}>Loading requests...</div>
        ) : requests.length === 0 ? (
          <div className={`p-6 text-xs ${theme.textMuted}`}>No password reset requests.</div>
        ) : (
          requests.map((r) => (
            <div key={r.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <KeyRound className={`w-4 h-4 ${theme.textMuted}`} strokeWidth={1.5} />
                  <span className="font-medium text-sm">{r.student?.fullName || r.email}</span>
                  <span className={`font-mono ${theme.textMuted}`}>{r.student?.registerNumber}</span>
                </div>
                <div className={theme.textMuted}>
                  {r.email} · Status: {r.status} · {new Date(r.createdAt).toLocaleString()}
                </div>
              </div>
              {r.status === 'PENDING' && (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleAction(r.id, 'APPROVE')}
                    className={`h-8 px-3 font-medium ${theme.radius} ${theme.btnPrimary} inline-flex items-center gap-1`}
                  >
                    <Check className="w-3.5 h-3.5" strokeWidth={1.5} /> Approve
                  </button>
                  <button
                    type="button"
                    onClick={() => handleAction(r.id, 'REJECT')}
                    className={`h-8 px-3 border ${theme.border} ${theme.subtle} ${theme.radius} inline-flex items-center gap-1`}
                  >
                    <X className="w-3.5 h-3.5" strokeWidth={1.5} /> Reject
                  </button>
                </div>
              )}
            </div>
          ))
        )}
      </Card>
    </div>
  );
}

export function AdminSettingsArchivesView({
  theme,
  Card,
  notify
}: {
  theme: ThemeConfig;
  Card: CardComponent;
  notify: (msg: string) => void;
}) {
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
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-medium tracking-tight">Governance & backups</h1>
        <p className={`text-xs mt-1 ${theme.textMuted}`}>Portal submission locks, database snapshots, and JSON exports</p>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <Card theme={theme} className="p-5 flex items-center justify-between gap-4 text-xs">
          <div>
            <div className="text-sm font-medium">Portal submissions</div>
            <div className={theme.textMuted}>
              {settings?.submissionsLocked ? 'Currently locked for students' : 'Currently open for student edits'}
            </div>
          </div>
          <button
            type="button"
            disabled={busy || !settings}
            onClick={toggleLock}
            className={`h-9 px-4 font-medium ${theme.radius} ${theme.btnPrimary}`}
          >
            {settings?.submissionsLocked ? 'Unlock portal' : 'Lock portal'}
          </button>
        </Card>

        <Card theme={theme} className="p-5 flex items-center justify-between gap-4 text-xs">
          <div>
            <div className="text-sm font-medium">Database backup</div>
            <div className={theme.textMuted}>Download full JSON backup or create a server snapshot</div>
          </div>
          <div className="flex items-center gap-2">
            <a
              href="/api/admin/backup"
              className={`h-9 px-3 font-medium border ${theme.border} ${theme.surface} ${theme.radius} inline-flex items-center gap-1.5`}
            >
              <Download className="w-3.5 h-3.5" strokeWidth={1.5} /> JSON
            </a>
            <button
              type="button"
              disabled={busy}
              onClick={handleCreateArchive}
              className={`h-9 px-3 font-medium ${theme.radius} ${theme.btnPrimary} inline-flex items-center gap-1.5`}
            >
              <Database className="w-3.5 h-3.5" strokeWidth={1.5} /> Snapshot
            </button>
          </div>
        </Card>
      </div>

      <Card theme={theme} className="divide-y divide-inherit">
        <div className="p-4 text-sm font-medium">Server snapshot archives ({archives.length})</div>
        {archives.length === 0 ? (
          <div className={`p-6 text-xs ${theme.textMuted}`}>No snapshot archives found.</div>
        ) : (
          archives.map((a) => (
            <div key={a.filename} className="p-4 flex items-center justify-between gap-4 text-xs">
              <div>
                <div className="font-mono font-medium">{a.filename}</div>
                <div className={theme.textMuted}>
                  {(a.sizeBytes / 1024).toFixed(1)} KB · {new Date(a.createdAt).toLocaleString()}
                </div>
              </div>
              <button
                type="button"
                disabled={busy}
                onClick={() => handleRestore(a.filename)}
                className={`h-8 px-3 border ${theme.border} ${theme.subtle} ${theme.radius} inline-flex items-center gap-1.5`}
              >
                <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.5} /> Restore
              </button>
            </div>
          ))
        )}
      </Card>
    </div>
  );
}
