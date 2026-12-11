"use client";

import React, { useState } from 'react';
import {
  ArrowUpRight, AlertCircle, Upload, Plus, Trash2,
  ExternalLink, FileText, Lock, KeyRound
} from 'lucide-react';
import {
  api, SCORE_RUBRIC, DOC_CATEGORIES, LINK_CATEGORIES,
  docCategoryLabel, linkCategoryLabel
} from '@/lib/api-client';
import {
  SurfaceCard, StatusPill, StatTile, ScoreProgressRing, SectionTitle
} from './ui/Primitives';

export function StudentDashboardView({
  student,
  totalStudents,
  notifications,
  setActiveTab
}: {
  student: any;
  totalStudents: number;
  notifications: any[];
  setActiveTab: (tab: string) => void;
}) {
  const docs = student.documents || [];
  const links = student.projectLinks || [];
  const verifiedDocs = docs.filter((d: any) => d.status === 'VERIFIED').length;
  const requiredKeys = DOC_CATEGORIES.filter((c) => c.required).map((c) => c.key);
  const uploadedKeys = new Set(docs.map((d: any) => d.category));
  const missingRequired = DOC_CATEGORIES.filter((c) => c.required && !uploadedKeys.has(c.key));

  const ghScrape = (student.scrapes || []).find((s: any) => s.platform === 'GITHUB')?.data;
  const lcScrape = (student.scrapes || []).find((s: any) => s.platform === 'LEETCODE')?.data;

  return (
    <div className="space-y-6">
      <div className="pm-card p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
        <div className="flex items-center gap-5">
          <ScoreProgressRing score={Number(student.totalScore || 0)} size={80} />
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <h1 className="text-2xl font-medium tracking-tight">{student.fullName}</h1>
              <StatusPill status={student.status} />
            </div>
            <div className="flex items-center gap-2.5 flex-wrap mt-1.5 text-xs text-[var(--text-muted)]">
              <span className="font-mono tabular-nums px-2 py-0.5 rounded bg-[var(--bg-subtle)] text-[var(--text-primary)]">
                {student.registerNumber}
              </span>
              <span>Section {student.section || 'AD2'}</span>
              <span>·</span>
              <span>{student.department || 'School of Computing'}</span>
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setActiveTab('documents')}
          className="pm-btn-primary h-10 px-4 text-xs inline-flex items-center gap-2 self-start sm:self-center shrink-0"
        >
          Manage documents <ArrowUpRight className="w-4 h-4" strokeWidth={1.5} />
        </button>
      </div>

      {missingRequired.length > 0 && (
        <div className="px-4 py-3.5 border border-amber-500/35 bg-amber-500/10 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2.5">
            <AlertCircle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" strokeWidth={1.5} />
            <span>
              <strong className="font-medium">Mandatory documents missing:</strong>{' '}
              {missingRequired.map((c) => c.label).join(', ')}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setActiveTab('documents')}
            className="pm-btn-secondary h-8 px-3 text-xs shrink-0"
          >
            Upload now
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatTile
          label="Placement score"
          value={Number(student.totalScore || 0).toFixed(1)}
          meta="Out of 100 marks"
          accent
        />
        <StatTile
          label="Batch rank"
          value={student.rank ? `#${student.rank}` : '—'}
          meta={totalStudents ? `of ${totalStudents} candidates` : 'AD2 placement ranking'}
        />
        <StatTile
          label="Coding solved"
          value={lcScrape?.solvedTotal ?? '—'}
          meta={lcScrape ? `E:${lcScrape.solvedEasy} · M:${lcScrape.solvedMedium} · H:${lcScrape.solvedHard}` : 'LeetCode not scraped yet'}
        />
        <StatTile
          label="Documents verified"
          value={`${verifiedDocs}/${docs.length}`}
          meta={`${requiredKeys.filter((k) => uploadedKeys.has(k as any)).length}/${requiredKeys.length} mandatory uploaded`}
        />
      </div>

      <div className="grid lg:grid-cols-12 gap-4">
        <SurfaceCard className="lg:col-span-8 p-6">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-sm font-medium">Official AD2 rubric breakdown</h2>
              <p className="text-xs text-[var(--text-muted)] mt-0.5">11 weighted components totaling 100 marks</p>
            </div>
            <span className="text-xs font-mono tabular-nums font-medium px-2.5 py-1 rounded-md bg-[var(--bg-subtle)]">
              {Number(student.totalScore || 0).toFixed(1)} / 100
            </span>
          </div>
          <div className="grid sm:grid-cols-2 gap-x-6 gap-y-4">
            {SCORE_RUBRIC.map((item) => {
              const val = Number(student.scores?.[item.key] ?? 0);
              const pct = Math.min(100, Math.round((val / item.max) * 100));
              return (
                <div key={item.key}>
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="font-medium text-[var(--text-primary)]">{item.label}</span>
                    <span className="font-mono tabular-nums">
                      {val} <span className="text-[var(--text-muted)]">/ {item.max}</span>
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full overflow-hidden bg-[var(--bg-subtle)]">
                    <div
                      className="h-full rounded-full ui-transition"
                      style={{ width: `${pct}%`, backgroundColor: 'var(--accent)' }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </SurfaceCard>

        <SurfaceCard className="lg:col-span-4 p-6 space-y-4">
          <div>
            <h2 className="text-sm font-medium">Live coding signals</h2>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">Synced from GitHub and LeetCode</p>
          </div>
          <div className="p-3.5 border border-[var(--border-subtle)] bg-[var(--bg-subtle)] rounded-lg space-y-1 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-medium">GitHub</span>
              <span className="font-mono tabular-nums">{ghScrape ? `@${ghScrape.login}` : 'Not linked'}</span>
            </div>
            {ghScrape && (
              <div className="font-mono tabular-nums text-[var(--text-muted)]">
                {ghScrape.publicRepos} repos · {ghScrape.contributionsLastYear} contribs/yr · {ghScrape.totalStars}★
              </div>
            )}
          </div>
          <div className="p-3.5 border border-[var(--border-subtle)] bg-[var(--bg-subtle)] rounded-lg space-y-1 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-medium">LeetCode</span>
              <span className="font-mono tabular-nums">{lcScrape ? `@${lcScrape.username}` : 'Not linked'}</span>
            </div>
            {lcScrape && (
              <div className="font-mono tabular-nums text-[var(--text-muted)]">
                {lcScrape.solvedTotal} solved · Rank {lcScrape.ranking ? `#${lcScrape.ranking.toLocaleString()}` : '—'}
              </div>
            )}
          </div>
          <div className="pt-3 border-t border-[var(--border-subtle)] flex items-center justify-between text-xs">
            <span className="text-[var(--text-muted)]">{links.length} project links submitted</span>
            <button type="button" onClick={() => setActiveTab('coding')} className="font-medium text-[var(--accent-text)] hover:underline">
              Inspect profiles
            </button>
          </div>
        </SurfaceCard>
      </div>

      {notifications.length > 0 && (
        <SurfaceCard className="p-6">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-medium">Recent notifications</h2>
            <button type="button" onClick={() => setActiveTab('notifications')} className="text-xs font-medium text-[var(--accent-text)] hover:underline">
              View all
            </button>
          </div>
          <div className="divide-y divide-[var(--border-subtle)]">
            {notifications.slice(0, 3).map((n: any) => (
              <div key={n.id} className="py-3 flex items-start justify-between gap-4 text-xs">
                <div>
                  <div className="font-medium">{n.title}</div>
                  <div className="text-[var(--text-muted)] mt-0.5">{n.message}</div>
                </div>
                <span className="font-mono tabular-nums shrink-0 text-[var(--text-muted)]">
                  {new Date(n.createdAt).toLocaleDateString()}
                </span>
              </div>
            ))}
          </div>
        </SurfaceCard>
      )}
    </div>
  );
}

export function StudentProfileView({
  student,
  onUpdated,
  notify
}: {
  student: any;
  onUpdated: () => Promise<void>;
  notify: (msg: string) => void;
}) {
  const [form, setForm] = useState<Record<string, any>>({
    fullName: student.fullName || '',
    dob: student.dob || '',
    personalEmail: student.personalEmail || '',
    mobileNumber: student.mobileNumber || '',
    alternateMobileNumber: student.alternateMobileNumber || '',
    department: student.department || '',
    specialization: student.specialization || '',
    section: student.section || 'AD2',
    facultyAdvisor: student.facultyAdvisor || '',
    facultyAdvisorEmail: student.facultyAdvisorEmail || '',
    facultyAdvisorMobile: student.facultyAdvisorMobile || '',
    tenthPercent: student.tenthPercent ?? 0,
    twelfthPercent: student.twelfthPercent ?? 0,
    sgpaSem1: student.sgpaSem1 ?? 0,
    sgpaSem2: student.sgpaSem2 ?? 0,
    githubUrl: student.githubUrl || '',
    leetcodeUrl: student.leetcodeUrl || ''
  });
  const [saving, setSaving] = useState(false);
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '' });
  const [pwSaving, setPwSaving] = useState(false);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.saveBasicData({
        dob: form.dob,
        personalEmail: form.personalEmail,
        mobileNumber: form.mobileNumber,
        alternateMobileNumber: form.alternateMobileNumber,
        department: form.department,
        specialization: form.specialization,
        section: form.section,
        facultyAdvisor: form.facultyAdvisor,
        facultyAdvisorEmail: form.facultyAdvisorEmail,
        facultyAdvisorMobile: form.facultyAdvisorMobile,
        tenthPercent: Number(form.tenthPercent),
        twelfthPercent: Number(form.twelfthPercent),
        sgpaSem1: Number(form.sgpaSem1),
        sgpaSem2: Number(form.sgpaSem2),
        githubUrl: form.githubUrl,
        leetcodeUrl: form.leetcodeUrl
      });
      await onUpdated();
      notify('Profile and academic records saved.');
    } catch (err: any) {
      notify(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwSaving(true);
    try {
      await api.changePassword(pwForm.currentPassword, pwForm.newPassword);
      setPwForm({ currentPassword: '', newPassword: '' });
      notify('Password updated.');
    } catch (err: any) {
      notify(err.message);
    } finally {
      setPwSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <SectionTitle title="Profile & academic records" subtitle={`${student.registerNumber} · ${student.email}`} />

      <form onSubmit={handleSaveProfile} className="space-y-4">
        <SurfaceCard className="p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-medium">Personal & section details</h2>
            {student.status === 'VERIFIED' && (
              <span className="inline-flex items-center gap-1.5 text-xs text-[var(--text-muted)]">
                <Lock className="w-3.5 h-3.5" strokeWidth={1.5} /> Verified submission
              </span>
            )}
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
            {[
              { key: 'fullName', label: 'Full name', readOnly: true },
              { key: 'dob', label: 'Date of birth (YYYY-MM-DD)' },
              { key: 'personalEmail', label: 'Personal email', type: 'email' },
              { key: 'mobileNumber', label: 'Mobile number' },
              { key: 'alternateMobileNumber', label: 'Alternate mobile' },
              { key: 'department', label: 'Department' },
              { key: 'specialization', label: 'Specialization' },
              { key: 'section', label: 'Section' },
              { key: 'facultyAdvisor', label: 'Faculty advisor' },
              { key: 'facultyAdvisorEmail', label: 'Advisor email', type: 'email' },
              { key: 'facultyAdvisorMobile', label: 'Advisor mobile' }
            ].map((f) => (
              <div key={f.key}>
                <label className="block font-medium mb-1.5 text-[var(--text-secondary)]">{f.label}</label>
                <input
                  type={f.type || 'text'}
                  readOnly={f.readOnly}
                  value={form[f.key]}
                  onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}
                  className={`pm-input w-full h-9 px-3 ${f.readOnly ? 'opacity-70 bg-[var(--bg-subtle)]' : ''}`}
                />
              </div>
            ))}
          </div>
        </SurfaceCard>

        <SurfaceCard className="p-6 space-y-4">
          <h2 className="text-sm font-medium">Academic marks & coding profiles</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
            {[
              { key: 'tenthPercent', label: '10th %' },
              { key: 'twelfthPercent', label: '12th %' },
              { key: 'sgpaSem1', label: 'Sem 1 SGPA' },
              { key: 'sgpaSem2', label: 'Sem 2 SGPA' }
            ].map((f) => (
              <div key={f.key}>
                <label className="block font-medium mb-1.5 text-[var(--text-secondary)]">{f.label}</label>
                <input
                  type="number"
                  step="0.01"
                  value={form[f.key]}
                  onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}
                  className="pm-input w-full h-9 px-3 font-mono tabular-nums"
                />
              </div>
            ))}
          </div>

          <div className="grid sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block font-medium mb-1.5 text-[var(--text-secondary)]">GitHub profile URL</label>
              <input
                type="url"
                value={form.githubUrl}
                onChange={(e) => setForm({ ...form, githubUrl: e.target.value })}
                placeholder="https://github.com/username"
                className="pm-input w-full h-9 px-3"
              />
            </div>
            <div>
              <label className="block font-medium mb-1.5 text-[var(--text-secondary)]">LeetCode profile URL</label>
              <input
                type="url"
                value={form.leetcodeUrl}
                onChange={(e) => setForm({ ...form, leetcodeUrl: e.target.value })}
                placeholder="https://leetcode.com/u/username"
                className="pm-input w-full h-9 px-3"
              />
            </div>
          </div>

          <div className="flex justify-end">
            <button type="submit" disabled={saving} className="pm-btn-primary h-9 px-4 text-xs disabled:opacity-50">
              {saving ? 'Saving...' : 'Save profile'}
            </button>
          </div>
        </SurfaceCard>
      </form>

      <SurfaceCard className="p-6">
        <form onSubmit={handleChangePassword} className="space-y-4">
          <div className="flex items-center gap-2">
            <KeyRound className="w-4 h-4 text-[var(--text-muted)]" strokeWidth={1.5} />
            <h2 className="text-sm font-medium">Change password</h2>
          </div>
          <div className="grid sm:grid-cols-3 gap-4 text-xs items-end">
            <div>
              <label className="block font-medium mb-1.5 text-[var(--text-secondary)]">Current password</label>
              <input
                type="password"
                required
                value={pwForm.currentPassword}
                onChange={(e) => setPwForm({ ...pwForm, currentPassword: e.target.value })}
                className="pm-input w-full h-9 px-3"
              />
            </div>
            <div>
              <label className="block font-medium mb-1.5 text-[var(--text-secondary)]">New password (min 8 chars)</label>
              <input
                type="password"
                required
                minLength={8}
                value={pwForm.newPassword}
                onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })}
                className="pm-input w-full h-9 px-3"
              />
            </div>
            <div>
              <button type="submit" disabled={pwSaving} className="pm-btn-secondary h-9 px-4 text-xs">
                {pwSaving ? 'Updating...' : 'Update password'}
              </button>
            </div>
          </div>
        </form>
      </SurfaceCard>
    </div>
  );
}

