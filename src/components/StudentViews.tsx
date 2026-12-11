"use client";

import React, { useState } from 'react';
import {
  AlertCircle, Upload, Plus, Trash2,
  ExternalLink, Lock, KeyRound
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
  const verifiedDocs = docs.filter((d: any) => d.status === 'VERIFIED').length;
  const pendingDocs = docs.filter((d: any) => d.status === 'PENDING').length;
  const requiredKeys = DOC_CATEGORIES.filter((c) => c.required).map((c) => c.key);
  const uploadedKeys = new Set(docs.map((d: any) => d.category));
  const missingRequired = DOC_CATEGORIES.filter((c) => c.required && !uploadedKeys.has(c.key));

  const ghScrape = (student.scrapes || []).find((s: any) => s.platform === 'GITHUB')?.data;
  const lcScrape = (student.scrapes || []).find((s: any) => s.platform === 'LEETCODE')?.data;

  return (
    <div className="space-y-4">
      {missingRequired.length > 0 && (
        <div className="px-4 py-2.5 border border-amber-500/35 bg-amber-500/10 rounded-lg flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 text-amber-200">
            <AlertCircle className="w-4 h-4 text-amber-400 shrink-0" strokeWidth={1.5} />
            <span>
              Missing mandatory marksheet: <strong className="font-semibold">{missingRequired.map((c) => c.label).join(', ')}</strong>. Upload it to keep your score moving.
            </span>
          </div>
          <button
            type="button"
            onClick={() => setActiveTab('documents')}
            className="h-7 px-3 rounded bg-amber-500 text-[#090c10] font-semibold text-xs shrink-0 hover:bg-amber-400 ui-transition"
          >
            Upload now
          </button>
        </div>
      )}

      <SurfaceCard className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <ScoreProgressRing score={Number(student.totalScore || 0)} size={78} />
          <div>
            <h2 className="text-lg font-semibold text-[var(--text-primary)]">{student.fullName}</h2>
            <div className="text-xs font-mono text-[var(--text-muted)] mt-0.5">
              {student.registerNumber} · Section {student.section || 'AD2'}
              {student.facultyAdvisor ? ` · Advisor ${student.facultyAdvisor}` : ''}
            </div>
            <div className="flex items-center gap-2 mt-2">
              <StatusPill status={student.status} />
              <span className="px-2 py-0.5 text-[11px] rounded border border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-secondary)]">
                Section {student.section || 'AD2'}
              </span>
            </div>
          </div>
        </div>
        <div className="text-xs font-mono text-[var(--text-muted)] self-start sm:self-start">
          Updated {student.updatedAt ? new Date(student.updatedAt).toLocaleDateString() : 'Today'}
        </div>
      </SurfaceCard>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5">
        <StatTile
          label="Placement score"
          value={`${Number(student.totalScore || 0).toFixed(0)} / 100`}
          meta="Official AD2 100-mark rubric"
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
          meta={lcScrape ? `E ${lcScrape.solvedEasy} · M ${lcScrape.solvedMedium} · H ${lcScrape.solvedHard}` : 'LeetCode not scraped yet'}
        />
        <StatTile
          label="Documents verified"
          value={`${verifiedDocs} / ${docs.length}`}
          meta={`${pendingDocs} waiting for review · ${requiredKeys.filter((k) => uploadedKeys.has(k as any)).length}/${requiredKeys.length} mandatory`}
        />
      </div>

      <div className="grid lg:grid-cols-12 gap-4">
        <SurfaceCard className="lg:col-span-7 p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold">Rubric breakdown</h2>
            <span className="text-xs font-mono text-[var(--text-muted)]">
              {Number(student.totalScore || 0).toFixed(1)} of 100 marks earned
            </span>
          </div>
          <div className="space-y-2.5">
            {SCORE_RUBRIC.map((item) => {
              const val = Number(student.scores?.[item.key] ?? 0);
              const pct = Math.min(100, Math.round((val / item.max) * 100));
              return (
                <div key={item.key} className="grid grid-cols-12 items-center gap-3 text-xs">
                  <span className="col-span-4 text-[var(--text-secondary)] truncate">{item.label}</span>
                  <div className="col-span-6 h-1.5 rounded-full overflow-hidden bg-[var(--bg-subtle)]">
                    <div
                      className="h-full rounded-full ui-transition"
                      style={{ width: `${pct}%`, backgroundColor: 'var(--accent)' }}
                    />
                  </div>
                  <span className="col-span-2 text-right font-mono tabular-nums text-[var(--text-primary)]">
                    {val}/{item.max}
                  </span>
                </div>
              );
            })}
          </div>
        </SurfaceCard>

        <div className="lg:col-span-5 space-y-4">
          <SurfaceCard className="p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold">Live GitHub & LeetCode</h2>
              <button type="button" onClick={() => setActiveTab('coding')} className="text-xs text-[var(--accent-text)] hover:underline">
                Details
              </button>
            </div>
            <div className="p-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-xs space-y-1">
              <div className="flex items-center justify-between">
                <span className="font-medium">GitHub</span>
                <span className="font-mono font-semibold text-[var(--accent-text)]">{student.scores?.github ?? 0} / 15</span>
              </div>
              <div className="font-mono text-[var(--text-muted)]">
                {ghScrape ? `${ghScrape.publicRepos} repos · ${ghScrape.contributionsLastYear} contributions · ${ghScrape.totalStars} stars` : 'Not scraped yet'}
              </div>
            </div>
            <div className="p-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-xs space-y-1">
              <div className="flex items-center justify-between">
                <span className="font-medium">LeetCode</span>
                <span className="font-mono font-semibold text-[var(--accent-text)]">{student.scores?.coding ?? 0} / 10</span>
              </div>
              <div className="font-mono text-[var(--text-muted)]">
                {lcScrape ? `${lcScrape.solvedTotal} solved · ${lcScrape.solvedEasy} easy · ${lcScrape.solvedMedium} medium · ${lcScrape.solvedHard} hard` : 'Not scraped yet'}
              </div>
            </div>
          </SurfaceCard>

          <SurfaceCard className="p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold">Recent notifications</h2>
              <button type="button" onClick={() => setActiveTab('notifications')} className="text-xs text-[var(--accent-text)] hover:underline">
                All
              </button>
            </div>
            {notifications.length === 0 ? (
              <p className="text-xs text-[var(--text-muted)]">No notifications yet.</p>
            ) : (
              <div className="space-y-2">
                {notifications.slice(0, 3).map((n: any) => (
                  <div key={n.id} className="flex items-start gap-2.5 text-xs">
                    <span className={`w-1.5 h-1.5 rounded-full mt-1.5 shrink-0 ${!n.readAt ? 'bg-[var(--accent)]' : 'bg-[var(--text-muted)]'}`} />
                    <div className="min-w-0">
                      <div className="font-medium truncate">{n.title}</div>
                      <div className="text-[var(--text-muted)] truncate">{n.message}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </SurfaceCard>
        </div>
      </div>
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

  const unlockedSections: string[] = student.unlock?.sections || [];
  const isLocked = student.status === 'VERIFIED' && unlockedSections.length === 0;

  return (
    <div className="space-y-5">
      <SectionTitle title="My Profile" subtitle="Keep your details current. The form locks once verified." />

      <div className="grid lg:grid-cols-12 gap-4 items-start">
        <SurfaceCard className="lg:col-span-8 p-5">
          <h2 className="text-sm font-semibold mb-4">Personal & academic details</h2>
          <form onSubmit={handleSaveProfile} className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-3.5 text-xs">
              {[
                { key: 'dob', label: 'Date of birth', placeholder: 'YYYY-MM-DD' },
                { key: 'department', label: 'Department' },
                { key: 'personalEmail', label: 'Personal email', type: 'email' },
                { key: 'mobileNumber', label: 'Mobile' },
                { key: 'alternateMobileNumber', label: 'Alternate mobile' },
                { key: 'specialization', label: 'Specialization' },
                { key: 'facultyAdvisor', label: 'Faculty advisor' },
                { key: 'facultyAdvisorEmail', label: 'Advisor email', type: 'email' },
                { key: 'tenthPercent', label: '10th %', type: 'number', step: '0.01' },
                { key: 'twelfthPercent', label: '12th %', type: 'number', step: '0.01' },
                { key: 'sgpaSem1', label: 'Sem 1 SGPA', type: 'number', step: '0.01' },
                { key: 'sgpaSem2', label: 'Sem 2 SGPA', type: 'number', step: '0.01' },
                { key: 'githubUrl', label: 'GitHub URL', type: 'url' },
                { key: 'leetcodeUrl', label: 'LeetCode URL', type: 'url' }
              ].map((f) => (
                <div key={f.key}>
                  <label className="block text-[11px] font-medium mb-1 text-[var(--text-muted)]">{f.label}</label>
                  <input
                    type={f.type || 'text'}
                    step={f.step}
                    placeholder={f.placeholder}
                    value={form[f.key]}
                    onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}
                    className={`pm-input w-full h-9 px-3 ${f.type === 'number' ? 'font-mono tabular-nums' : ''}`}
                  />
                </div>
              ))}
            </div>
            <div className="pt-2">
              <button type="submit" disabled={saving} className="pm-btn-primary h-9 px-4 text-xs disabled:opacity-50">
                {saving ? 'Saving...' : 'Save changes'}
              </button>
            </div>
          </form>
        </SurfaceCard>

        <div className="lg:col-span-4 space-y-4">
          <SurfaceCard className="p-5">
            <form onSubmit={handleChangePassword} className="space-y-3 text-xs">
              <div className="flex items-center gap-2">
                <KeyRound className="w-4 h-4 text-[var(--text-muted)]" strokeWidth={1.5} />
                <h2 className="text-sm font-semibold">Change password</h2>
              </div>
              <div>
                <label className="block text-[11px] font-medium mb-1 text-[var(--text-muted)]">Current password</label>
                <input
                  type="password"
                  required
                  value={pwForm.currentPassword}
                  onChange={(e) => setPwForm({ ...pwForm, currentPassword: e.target.value })}
                  className="pm-input w-full h-9 px-3"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium mb-1 text-[var(--text-muted)]">New password (min 8 chars)</label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={pwForm.newPassword}
                  onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })}
                  className="pm-input w-full h-9 px-3"
                />
              </div>
              <button type="submit" disabled={pwSaving} className="pm-btn-secondary w-full h-9 text-xs">
                {pwSaving ? 'Updating...' : 'Update password'}
              </button>
            </form>
          </SurfaceCard>

          <SurfaceCard className="p-5 space-y-3 text-xs">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold">Lock status</h2>
              <span className={`px-2 py-0.5 rounded text-[11px] font-medium ${isLocked ? 'bg-amber-500/15 text-amber-400' : 'bg-emerald-500/15 text-emerald-400'}`}>
                {isLocked ? 'Verified & Locked' : 'Editable'}
              </span>
            </div>
            <p className="text-[var(--text-muted)] leading-relaxed">
              Your form locks once a coordinator verifies your marksheets. Ask them to unlock a field if something needs changing.
            </p>
            <div className="space-y-2 pt-1 border-t border-[var(--border-subtle)]">
              {[
                { label: 'Personal details', open: !isLocked || unlockedSections.includes('BASIC_DATA') },
                { label: 'Academic marks', open: !isLocked || unlockedSections.includes('BASIC_DATA') },
                { label: 'Coding links', open: !isLocked || unlockedSections.includes('LINKS') }
              ].map((row) => (
                <div key={row.label} className="flex items-center justify-between">
                  <span className="text-[var(--text-secondary)]">{row.label}</span>
                  <span className={`font-mono text-[11px] inline-flex items-center gap-1 ${row.open ? 'text-[var(--accent-text)]' : 'text-[var(--text-muted)]'}`}>
                    {!row.open && <Lock className="w-3 h-3" strokeWidth={1.5} />}
                    {row.open ? 'Open' : 'Locked'}
                  </span>
                </div>
              ))}
            </div>
          </SurfaceCard>
        </div>
      </div>
    </div>
  );
}

export function StudentCodingView({ student }: { student: any }) {
  const gh = (student.scrapes || []).find((s: any) => s.platform === 'GITHUB')?.data;
  const lc = (student.scrapes || []).find((s: any) => s.platform === 'LEETCODE')?.data;

  return (
    <div className="space-y-5">
      <SectionTitle title="Coding Profiles" subtitle="Live stats refresh from GitHub and LeetCode." />

      <div className="grid lg:grid-cols-2 gap-4">
        <SurfaceCard className="p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-[var(--bg-subtle)] border border-[var(--border-subtle)] flex items-center justify-center font-mono text-xs font-semibold">
                GH
              </div>
              <div>
                <h2 className="text-sm font-semibold">GitHub</h2>
                <p className="text-xs font-mono text-[var(--text-muted)]">{gh ? `@${gh.login}` : student.githubUrl || 'Not linked'}</p>
              </div>
            </div>
            <div className="text-right">
              <div className="text-sm font-mono tabular-nums font-semibold text-[var(--accent-text)]">
                {student.scores?.github ?? 0} / 15
              </div>
              <div className="text-[11px] text-[var(--text-muted)]">GitHub score</div>
            </div>
          </div>
          {gh ? (
            <>
              <div className="grid grid-cols-3 gap-2.5 text-xs">
                <div className="p-3 bg-[var(--bg-subtle)] rounded-lg">
                  <div className="text-lg font-mono tabular-nums font-semibold">{gh.publicRepos}</div>
                  <div className="text-[11px] text-[var(--text-muted)]">public repos</div>
                </div>
                <div className="p-3 bg-[var(--bg-subtle)] rounded-lg">
                  <div className="text-lg font-mono tabular-nums font-semibold">{gh.contributionsLastYear}</div>
                  <div className="text-[11px] text-[var(--text-muted)]">contributions/yr</div>
                </div>
                <div className="p-3 bg-[var(--bg-subtle)] rounded-lg">
                  <div className="text-lg font-mono tabular-nums font-semibold">{gh.totalStars}</div>
                  <div className="text-[11px] text-[var(--text-muted)]">total stars</div>
                </div>
              </div>
              {gh.topRepos?.length > 0 && (
                <div className="space-y-1.5">
                  <div className="text-[11px] font-medium text-[var(--text-muted)]">Top repositories</div>
                  <div className="divide-y divide-[var(--border-subtle)]">
                    {gh.topRepos.slice(0, 4).map((r: any) => (
                      <div key={r.name} className="py-2 flex items-center justify-between text-xs">
                        <a href={r.url} target="_blank" rel="noreferrer" className="font-mono text-[var(--accent-text)] hover:underline">
                          {r.name}
                        </a>
                        <span className="font-mono tabular-nums text-[var(--text-muted)]">★ {r.stars}</span>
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

        <SurfaceCard className="p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-[var(--bg-subtle)] border border-[var(--border-subtle)] flex items-center justify-center font-mono text-xs font-semibold">
                LC
              </div>
              <div>
                <h2 className="text-sm font-semibold">LeetCode</h2>
                <p className="text-xs font-mono text-[var(--text-muted)]">{lc ? `@${lc.username}` : student.leetcodeUrl || 'Not linked'}</p>
              </div>
            </div>
            <div className="text-right">
              <div className="text-sm font-mono tabular-nums font-semibold text-[var(--accent-text)]">
                {student.scores?.coding ?? 0} / 10
              </div>
              <div className="text-[11px] text-[var(--text-muted)]">LeetCode score</div>
            </div>
          </div>
          {lc ? (
            <>
              <div className="grid grid-cols-4 gap-2.5 text-xs">
                <div className="p-3 bg-[var(--bg-subtle)] rounded-lg">
                  <div className="text-lg font-mono tabular-nums font-semibold">{lc.solvedTotal}</div>
                  <div className="text-[11px] text-[var(--text-muted)]">Total</div>
                </div>
                <div className="p-3 bg-[var(--bg-subtle)] rounded-lg">
                  <div className="text-lg font-mono tabular-nums font-semibold text-emerald-400">{lc.solvedEasy}</div>
                  <div className="text-[11px] text-[var(--text-muted)]">Easy</div>
                </div>
                <div className="p-3 bg-[var(--bg-subtle)] rounded-lg">
                  <div className="text-lg font-mono tabular-nums font-semibold text-amber-400">{lc.solvedMedium}</div>
                  <div className="text-[11px] text-[var(--text-muted)]">Medium</div>
                </div>
                <div className="p-3 bg-[var(--bg-subtle)] rounded-lg">
                  <div className="text-lg font-mono tabular-nums font-semibold text-red-400">{lc.solvedHard}</div>
                  <div className="text-[11px] text-[var(--text-muted)]">Hard</div>
                </div>
              </div>
              {lc.recentSubmissions?.length > 0 && (
                <div className="space-y-1.5">
                  <div className="text-[11px] font-medium text-[var(--text-muted)]">Recent accepted submissions</div>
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
    <div className="space-y-5">
      <SectionTitle
        title="Projects & Links"
        subtitle="Verified links count toward the Projects and Full-stack marks."
      />

      <SurfaceCard className="p-5">
        <form onSubmit={handleAdd} className="grid sm:grid-cols-12 gap-3 items-end text-xs">
          <div className="sm:col-span-3">
            <label className="block text-[11px] font-medium mb-1 text-[var(--text-muted)]">Category</label>
            <select value={category} onChange={(e) => setCategory(e.target.value)} className="pm-input w-full h-9 px-3">
              {LINK_CATEGORIES.map((c) => (
                <option key={c.key} value={c.key}>{c.label}</option>
              ))}
            </select>
          </div>
          <div className="sm:col-span-4">
            <label className="block text-[11px] font-medium mb-1 text-[var(--text-muted)]">Title</label>
            <input
              required
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              placeholder="Smart attendance system"
              className="pm-input w-full h-9 px-3"
            />
          </div>
          <div className="sm:col-span-3">
            <label className="block text-[11px] font-medium mb-1 text-[var(--text-muted)]">URL</label>
            <input
              required
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://github.com/..."
              className="pm-input w-full h-9 px-3 font-mono"
            />
          </div>
          <div className="sm:col-span-2">
            <button type="submit" disabled={adding} className="pm-btn-primary w-full h-9 px-3 inline-flex items-center justify-center gap-1.5">
              <Plus className="w-4 h-4" strokeWidth={1.5} /> {adding ? 'Adding...' : 'Add link'}
            </button>
          </div>
        </form>
      </SurfaceCard>

      <SurfaceCard className="overflow-x-auto">
        <table className="w-full text-xs text-left">
          <thead className="border-b border-[var(--border-subtle)] text-[var(--text-muted)] bg-[var(--bg-subtle)]">
            <tr>
              <th className="p-3.5 font-medium">Category</th>
              <th className="p-3.5 font-medium">Title</th>
              <th className="p-3.5 font-medium">Status</th>
              <th className="p-3.5 font-medium">Reviewer note</th>
              <th className="p-3.5 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-subtle)]">
            {links.length === 0 ? (
              <tr>
                <td colSpan={5} className="p-8 text-center text-[var(--text-muted)]">No project links submitted yet.</td>
              </tr>
            ) : (
              links.map((l: any) => (
                <tr key={l.id} className="hover:bg-[var(--bg-hover)] ui-transition">
                  <td className="p-3.5">
                    <span className="px-2 py-0.5 bg-[var(--bg-subtle)] rounded text-[11px]">{linkCategoryLabel(l.category)}</span>
                  </td>
                  <td className="p-3.5 font-medium">
                    <a href={l.url} target="_blank" rel="noreferrer" className="hover:underline inline-flex items-center gap-1 text-[var(--accent-text)]">
                      {l.label} <ExternalLink className="w-3 h-3" strokeWidth={1.5} />
                    </a>
                  </td>
                  <td className="p-3.5"><StatusPill status={l.status} /></td>
                  <td className="p-3.5 text-[var(--text-muted)]">{l.reviewNote || 'Awaiting review'}</td>
                  <td className="p-3.5 text-right">
                    {l.status !== 'VERIFIED' && (
                      <button type="button" onClick={() => handleDelete(l.id)} className="text-red-400 hover:underline inline-flex items-center gap-1">
                        <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} /> Remove
                      </button>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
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
    <div className="space-y-5">
      <SectionTitle
        title="Documents"
        subtitle="Upload proofs for the rubric. PDF, JPG, PNG or WEBP, up to 10 MB."
      />

      <div className="grid lg:grid-cols-12 gap-4 items-start">
        <SurfaceCard className="lg:col-span-5 p-5">
          <h2 className="text-sm font-semibold mb-4">Upload a document</h2>
          <form onSubmit={handleUpload} className="space-y-3.5 text-xs">
            <div>
              <label className="block text-[11px] font-medium mb-1 text-[var(--text-muted)]">Category</label>
              <select value={category} onChange={(e) => setCategory(e.target.value)} className="pm-input w-full h-9 px-3">
                {DOC_CATEGORIES.map((c) => (
                  <option key={c.key} value={c.key}>
                    {c.label}{c.required ? ' (required)' : ''}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-medium mb-1 text-[var(--text-muted)]">File</label>
              <label className="flex flex-col items-center justify-center p-5 border border-dashed border-[var(--border-strong)] rounded-lg bg-[var(--bg-subtle)] cursor-pointer hover:border-[var(--accent)] ui-transition text-center">
                <Upload className="w-5 h-5 text-[var(--text-muted)] mb-1.5" strokeWidth={1.5} />
                <span className="font-medium text-[var(--text-primary)]">
                  {file ? file.name : 'Drop a file here or browse'}
                </span>
                <span className="text-[11px] text-[var(--text-muted)] mt-0.5">PDF, JPG, PNG or WEBP · up to 10 MB</span>
                <input
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png,.webp"
                  onChange={(e) => setFile(e.target.files?.[0] || null)}
                  className="sr-only"
                />
              </label>
            </div>
            <div>
              <label className="block text-[11px] font-medium mb-1 text-[var(--text-muted)]">Note (optional)</label>
              <input
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Scanned copy, both sides"
                className="pm-input w-full h-9 px-3"
              />
            </div>
            <button type="submit" disabled={uploading} className="pm-btn-primary w-full h-9 text-xs">
              {uploading ? 'Uploading...' : 'Upload document'}
            </button>
          </form>
        </SurfaceCard>

        <SurfaceCard className="lg:col-span-7 overflow-hidden">
          <div className="p-4 border-b border-[var(--border-subtle)] flex items-center justify-between">
            <h2 className="text-sm font-semibold">Your uploads</h2>
            <span className="text-xs font-mono text-[var(--text-muted)]">{docs.length} files</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="border-b border-[var(--border-subtle)] text-[var(--text-muted)] bg-[var(--bg-subtle)]">
                <tr>
                  <th className="p-3 font-medium">Category</th>
                  <th className="p-3 font-medium">File</th>
                  <th className="p-3 font-medium">Size</th>
                  <th className="p-3 font-medium">Status</th>
                  <th className="p-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {docs.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="p-8 text-center text-[var(--text-muted)]">No documents uploaded yet.</td>
                  </tr>
                ) : (
                  docs.map((d: any) => (
                    <tr key={d.id} className="hover:bg-[var(--bg-hover)] ui-transition">
                      <td className="p-3 font-medium">{docCategoryLabel(d.category)}</td>
                      <td className="p-3 font-mono text-[var(--text-muted)] truncate max-w-[160px]">{d.fileName}</td>
                      <td className="p-3 font-mono tabular-nums text-[var(--text-muted)]">{(d.sizeBytes / 1024).toFixed(0)} KB</td>
                      <td className="p-3"><StatusPill status={d.status} /></td>
                      <td className="p-3 text-right space-x-2">
                        {d.fileUrl && (
                          <a href={d.fileUrl} target="_blank" rel="noreferrer" className="text-[var(--accent-text)] hover:underline">
                            View
                          </a>
                        )}
                        {d.status !== 'VERIFIED' && (
                          <button type="button" onClick={() => handleDelete(d.id)} className="text-red-400 hover:underline">
                            Delete
                          </button>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </SurfaceCard>
      </div>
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
    <div className="space-y-5">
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
    <div className="space-y-5">
      <SectionTitle
        title="Matrix rules · 100 marks"
        subtitle="Who scores each component, and how the 100 marks split."
      />
      <SurfaceCard className="overflow-x-auto">
        <table className="w-full text-xs text-left">
          <thead className="border-b border-[var(--border-subtle)] text-[var(--text-muted)] bg-[var(--bg-subtle)]">
            <tr>
              <th className="p-3.5 font-medium">Component</th>
              <th className="p-3.5 font-medium">Max</th>
              <th className="p-3.5 font-medium">Mode</th>
              <th className="p-3.5 font-medium">Scoring split-up</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-subtle)]">
            {SCORE_RUBRIC.map((r) => (
              <tr key={r.key} className="hover:bg-[var(--bg-hover)] ui-transition">
                <td className="p-3.5 font-medium">{r.label}</td>
                <td className="p-3.5 font-mono tabular-nums">{r.max}</td>
                <td className="p-3.5">
                  <span className={`px-2 py-0.5 rounded text-[11px] border ${
                    r.auto
                      ? 'border-emerald-500/30 bg-emerald-500/15 text-emerald-400'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-secondary)]'
                  }`}>
                    {r.auto ? 'Auto + Review' : 'Coordinator'}
                  </span>
                </td>
                <td className="p-3.5 text-[var(--text-secondary)]">{r.hint}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </SurfaceCard>
    </div>
  );
}
