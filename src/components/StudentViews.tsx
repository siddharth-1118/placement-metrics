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

export type ThemeConfig = Record<string, any>;
export type CardComponent = React.ComponentType<{ theme: ThemeConfig; className?: string; children: React.ReactNode }>;

export function StatusPill({ status, theme }: { status?: string; theme: ThemeConfig }) {
  const map: Record<string, { label: string; dot: string }> = {
    VERIFIED: { label: 'Verified', dot: 'bg-emerald-600' },
    Verified: { label: 'Verified', dot: 'bg-emerald-600' },
    PENDING: { label: 'Pending', dot: 'bg-amber-600' },
    Pending: { label: 'Pending', dot: 'bg-amber-600' },
    REJECTED: { label: 'Rejected', dot: 'bg-red-600' },
    Rejected: { label: 'Rejected', dot: 'bg-red-600' }
  };
  const info = (status && map[status]) || { label: status || 'Unknown', dot: 'bg-slate-400' };
  return (
    <span className={`inline-flex items-center gap-2 px-2 py-0.5 text-xs border ${theme.border} ${theme.subtle} ${theme.textPrimary} rounded-md`}>
      <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${info.dot}`} />
      {info.label}
    </span>
  );
}

export function StudentDashboardView({
  student,
  totalStudents,
  notifications,
  theme,
  Card,
  setActiveTab
}: {
  student: any;
  totalStudents: number;
  notifications: any[];
  theme: ThemeConfig;
  Card: CardComponent;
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
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="text-2xl font-medium tracking-tight">Placement overview</h1>
            <span className={`text-xs font-mono px-2 py-0.5 border ${theme.border} ${theme.surface} rounded-md tabular-nums ${theme.textSecondary}`}>
              {student.registerNumber} · {student.section || 'AD1'}
            </span>
            <StatusPill status={student.status} theme={theme} />
          </div>
          <p className={`text-xs mt-1 ${theme.textMuted}`}>
            {student.fullName} · {student.department || 'School of Computing'}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setActiveTab('documents')}
          className={`h-9 px-4 text-xs font-medium ${theme.radius} ${theme.btnPrimary} ui-transition active:scale-[0.98] inline-flex items-center gap-2 self-start`}
        >
          Manage documents <ArrowUpRight className="w-4 h-4" strokeWidth={1.5} />
        </button>
      </div>

      {missingRequired.length > 0 && (
        <div className={`px-4 py-3 border border-amber-500/40 bg-amber-500/5 ${theme.radius} flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs`}>
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" strokeWidth={1.5} />
            <span>
              <span className="font-medium">Missing mandatory documents:</span>{' '}
              {missingRequired.map((c) => c.label).join(', ')}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setActiveTab('documents')}
            className={`h-8 px-3 text-xs font-medium border ${theme.border} ${theme.surface} ${theme.radius} ui-transition shrink-0`}
          >
            Upload now
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <Card theme={theme} className="p-5">
          <div className={`text-xs font-medium ${theme.textMuted}`}>Placement score</div>
          <div className="text-3xl font-medium font-mono tabular-nums mt-2 leading-none">
            {Number(student.totalScore || 0).toFixed(1)}
          </div>
          <div className={`text-xs mt-2 font-mono tabular-nums ${theme.textMuted}`}>Out of 100</div>
        </Card>

        <Card theme={theme} className="p-5">
          <div className={`text-xs font-medium ${theme.textMuted}`}>Batch rank</div>
          <div className="text-3xl font-medium font-mono tabular-nums mt-2 leading-none">
            {student.rank ? `#${student.rank}` : '—'}
          </div>
          <div className={`text-xs mt-2 ${theme.textMuted}`}>
            {totalStudents ? `of ${totalStudents} candidates` : 'Ranked among AD1 batch'}
          </div>
        </Card>

        <Card theme={theme} className="p-5">
          <div className={`text-xs font-medium ${theme.textMuted}`}>Coding solved</div>
          <div className="text-3xl font-medium font-mono tabular-nums mt-2 leading-none">
            {lcScrape?.solvedTotal ?? '—'}
          </div>
          <div className={`text-xs mt-2 ${theme.textMuted}`}>
            {lcScrape ? `E:${lcScrape.solvedEasy} · M:${lcScrape.solvedMedium} · H:${lcScrape.solvedHard}` : 'LeetCode not scraped yet'}
          </div>
        </Card>

        <Card theme={theme} className="p-5">
          <div className={`text-xs font-medium ${theme.textMuted}`}>Documents verified</div>
          <div className="text-3xl font-medium font-mono tabular-nums mt-2 leading-none">
            {verifiedDocs}/{docs.length}
          </div>
          <div className={`text-xs mt-2 ${theme.textMuted}`}>
            {requiredKeys.filter((k) => uploadedKeys.has(k as any)).length}/{requiredKeys.length} mandatory uploaded
          </div>
        </Card>
      </div>

      <div className="grid lg:grid-cols-12 gap-4">
        <Card theme={theme} className="lg:col-span-8 p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-medium">Official AD1 rubric breakdown</h2>
              <p className={`text-xs ${theme.textMuted}`}>11 weighted components totaling 100 marks</p>
            </div>
            <span className="text-xs font-mono tabular-nums font-medium">
              {Number(student.totalScore || 0).toFixed(1)} / 100
            </span>
          </div>
          <div className="grid sm:grid-cols-2 gap-x-6 gap-y-3">
            {SCORE_RUBRIC.map((item) => {
              const val = Number(student.scores?.[item.key] ?? 0);
              const pct = Math.min(100, Math.round((val / item.max) * 100));
              return (
                <div key={item.key}>
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="font-medium">{item.label}</span>
                    <span className="font-mono tabular-nums">
                      {val} <span className={theme.textMuted}>/ {item.max}</span>
                    </span>
                  </div>
                  <div className={`h-1.5 w-full rounded-full overflow-hidden ${theme.subtle}`}>
                    <div
                      className="h-full rounded-full"
                      style={{ width: `${pct}%`, backgroundColor: theme.strokePrimary }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </Card>

        <Card theme={theme} className="lg:col-span-4 p-5 space-y-4">
          <div>
            <h2 className="text-sm font-medium">Coding & repository signals</h2>
            <p className={`text-xs ${theme.textMuted}`}>Synced from GitHub and LeetCode</p>
          </div>
          <div className={`p-3 border ${theme.border} ${theme.subtle} ${theme.radius} space-y-1 text-xs`}>
            <div className="flex items-center justify-between">
              <span className="font-medium">GitHub</span>
              <span className="font-mono tabular-nums">{ghScrape ? `@${ghScrape.login}` : 'Not linked'}</span>
            </div>
            {ghScrape && (
              <div className={`font-mono tabular-nums ${theme.textMuted}`}>
                {ghScrape.publicRepos} repos · {ghScrape.contributionsLastYear} contributions/yr · {ghScrape.totalStars} stars
              </div>
            )}
          </div>
          <div className={`p-3 border ${theme.border} ${theme.subtle} ${theme.radius} space-y-1 text-xs`}>
            <div className="flex items-center justify-between">
              <span className="font-medium">LeetCode</span>
              <span className="font-mono tabular-nums">{lcScrape ? `@${lcScrape.username}` : 'Not linked'}</span>
            </div>
            {lcScrape && (
              <div className={`font-mono tabular-nums ${theme.textMuted}`}>
                {lcScrape.solvedTotal} solved · Rank {lcScrape.ranking ? `#${lcScrape.ranking.toLocaleString()}` : '—'}
              </div>
            )}
          </div>
          <div className="pt-2 border-t border-inherit flex items-center justify-between text-xs">
            <span className={theme.textMuted}>{links.length} project links submitted</span>
            <button type="button" onClick={() => setActiveTab('coding')} className={`${theme.accentText} hover:underline`}>
              Inspect profiles
            </button>
          </div>
        </Card>
      </div>

      {notifications.length > 0 && (
        <Card theme={theme} className="p-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-medium">Recent notifications</h2>
            <button type="button" onClick={() => setActiveTab('notifications')} className={`text-xs ${theme.accentText} hover:underline`}>
              View all
            </button>
          </div>
          <div className="divide-y divide-inherit">
            {notifications.slice(0, 3).map((n: any) => (
              <div key={n.id} className="py-2.5 flex items-start justify-between gap-4 text-xs">
                <div>
                  <div className="font-medium">{n.title}</div>
                  <div className={theme.textMuted}>{n.message}</div>
                </div>
                <span className={`font-mono tabular-nums shrink-0 ${theme.textMuted}`}>
                  {new Date(n.createdAt).toLocaleDateString()}
                </span>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}

export function StudentProfileView({
  student,
  theme,
  Card,
  onUpdated,
  notify
}: {
  student: any;
  theme: ThemeConfig;
  Card: CardComponent;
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
    section: student.section || 'AD1',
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
      <div>
        <h1 className="text-xl font-medium tracking-tight">Profile & academic records</h1>
        <p className={`text-xs mt-1 ${theme.textMuted}`}>
          {student.registerNumber} · {student.email}
        </p>
      </div>

      <form onSubmit={handleSaveProfile} className="space-y-4">
        <Card theme={theme} className="p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-medium">Personal & section details</h2>
            {student.status === 'VERIFIED' && (
              <span className={`inline-flex items-center gap-1.5 text-xs ${theme.textMuted}`}>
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
                <label className={`block font-medium mb-1.5 ${theme.textSecondary}`}>{f.label}</label>
                <input
                  type={f.type || 'text'}
                  readOnly={f.readOnly}
                  value={form[f.key]}
                  onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}
                  className={`w-full h-9 px-3 border ${theme.border} ${f.readOnly ? theme.subtle : theme.surface} ${theme.radius} focus:outline-none focus:ring-2 focus:ring-blue-600/30`}
                />
              </div>
            ))}
          </div>
        </Card>

        <Card theme={theme} className="p-5 space-y-4">
          <h2 className="text-sm font-medium">Academic marks & coding profiles</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
            <div>
              <label className={`block font-medium mb-1.5 ${theme.textSecondary}`}>10th %</label>
              <input
                type="number"
                step="0.01"
                value={form.tenthPercent}
                onChange={(e) => setForm({ ...form, tenthPercent: e.target.value })}
                className={`w-full h-9 px-3 font-mono tabular-nums border ${theme.border} ${theme.surface} ${theme.radius}`}
              />
            </div>
            <div>
              <label className={`block font-medium mb-1.5 ${theme.textSecondary}`}>12th %</label>
              <input
                type="number"
                step="0.01"
                value={form.twelfthPercent}
                onChange={(e) => setForm({ ...form, twelfthPercent: e.target.value })}
                className={`w-full h-9 px-3 font-mono tabular-nums border ${theme.border} ${theme.surface} ${theme.radius}`}
              />
            </div>
            <div>
              <label className={`block font-medium mb-1.5 ${theme.textSecondary}`}>Sem 1 SGPA</label>
              <input
                type="number"
                step="0.01"
                value={form.sgpaSem1}
                onChange={(e) => setForm({ ...form, sgpaSem1: e.target.value })}
                className={`w-full h-9 px-3 font-mono tabular-nums border ${theme.border} ${theme.surface} ${theme.radius}`}
              />
            </div>
            <div>
              <label className={`block font-medium mb-1.5 ${theme.textSecondary}`}>Sem 2 SGPA</label>
              <input
                type="number"
                step="0.01"
                value={form.sgpaSem2}
                onChange={(e) => setForm({ ...form, sgpaSem2: e.target.value })}
                className={`w-full h-9 px-3 font-mono tabular-nums border ${theme.border} ${theme.surface} ${theme.radius}`}
              />
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className={`block font-medium mb-1.5 ${theme.textSecondary}`}>GitHub profile URL</label>
              <input
                type="url"
                value={form.githubUrl}
                onChange={(e) => setForm({ ...form, githubUrl: e.target.value })}
                placeholder="https://github.com/username"
                className={`w-full h-9 px-3 border ${theme.border} ${theme.surface} ${theme.radius}`}
              />
            </div>
            <div>
              <label className={`block font-medium mb-1.5 ${theme.textSecondary}`}>LeetCode profile URL</label>
              <input
                type="url"
                value={form.leetcodeUrl}
                onChange={(e) => setForm({ ...form, leetcodeUrl: e.target.value })}
                placeholder="https://leetcode.com/u/username"
                className={`w-full h-9 px-3 border ${theme.border} ${theme.surface} ${theme.radius}`}
              />
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className={`h-9 px-4 text-xs font-medium ${theme.radius} ${theme.btnPrimary} ui-transition disabled:opacity-50`}
            >
              {saving ? 'Saving...' : 'Save profile'}
            </button>
          </div>
        </Card>
      </form>

      <Card theme={theme} className="p-5">
        <form onSubmit={handleChangePassword} className="space-y-4">
          <div className="flex items-center gap-2">
            <KeyRound className={`w-4 h-4 ${theme.textMuted}`} strokeWidth={1.5} />
            <h2 className="text-sm font-medium">Change password</h2>
          </div>
          <div className="grid sm:grid-cols-3 gap-4 text-xs items-end">
            <div>
              <label className={`block font-medium mb-1.5 ${theme.textSecondary}`}>Current password</label>
              <input
                type="password"
                required
                value={pwForm.currentPassword}
                onChange={(e) => setPwForm({ ...pwForm, currentPassword: e.target.value })}
                className={`w-full h-9 px-3 border ${theme.border} ${theme.surface} ${theme.radius}`}
              />
            </div>
            <div>
              <label className={`block font-medium mb-1.5 ${theme.textSecondary}`}>New password (min 8 chars)</label>
              <input
                type="password"
                required
                minLength={8}
                value={pwForm.newPassword}
                onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })}
                className={`w-full h-9 px-3 border ${theme.border} ${theme.surface} ${theme.radius}`}
              />
            </div>
            <div>
              <button
                type="submit"
                disabled={pwSaving}
                className={`h-9 px-4 text-xs font-medium border ${theme.border} ${theme.subtle} ${theme.radius} ui-transition`}
              >
                {pwSaving ? 'Updating...' : 'Update password'}
              </button>
            </div>
          </div>
        </form>
      </Card>
    </div>
  );
}

export function StudentCodingView({ student, theme, Card }: { student: any; theme: ThemeConfig; Card: CardComponent }) {
  const gh = (student.scrapes || []).find((s: any) => s.platform === 'GITHUB')?.data;
  const lc = (student.scrapes || []).find((s: any) => s.platform === 'LEETCODE')?.data;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-medium tracking-tight">Coding profiles</h1>
        <p className={`text-xs mt-1 ${theme.textMuted}`}>Live-scraped metrics from GitHub and LeetCode</p>
      </div>

      <div className="grid lg:grid-cols-2 gap-4">
        <Card theme={theme} className="p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-medium">GitHub</h2>
              <p className={`text-xs font-mono ${theme.textMuted}`}>{gh ? `@${gh.login}` : student.githubUrl || 'Not linked'}</p>
            </div>
            <span className="text-sm font-mono tabular-nums font-medium">
              {student.scores?.github ?? 0} / 15
            </span>
          </div>
          {gh ? (
            <>
              <div className="grid grid-cols-3 gap-3 text-xs">
                <div className={`p-3 border ${theme.border} ${theme.subtle} ${theme.radius}`}>
                  <div className={theme.textMuted}>Public repos</div>
                  <div className="text-lg font-mono tabular-nums font-medium mt-1">{gh.publicRepos}</div>
                </div>
                <div className={`p-3 border ${theme.border} ${theme.subtle} ${theme.radius}`}>
                  <div className={theme.textMuted}>Contributions</div>
                  <div className="text-lg font-mono tabular-nums font-medium mt-1">{gh.contributionsLastYear}</div>
                </div>
                <div className={`p-3 border ${theme.border} ${theme.subtle} ${theme.radius}`}>
                  <div className={theme.textMuted}>Total stars</div>
                  <div className="text-lg font-mono tabular-nums font-medium mt-1">{gh.totalStars}</div>
                </div>
              </div>
              {gh.topRepos?.length > 0 && (
                <div className="space-y-2">
                  <div className={`text-xs font-medium ${theme.textMuted}`}>Top repositories</div>
                  <div className="divide-y divide-inherit">
                    {gh.topRepos.slice(0, 4).map((r: any) => (
                      <div key={r.name} className="py-2 flex items-center justify-between text-xs">
                        <a href={r.url} target="_blank" rel="noreferrer" className={`font-medium hover:underline ${theme.accentText}`}>
                          {r.name}
                        </a>
                        <span className={`font-mono tabular-nums ${theme.textMuted}`}>
                          {r.language || 'Code'} · {r.stars}★
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          ) : (
            <p className={`text-xs ${theme.textMuted}`}>No GitHub scrape data available yet.</p>
          )}
        </Card>

        <Card theme={theme} className="p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-medium">LeetCode</h2>
              <p className={`text-xs font-mono ${theme.textMuted}`}>{lc ? `@${lc.username}` : student.leetcodeUrl || 'Not linked'}</p>
            </div>
            <span className="text-sm font-mono tabular-nums font-medium">
              {student.scores?.coding ?? 0} / 10
            </span>
          </div>
          {lc ? (
            <>
              <div className="grid grid-cols-4 gap-3 text-xs">
                <div className={`p-3 border ${theme.border} ${theme.subtle} ${theme.radius}`}>
                  <div className={theme.textMuted}>Total</div>
                  <div className="text-lg font-mono tabular-nums font-medium mt-1">{lc.solvedTotal}</div>
                </div>
                <div className={`p-3 border ${theme.border} ${theme.subtle} ${theme.radius}`}>
                  <div className="text-emerald-600">Easy</div>
                  <div className="text-lg font-mono tabular-nums font-medium mt-1">{lc.solvedEasy}</div>
                </div>
                <div className={`p-3 border ${theme.border} ${theme.subtle} ${theme.radius}`}>
                  <div className="text-amber-600">Medium</div>
                  <div className="text-lg font-mono tabular-nums font-medium mt-1">{lc.solvedMedium}</div>
                </div>
                <div className={`p-3 border ${theme.border} ${theme.subtle} ${theme.radius}`}>
                  <div className="text-red-600">Hard</div>
                  <div className="text-lg font-mono tabular-nums font-medium mt-1">{lc.solvedHard}</div>
                </div>
              </div>
              {lc.recentSubmissions?.length > 0 && (
                <div className="space-y-2">
                  <div className={`text-xs font-medium ${theme.textMuted}`}>Recent accepted</div>
                  <div className="divide-y divide-inherit">
                    {lc.recentSubmissions.slice(0, 4).map((sub: any, i: number) => (
                      <div key={i} className="py-2 flex items-center justify-between text-xs">
                        <span className="font-medium truncate">{sub.title}</span>
                        <span className={`font-mono tabular-nums shrink-0 ${theme.textMuted}`}>{sub.solvedAt || 'Accepted'}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          ) : (
            <p className={`text-xs ${theme.textMuted}`}>No LeetCode scrape data available yet.</p>
          )}
        </Card>
      </div>
    </div>
  );
}

export function StudentProjectsView({
  student,
  theme,
  Card,
  onUpdated,
  notify
}: {
  student: any;
  theme: ThemeConfig;
  Card: CardComponent;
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
      <div>
        <h1 className="text-xl font-medium tracking-tight">Projects & proof links</h1>
        <p className={`text-xs mt-1 ${theme.textMuted}`}>Submit GitHub repositories, live full-stack demos, and in-house project links</p>
      </div>

      <Card theme={theme} className="p-5">
        <form onSubmit={handleAdd} className="grid sm:grid-cols-12 gap-3 items-end text-xs">
          <div className="sm:col-span-3">
            <label className={`block font-medium mb-1.5 ${theme.textSecondary}`}>Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className={`w-full h-9 px-3 border ${theme.border} ${theme.surface} ${theme.radius}`}
            >
              {LINK_CATEGORIES.map((c) => (
                <option key={c.key} value={c.key}>{c.label}</option>
              ))}
            </select>
          </div>
          <div className="sm:col-span-4">
            <label className={`block font-medium mb-1.5 ${theme.textSecondary}`}>Project title</label>
            <input
              required
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              placeholder="Placement Metrics Portal"
              className={`w-full h-9 px-3 border ${theme.border} ${theme.surface} ${theme.radius}`}
            />
          </div>
          <div className="sm:col-span-3">
            <label className={`block font-medium mb-1.5 ${theme.textSecondary}`}>URL</label>
            <input
              required
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://github.com/..."
              className={`w-full h-9 px-3 border ${theme.border} ${theme.surface} ${theme.radius}`}
            />
          </div>
          <div className="sm:col-span-2">
            <button
              type="submit"
              disabled={adding}
              className={`w-full h-9 px-3 font-medium ${theme.radius} ${theme.btnPrimary} inline-flex items-center justify-center gap-1.5`}
            >
              <Plus className="w-4 h-4" strokeWidth={1.5} /> {adding ? 'Adding...' : 'Add link'}
            </button>
          </div>
        </form>
      </Card>

      <Card theme={theme} className="divide-y divide-inherit">
        {links.length === 0 ? (
          <div className={`p-6 text-xs ${theme.textMuted}`}>No project links submitted yet.</div>
        ) : (
          links.map((l: any) => (
            <div key={l.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
              <div className="space-y-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-sm font-medium">{l.label}</span>
                  <span className={`px-2 py-0.5 border ${theme.border} ${theme.subtle} rounded-md`}>
                    {linkCategoryLabel(l.category)}
                  </span>
                  <StatusPill status={l.status} theme={theme} />
                </div>
                <a href={l.url} target="_blank" rel="noreferrer" className={`${theme.accentText} hover:underline inline-flex items-center gap-1 truncate`}>
                  {l.url} <ExternalLink className="w-3.5 h-3.5" strokeWidth={1.5} />
                </a>
                {l.reviewNote && <div className={theme.textMuted}>Reviewer note: {l.reviewNote}</div>}
              </div>
              {l.status !== 'VERIFIED' && (
                <button
                  type="button"
                  onClick={() => handleDelete(l.id)}
                  className={`h-8 px-3 border ${theme.border} ${theme.subtle} ${theme.radius} inline-flex items-center gap-1.5 self-start sm:self-center`}
                >
                  <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} /> Remove
                </button>
              )}
            </div>
          ))
        )}
      </Card>
    </div>
  );
}

export function StudentDocumentsView({
  student,
  theme,
  Card,
  onUpdated,
  notify
}: {
  student: any;
  theme: ThemeConfig;
  Card: CardComponent;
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
      <div>
        <h1 className="text-xl font-medium tracking-tight">Document submission</h1>
        <p className={`text-xs mt-1 ${theme.textMuted}`}>Upload marksheets, internship proof, certifications, and competition records (PDF, JPG, PNG, WEBP up to 10 MB)</p>
      </div>

      <Card theme={theme} className="p-5">
        <form onSubmit={handleUpload} className="grid sm:grid-cols-12 gap-3 items-end text-xs">
          <div className="sm:col-span-4">
            <label className={`block font-medium mb-1.5 ${theme.textSecondary}`}>Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className={`w-full h-9 px-3 border ${theme.border} ${theme.surface} ${theme.radius}`}
            >
              {DOC_CATEGORIES.map((c) => (
                <option key={c.key} value={c.key}>
                  {c.label}{c.required ? ' (Required)' : ''}
                </option>
              ))}
            </select>
          </div>
          <div className="sm:col-span-3">
            <label className={`block font-medium mb-1.5 ${theme.textSecondary}`}>File</label>
            <input
              type="file"
              accept=".pdf,.jpg,.jpeg,.png,.webp"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              className={`w-full text-xs ${theme.textSecondary}`}
            />
          </div>
          <div className="sm:col-span-3">
            <label className={`block font-medium mb-1.5 ${theme.textSecondary}`}>Note (optional)</label>
            <input
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Issuer or semester"
              className={`w-full h-9 px-3 border ${theme.border} ${theme.surface} ${theme.radius}`}
            />
          </div>
          <div className="sm:col-span-2">
            <button
              type="submit"
              disabled={uploading}
              className={`w-full h-9 px-3 font-medium ${theme.radius} ${theme.btnPrimary} inline-flex items-center justify-center gap-1.5`}
            >
              <Upload className="w-4 h-4" strokeWidth={1.5} /> {uploading ? 'Uploading...' : 'Upload'}
            </button>
          </div>
        </form>
      </Card>

      <Card theme={theme} className="divide-y divide-inherit">
        {docs.length === 0 ? (
          <div className={`p-6 text-xs ${theme.textMuted}`}>No documents uploaded yet.</div>
        ) : (
          docs.map((d: any) => (
            <div key={d.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
              <div className="space-y-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <FileText className={`w-4 h-4 ${theme.textMuted}`} strokeWidth={1.5} />
                  <span className="font-medium">{docCategoryLabel(d.category)}</span>
                  <StatusPill status={d.status} theme={theme} />
                </div>
                <div className={`font-mono ${theme.textMuted}`}>
                  {d.fileName} · {(d.sizeBytes / 1024).toFixed(0)} KB
                </div>
                {d.reviewNote && <div className={theme.textSecondary}>Review note: {d.reviewNote}</div>}
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {d.fileUrl && (
                  <a
                    href={d.fileUrl}
                    target="_blank"
                    rel="noreferrer"
                    className={`h-8 px-3 border ${theme.border} ${theme.surface} ${theme.radius} inline-flex items-center gap-1.5`}
                  >
                    View <ExternalLink className="w-3.5 h-3.5" strokeWidth={1.5} />
                  </a>
                )}
                {d.status !== 'VERIFIED' && (
                  <button
                    type="button"
                    onClick={() => handleDelete(d.id)}
                    className={`h-8 px-3 border ${theme.border} ${theme.subtle} ${theme.radius} inline-flex items-center gap-1.5`}
                  >
                    <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} /> Delete
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </Card>
    </div>
  );
}

export function NotificationsView({
  notifications,
  theme,
  Card,
  onUpdated,
  notify
}: {
  notifications: any[];
  theme: ThemeConfig;
  Card: CardComponent;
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
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-medium tracking-tight">Notifications</h1>
          <p className={`text-xs mt-1 ${theme.textMuted}`}>Verification updates and coordinator announcements</p>
        </div>
        <button
          type="button"
          onClick={handleMarkAllRead}
          className={`h-8 px-3 text-xs font-medium border ${theme.border} ${theme.subtle} ${theme.radius}`}
        >
          Mark all read
        </button>
      </div>
      <Card theme={theme} className="divide-y divide-inherit">
        {notifications.length === 0 ? (
          <div className={`p-6 text-xs ${theme.textMuted}`}>No notifications.</div>
        ) : (
          notifications.map((n: any) => (
            <div key={n.id} className="p-4 flex items-start justify-between gap-4 text-xs">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  {!n.readAt && <span className="w-1.5 h-1.5 rounded-full bg-blue-600" />}
                  <span className="font-medium text-sm">{n.title}</span>
                </div>
                <div className={theme.textSecondary}>{n.message}</div>
              </div>
              <span className={`font-mono tabular-nums shrink-0 ${theme.textMuted}`}>
                {new Date(n.createdAt).toLocaleString()}
              </span>
            </div>
          ))
        )}
      </Card>
    </div>
  );
}

export function RubricRulesView({ theme, Card }: { theme: ThemeConfig; Card: CardComponent }) {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-medium tracking-tight">Official AD1 matrix rules</h1>
        <p className={`text-xs mt-1 ${theme.textMuted}`}>SRM School of Computing 100-mark placement scoring rubric</p>
      </div>
      <Card theme={theme} className="overflow-x-auto">
        <table className="w-full text-xs text-left">
          <thead className={`border-b ${theme.border} ${theme.textMuted}`}>
            <tr>
              <th className="p-3 font-medium">Component</th>
              <th className="p-3 font-medium">Max marks</th>
              <th className="p-3 font-medium">Mode</th>
              <th className="p-3 font-medium">Scoring split-up</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-inherit">
            {SCORE_RUBRIC.map((r) => (
              <tr key={r.key} className={theme.hoverRow}>
                <td className="p-3 font-medium">{r.label}</td>
                <td className="p-3 font-mono tabular-nums">{r.max}</td>
                <td className="p-3">{r.auto ? 'Auto + Review' : 'Coordinator'}</td>
                <td className={`p-3 ${theme.textSecondary}`}>{r.hint}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