export function StudentCodingView({ student }: { student: any }) {
  const gh = (student.scrapes || []).find((s: any) => s.platform === 'GITHUB')?.data;
  const lc = (student.scrapes || []).find((s: any) => s.platform === 'LEETCODE')?.data;

  return (
    <div className="space-y-6">
      <SectionTitle title="Coding profiles" subtitle="Live-scraped metrics from GitHub and LeetCode" />

      <div className="grid lg:grid-cols-2 gap-4">
        <SurfaceCard className="p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-medium">GitHub</h2>
              <p className="text-xs font-mono text-[var(--text-muted)]">{gh ? `@${gh.login}` : student.githubUrl || 'Not linked'}</p>
            </div>
            <span className="text-sm font-mono tabular-nums font-medium px-2.5 py-1 rounded bg-[var(--bg-subtle)]">
              {student.scores?.github ?? 0} / 15
            </span>
          </div>
          {gh ? (
            <>
              <div className="grid grid-cols-3 gap-3 text-xs">
                <div className="p-3 bg-[var(--bg-subtle)] rounded-lg">
                  <div className="text-[var(--text-muted)]">Public repos</div>
                  <div className="text-lg font-mono tabular-nums font-medium mt-1">{gh.publicRepos}</div>
                </div>
                <div className="p-3 bg-[var(--bg-subtle)] rounded-lg">
                  <div className="text-[var(--text-muted)]">Contributions</div>
                  <div className="text-lg font-mono tabular-nums font-medium mt-1">{gh.contributionsLastYear}</div>
                </div>
                <div className="p-3 bg-[var(--bg-subtle)] rounded-lg">
                  <div className="text-[var(--text-muted)]">Total stars</div>
                  <div className="text-lg font-mono tabular-nums font-medium mt-1">{gh.totalStars}</div>
                </div>
              </div>
              {gh.topRepos?.length > 0 && (
                <div className="space-y-2">
                  <div className="text-xs font-medium text-[var(--text-muted)]">Top repositories</div>
                  <div className="divide-y divide-[var(--border-subtle)]">
                    {gh.topRepos.slice(0, 4).map((r: any) => (
                      <div key={r.name} className="py-2 flex items-center justify-between text-xs">
                        <a href={r.url} target="_blank" rel="noreferrer" className="font-medium text-[var(--accent-text)] hover:underline">
                          {r.name}
                        </a>
                        <span className="font-mono tabular-nums text-[var(--text-muted)]">
                          {r.language || 'Code'} · {r.stars}★
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          ) : (
            <p className="text-xs text-[var(--text-muted)]">No GitHub scrape data available yet.</p>
          )}
        </SurfaceCard>

        <SurfaceCard className="p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-medium">LeetCode</h2>
              <p className="text-xs font-mono text-[var(--text-muted)]">{lc ? `@${lc.username}` : student.leetcodeUrl || 'Not linked'}</p>
            </div>
            <span className="text-sm font-mono tabular-nums font-medium px-2.5 py-1 rounded bg-[var(--bg-subtle)]">
              {student.scores?.coding ?? 0} / 10
            </span>
          </div>
          {lc ? (
            <>
              <div className="grid grid-cols-4 gap-3 text-xs">
                <div className="p-3 bg-[var(--bg-subtle)] rounded-lg">
                  <div className="text-[var(--text-muted)]">Total</div>
                  <div className="text-lg font-mono tabular-nums font-medium mt-1">{lc.solvedTotal}</div>
                </div>
                <div className="p-3 bg-[var(--bg-subtle)] rounded-lg">
                  <div className="text-emerald-600 dark:text-emerald-400">Easy</div>
                  <div className="text-lg font-mono tabular-nums font-medium mt-1">{lc.solvedEasy}</div>
                </div>
                <div className="p-3 bg-[var(--bg-subtle)] rounded-lg">
                  <div className="text-amber-600 dark:text-amber-400">Medium</div>
                  <div className="text-lg font-mono tabular-nums font-medium mt-1">{lc.solvedMedium}</div>
                </div>
                <div className="p-3 bg-[var(--bg-subtle)] rounded-lg">
                  <div className="text-red-600 dark:text-red-400">Hard</div>
                  <div className="text-lg font-mono tabular-nums font-medium mt-1">{lc.solvedHard}</div>
                </div>
              </div>
              {lc.recentSubmissions?.length > 0 && (
                <div className="space-y-2">
                  <div className="text-xs font-medium text-[var(--text-muted)]">Recent accepted</div>
                  <div className="divide-y divide-[var(--border-subtle)]">
                    {lc.recentSubmissions.slice(0, 4).map((sub: any, i: number) => (
                      <div key={i} className="py-2 flex items-center justify-between text-xs">
                        <span className="font-medium truncate">{sub.title}</span>
                        <span className="font-mono tabular-nums shrink-0 text-[var(--text-muted)]">{sub.solvedAt || 'Accepted'}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          ) : (
            <p className="text-xs text-[var(--text-muted)]">No LeetCode scrape data available yet.</p>
          )}
        </SurfaceCard>
      </div>
    </div>
  );
}

export function StudentProjectsView({
  student,
  onUpdated,
  notify
}: {
  student: any;
  onUpdated: () => Promise<void>;
  notify: (msg: string) => void;
}) {
  const [category, setCategory] = useState('PROJECT');
  const [label, setLabel] = useState('');
  const [url, setUrl] = useState('');
  const [adding, setAdding] = useState(false);

  const links = student.projectLinks || [];

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    setAdding(true);
    try {
      await api.addProjectLink(category, label, url);
      setLabel('');
      setUrl('');
      await onUpdated();
      notify('Project link added.');
    } catch (err: any) {
      notify(err.message);
    } finally {
      setAdding(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await api.deleteProjectLink(id);
      await onUpdated();
      notify('Project link removed.');
    } catch (err: any) {
      notify(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <SectionTitle
        title="Projects & proof links"
        subtitle="Submit GitHub repositories, live full-stack demos, and in-house project links"
      />

      <SurfaceCard className="p-6">
        <form onSubmit={handleAdd} className="grid sm:grid-cols-12 gap-3 items-end text-xs">
          <div className="sm:col-span-3">
            <label className="block font-medium mb-1.5 text-[var(--text-secondary)]">Category</label>
            <select value={category} onChange={(e) => setCategory(e.target.value)} className="pm-input w-full h-9 px-3">
              {LINK_CATEGORIES.map((c) => (
                <option key={c.key} value={c.key}>{c.label}</option>
              ))}
            </select>
          </div>
          <div className="sm:col-span-4">
            <label className="block font-medium mb-1.5 text-[var(--text-secondary)]">Project title</label>
            <input
              required
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              placeholder="Placement Metrics Portal"
              className="pm-input w-full h-9 px-3"
            />
          </div>
          <div className="sm:col-span-3">
            <label className="block font-medium mb-1.5 text-[var(--text-secondary)]">URL</label>
            <input
              required
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://github.com/..."
              className="pm-input w-full h-9 px-3"
            />
          </div>
          <div className="sm:col-span-2">
            <button type="submit" disabled={adding} className="pm-btn-primary w-full h-9 px-3 inline-flex items-center justify-center gap-1.5">
              <Plus className="w-4 h-4" strokeWidth={1.5} /> {adding ? 'Adding...' : 'Add link'}
            </button>
          </div>
        </form>
      </SurfaceCard>

      <SurfaceCard className="divide-y divide-[var(--border-subtle)]">
        {links.length === 0 ? (
          <div className="p-8 text-center text-xs text-[var(--text-muted)]">No project links submitted yet.</div>
        ) : (
          links.map((l: any) => (
            <div key={l.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
              <div className="space-y-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-sm font-medium">{l.label}</span>
                  <span className="px-2 py-0.5 bg-[var(--bg-subtle)] rounded-md text-[var(--text-secondary)]">
                    {linkCategoryLabel(l.category)}
                  </span>
                  <StatusPill status={l.status} />
                </div>
                <a href={l.url} target="_blank" rel="noreferrer" className="text-[var(--accent-text)] hover:underline inline-flex items-center gap-1 truncate">
                  {l.url} <ExternalLink className="w-3.5 h-3.5" strokeWidth={1.5} />
                </a>
                {l.reviewNote && <div className="text-[var(--text-muted)]">Reviewer note: {l.reviewNote}</div>}
              </div>
              {l.status !== 'VERIFIED' && (
                <button
                  type="button"
                  onClick={() => handleDelete(l.id)}
                  className="pm-btn-secondary h-8 px-3 inline-flex items-center gap-1.5 self-start sm:self-center"
                >
                  <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} /> Remove
                </button>
              )}
            </div>
          ))
        )}
      </SurfaceCard>
    </div>
  );
}

export function StudentDocumentsView({
  student,
  onUpdated,
  notify
}: {
  student: any;
  onUpdated: () => Promise<void>;
  notify: (msg: string) => void;
}) {
  const [category, setCategory] = useState('TENTH_MARKSHEET');
  const [note, setNote] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);

  const docs = student.documents || [];

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) {
      notify('Choose a PDF, JPG, PNG, or WEBP file.');
      return;
    }
    setUploading(true);
    try {
      await api.uploadDocument(file, category, note);
      setFile(null);
      setNote('');
      await onUpdated();
      notify('Document uploaded.');
    } catch (err: any) {
      notify(err.message);
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await api.deleteDocument(id);
      await onUpdated();
      notify('Document deleted.');
    } catch (err: any) {
      notify(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <SectionTitle
        title="Document submission"
        subtitle="Upload marksheets, internship proof, certifications, and competition records (PDF, JPG, PNG, WEBP up to 10 MB)"
      />

      <SurfaceCard className="p-6">
        <form onSubmit={handleUpload} className="grid sm:grid-cols-12 gap-3 items-end text-xs">
          <div className="sm:col-span-4">
            <label className="block font-medium mb-1.5 text-[var(--text-secondary)]">Category</label>
            <select value={category} onChange={(e) => setCategory(e.target.value)} className="pm-input w-full h-9 px-3">
              {DOC_CATEGORIES.map((c) => (
                <option key={c.key} value={c.key}>
                  {c.label}{c.required ? ' (Required)' : ''}
                </option>
              ))}
            </select>
          </div>
          <div className="sm:col-span-3">
            <label className="block font-medium mb-1.5 text-[var(--text-secondary)]">File</label>
            <input
              type="file"
              accept=".pdf,.jpg,.jpeg,.png,.webp"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              className="w-full text-xs text-[var(--text-secondary)]"
            />
          </div>
          <div className="sm:col-span-3">
            <label className="block font-medium mb-1.5 text-[var(--text-secondary)]">Note (optional)</label>
            <input
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Issuer or semester"
              className="pm-input w-full h-9 px-3"
            />
          </div>
          <div className="sm:col-span-2">
            <button type="submit" disabled={uploading} className="pm-btn-primary w-full h-9 px-3 inline-flex items-center justify-center gap-1.5">
              <Upload className="w-4 h-4" strokeWidth={1.5} /> {uploading ? 'Uploading...' : 'Upload'}
            </button>
          </div>
        </form>
      </SurfaceCard>

      <SurfaceCard className="divide-y divide-[var(--border-subtle)]">
        {docs.length === 0 ? (
          <div className="p-8 text-center text-xs text-[var(--text-muted)]">No documents uploaded yet.</div>
        ) : (
          docs.map((d: any) => (
            <div key={d.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
              <div className="space-y-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <FileText className="w-4 h-4 text-[var(--text-muted)]" strokeWidth={1.5} />
                  <span className="font-medium">{docCategoryLabel(d.category)}</span>
                  <StatusPill status={d.status} />
                </div>
                <div className="font-mono text-[var(--text-muted)]">
                  {d.fileName} · {(d.sizeBytes / 1024).toFixed(0)} KB
                </div>
                {d.reviewNote && <div className="text-[var(--text-secondary)]">Review note: {d.reviewNote}</div>}
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {d.fileUrl && (
                  <a href={d.fileUrl} target="_blank" rel="noreferrer" className="pm-btn-secondary h-8 px-3 inline-flex items-center gap-1.5">
                    View <ExternalLink className="w-3.5 h-3.5" strokeWidth={1.5} />
                  </a>
                )}
                {d.status !== 'VERIFIED' && (
                  <button
                    type="button"
                    onClick={() => handleDelete(d.id)}
                    className="pm-btn-secondary h-8 px-3 inline-flex items-center gap-1.5"
                  >
                    <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} /> Delete
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </SurfaceCard>
    </div>
  );
}

export function NotificationsView({
  notifications,
  onUpdated,
  notify
}: {
  notifications: any[];
  onUpdated: () => Promise<void>;
  notify: (msg: string) => void;
}) {
  const handleMarkAllRead = async () => {
    const unreadIds = notifications.filter((n) => !n.readAt).map((n) => n.id);
    if (unreadIds.length === 0) return;
    try {
      await api.markNotificationsRead(unreadIds);
      await onUpdated();
      notify('All notifications marked as read.');
    } catch (err: any) {
      notify(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <SectionTitle
        title="Notifications"
        subtitle="Verification updates and coordinator announcements"
        right={
          <button type="button" onClick={handleMarkAllRead} className="pm-btn-secondary h-8 px-3 text-xs">
            Mark all read
          </button>
        }
      />
      <SurfaceCard className="divide-y divide-[var(--border-subtle)]">
        {notifications.length === 0 ? (
          <div className="p-8 text-center text-xs text-[var(--text-muted)]">No notifications.</div>
        ) : (
          notifications.map((n: any) => (
            <div key={n.id} className="p-4 flex items-start justify-between gap-4 text-xs">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  {!n.readAt && <span className="w-2 h-2 rounded-full bg-[var(--accent)]" />}
                  <span className="font-medium text-sm">{n.title}</span>
                </div>
                <div className="text-[var(--text-secondary)]">{n.message}</div>
              </div>
              <span className="font-mono tabular-nums shrink-0 text-[var(--text-muted)]">
                {new Date(n.createdAt).toLocaleString()}
              </span>
            </div>
          ))
        )}
      </SurfaceCard>
    </div>
  );
}

export function RubricRulesView() {
  return (
    <div className="space-y-6">
      <SectionTitle
        title="Official AD2 matrix rules"
        subtitle="SRM School of Computing 100-mark placement scoring rubric"
      />
      <SurfaceCard className="overflow-x-auto">
        <table className="w-full text-xs text-left">
          <thead className="border-b border-[var(--border-subtle)] text-[var(--text-muted)] bg-[var(--bg-subtle)]">
            <tr>
              <th className="p-3.5 font-medium">Component</th>
              <th className="p-3.5 font-medium">Max marks</th>
              <th className="p-3.5 font-medium">Mode</th>
              <th className="p-3.5 font-medium">Scoring split-up</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-subtle)]">
            {SCORE_RUBRIC.map((r) => (
              <tr key={r.key} className="hover:bg-[var(--bg-hover)] ui-transition">
                <td className="p-3.5 font-medium">{r.label}</td>
                <td className="p-3.5 font-mono tabular-nums">{r.max}</td>
                <td className="p-3.5">{r.auto ? 'Auto + Review' : 'Coordinator'}</td>
                <td className="p-3.5 text-[var(--text-secondary)]">{r.hint}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </SurfaceCard>
    </div>
  );
}
