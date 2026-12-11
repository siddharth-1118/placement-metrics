"use client";

import React, { useState, useEffect, Component } from 'react';
import {
  LayoutDashboard, User, Briefcase, FileText, Bell,
  Settings, LogOut, Menu, X, Mail, Shield, Users, Info,
  Eye, EyeOff, FileCheck, ChevronRight, Lock, KeyRound, Code2,
  CheckCircle2, Sun, Moon
} from 'lucide-react';
import { api } from '@/lib/api-client';
import { SurfaceCard } from '@/components/ui/Primitives';
import {
  StudentDashboardView,
  StudentProfileView,
  StudentCodingView,
  StudentProjectsView,
  StudentDocumentsView,
  NotificationsView,
  RubricRulesView
} from '@/components/StudentViews';
import {
  CoordinatorDashboardView,
  CoordinatorStudentsView,
  CoordinatorVerifyQueueView,
  CoordinatorMissingDocsView,
  StudentDetailModal
} from '@/components/CoordinatorViews';
import {
  AdminCoordinatorsView,
  AdminForgotRequestsView,
  AdminSettingsArchivesView
} from '@/components/AdminViews';

const FACULTY_MENTOR = {
  name: 'Dr. K. Vijayalakshmi',
  facultyId: '102934',
  department: 'CINTEL',
  mobile: '8681998954',
  email: 'vijaylak@srmist.edu.in',
  faClass: 'AD2',
  photo: '/faculty-mentor.jpg'
};

const DEVELOPERS = [
  {
    name: 'Sai Siddharth',
    initials: 'SS',
    role: 'Backend, Database, Scrapers & Deployment',
    group: 'II Year · Section AO1',
    regNo: 'RA2511026010906',
    email: 'sv3824@srmist.edu.in',
    linkedin: 'https://www.linkedin.com/in/sai-siddharth-ba0a92369',
    photo: '/sai-siddharth.jpg',
    bio: 'Built the Next.js API backend, Prisma & Supabase PostgreSQL database, 11-component AD2 scoring engine, GitHub & LeetCode scrapers, Nodemailer email outreach, XLSX exporters, and Vercel deployment.',
    skills: ['Next.js API', 'PostgreSQL', 'Prisma', 'Scrapers']
  },
  {
    name: 'Malik Mohmmad Ausaib',
    initials: 'MA',
    role: 'Frontend',
    group: 'II Year · Section AO1',
    regNo: 'RA2511026010905',
    linkedin: 'https://www.linkedin.com/in/malikausaib/',
    photo: '/malik-ausaib.jpg',
    bio: 'Built the React & Next.js frontend views, interactive student and coordinator workflows, and client state integration.',
    skills: ['React', 'Next.js', 'TypeScript', 'Workflows']
  },
  {
    name: 'Y Harshitha',
    initials: 'YH',
    role: 'UI Design',
    group: 'II Year · Section AO1',
    regNo: 'RA2511026010871',
    email: 'hy7118@srmist.edu.in',
    linkedin: 'https://www.linkedin.com/in/harshitha-reddy-54aa83384',
    bio: 'Designed the visual layout, typography, spacing system, and interface components across the portal.',
    skills: ['UI Design', 'Design Systems', 'Typography', 'UX']
  }
];

class ErrorBoundary extends Component<{ children: React.ReactNode }, { hasError: boolean; error: Error | null }> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, error: null };
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center p-6">
          <SurfaceCard className="max-w-md w-full p-6 space-y-3">
            <h2 className="text-base font-medium">Something went wrong</h2>
            <p className="text-xs text-[var(--text-muted)]">{this.state.error?.message || 'Unexpected application error'}</p>
            <button type="button" onClick={() => window.location.reload()} className="pm-btn-primary h-9 px-4 text-xs">
              Reload page
            </button>
          </SurfaceCard>
        </div>
      );
    }
    return this.props.children;
  }
}

function BrandLogo({ subLabel = 'II Year · Section AD2' }: { subLabel?: string }) {
  return (
    <div className="flex items-center gap-3 select-none">
      <div className="w-9 h-9 rounded-lg flex items-center justify-center border border-[var(--border-subtle)] bg-[var(--bg-subtle)]">
        <svg viewBox="0 0 20 20" className="w-4 h-4" fill="none" aria-hidden="true">
          <rect x="2.5" y="11" width="3.5" height="6.5" rx="0.75" fill="var(--text-muted)" />
          <rect x="8.25" y="7" width="3.5" height="10.5" rx="0.75" fill="var(--text-secondary)" />
          <rect x="14" y="2.5" width="3.5" height="15" rx="0.75" fill="var(--accent)" />
        </svg>
      </div>
      <div className="leading-tight">
        <div className="text-sm font-semibold tracking-tight text-[var(--text-primary)]">Placement Metrics</div>
        <div className="text-xs font-mono text-[var(--text-muted)] mt-0.5">{subLabel}</div>
      </div>
    </div>
  );
}

function FacultyAndTeamSection() {
  return (
    <div className="space-y-4">
      <SurfaceCard className="p-5 flex flex-col sm:flex-row items-start sm:items-center gap-5">
        <img
          src={FACULTY_MENTOR.photo}
          alt={FACULTY_MENTOR.name}
          className="w-20 h-20 object-cover rounded-xl border border-[var(--border-subtle)] shrink-0"
        />
        <div className="space-y-1 text-xs">
          <div className="font-medium text-[var(--accent-text)]">Faculty Mentor</div>
          <div className="text-base font-medium text-[var(--text-primary)]">{FACULTY_MENTOR.name}</div>
          <div className="font-mono text-[var(--text-muted)]">
            Faculty ID: {FACULTY_MENTOR.facultyId} · Dept: {FACULTY_MENTOR.department} · FA Class: {FACULTY_MENTOR.faClass}
          </div>
          <div className="text-[var(--text-secondary)]">
            Mail:{' '}
            <a href={`mailto:${FACULTY_MENTOR.email}`} className="text-[var(--accent-text)] hover:underline">
              {FACULTY_MENTOR.email}
            </a>{' '}
            · Mobile: <span className="font-mono tabular-nums">{FACULTY_MENTOR.mobile}</span>
          </div>
        </div>
      </SurfaceCard>

      <div className="grid sm:grid-cols-3 gap-4">
        {DEVELOPERS.map((dev: any) => (
          <SurfaceCard key={dev.name} className="p-5 flex flex-col justify-between space-y-3">
            <div>
              {dev.photo ? (
                <img
                  src={dev.photo}
                  alt={dev.name}
                  className="w-12 h-12 object-cover rounded-lg border border-[var(--border-subtle)] mb-3"
                />
              ) : (
                <div className="w-12 h-12 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] font-mono font-medium text-xs flex items-center justify-center mb-3">
                  {dev.initials}
                </div>
              )}
              <div className="text-sm font-medium text-[var(--text-primary)]">{dev.name}</div>
              <div className="text-xs font-medium text-[var(--accent-text)] mt-0.5">{dev.role}</div>
              <div className="text-xs font-mono text-[var(--text-muted)] mt-0.5">
                {dev.group}{dev.regNo ? ` · ${dev.regNo}` : ''}
              </div>
              {dev.email && (
                <a
                  href={`mailto:${dev.email}`}
                  className="block text-xs text-[var(--text-secondary)] hover:underline mt-0.5"
                >
                  {dev.email}
                </a>
              )}
              {dev.linkedin && (
                <a
                  href={dev.linkedin}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-block text-xs text-[var(--accent-text)] hover:underline mt-1"
                >
                  LinkedIn Profile
                </a>
              )}
              <p className="text-xs leading-relaxed text-[var(--text-secondary)] mt-2">{dev.bio}</p>
            </div>
            <div className="flex flex-wrap gap-1.5 pt-3 border-t border-[var(--border-subtle)]">
              {dev.skills.map((s: string) => (
                <span key={s} className="text-[11px] px-2 py-0.5 rounded bg-[var(--bg-subtle)] text-[var(--text-secondary)]">
                  {s}
                </span>
              ))}
            </div>
          </SurfaceCard>
        ))}
      </div>
    </div>
  );
}

function PlacementMetricsApp() {
  const [booting, setBooting] = useState(true);
  const [user, setUser] = useState<any>(null);
  const [themeMode, setThemeMode] = useState<'light' | 'dark'>('light');
  const [activeTab, setActiveTab] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const [authMode, setAuthMode] = useState<'login' | 'register' | 'forgot'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState('');
  const [showWelcomeAbout, setShowWelcomeAbout] = useState(false);
  const [regForm, setRegForm] = useState({
    registerNumber: '',
    fullName: '',
    facultyAdvisor: '',
    tenthPercent: '',
    twelfthPercent: '',
    sgpaSem1: '',
    sgpaSem2: '',
    githubUrl: '',
    leetcodeUrl: ''
  });

  const [mySubmission, setMySubmission] = useState<any>(null);
  const [students, setStudents] = useState<any[]>([]);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [selectedStudentDetail, setSelectedStudentDetail] = useState<any>(null);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', themeMode);
    if (themeMode === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [themeMode]);

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  };

  const loadWorkspaceData = async (sessionUser: any) => {
    if (!sessionUser) return;
    const isEval = sessionUser.isSuperAdmin || sessionUser.canViewSubmissions || sessionUser.evaluatorAssigned;
    const tasks: Promise<any>[] = [
      api.getNotifications().then((r) => setNotifications(r.notifications || [])).catch(() => {})
    ];
    if (isEval) {
      tasks.push(
        api.listStudents().then((r) => setStudents(r.students || [])).catch(() => {})
      );
    }
    tasks.push(
      api.getMySubmission().then((r) => setMySubmission(r.student || null)).catch(() => setMySubmission(null))
    );
    await Promise.all(tasks);
  };

  useEffect(() => {
    (async () => {
      try {
        const res = await api.getSession();
        if (res?.user) {
          setUser(res.user);
          const isEval = res.user.isSuperAdmin || res.user.canViewSubmissions || res.user.evaluatorAssigned;
          setActiveTab(isEval ? 'coord_dashboard' : 'dashboard');
          await loadWorkspaceData(res.user);
        }
      } catch {
        // Signed out
      } finally {
        setBooting(false);
      }
    })();
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    if (!email.trim().toLowerCase().endsWith('@srmist.edu.in')) {
      setAuthError('Please use your @srmist.edu.in college email address.');
      return;
    }
    setAuthBusy(true);
    try {
      if (authMode === 'forgot') {
        await api.forgotPassword(regForm.fullName, email, regForm.registerNumber);
        notify('Password reset request submitted for coordinator approval.');
        setAuthMode('login');
        return;
      }
      if (authMode === 'register') {
        await api.submitStudentData({
          registerNumber: regForm.registerNumber,
          fullName: regForm.fullName,
          email,
          facultyAdvisor: regForm.facultyAdvisor,
          tenthPercent: Number(regForm.tenthPercent),
          twelfthPercent: Number(regForm.twelfthPercent),
          sgpaSem1: Number(regForm.sgpaSem1),
          sgpaSem2: Number(regForm.sgpaSem2),
          githubUrl: regForm.githubUrl,
          leetcodeUrl: regForm.leetcodeUrl,
          password
        });
        const res = await api.login(email, password);
        setUser(res.user);
        setActiveTab('dashboard');
        await loadWorkspaceData(res.user);
        notify('Registration complete and signed in.');
        return;
      }
      const res = await api.login(email, password);
      setUser(res.user);
      const isEval = res.user.isSuperAdmin || res.user.canViewSubmissions || res.user.evaluatorAssigned;
      setActiveTab(isEval ? 'coord_dashboard' : 'dashboard');
      await loadWorkspaceData(res.user);
      notify(res.passwordClaimed ? 'Password claimed and signed in.' : `Signed in as ${res.user.fullName}.`);
    } catch (err: any) {
      setAuthError(err.message);
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSignOut = async () => {
    try {
      await api.logout();
    } catch {
      // ignore
    }
    setUser(null);
    setMySubmission(null);
    setStudents([]);
    setNotifications([]);
    setSelectedStudentDetail(null);
    setPassword('');
    notify('Signed out.');
  };

  const openStudentDetail = async (id: string) => {
    try {
      const res = await api.getStudent(id);
      setSelectedStudentDetail(res.student);
    } catch (err: any) {
      notify(err.message);
    }
  };

  const refreshAfterDetailUpdate = async (id?: string) => {
    await loadWorkspaceData(user);
    if (id) {
      const res = await api.getStudent(id);
      setSelectedStudentDetail(res.student);
    }
  };

  if (booting) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xs font-mono text-[var(--text-muted)]">Loading Placement Metrics...</div>
      </div>
    );
  }

  // ==========================================================================
  // LANDING & AUTH VIEW
  // ==========================================================================
  if (!user) {
    return (
      <div className="min-h-screen flex flex-col justify-between">
        <header className="h-14 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] sticky top-0 z-20">
          <div className="max-w-7xl mx-auto px-6 h-full flex items-center justify-between">
            <BrandLogo />
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setThemeMode(themeMode === 'light' ? 'dark' : 'light')}
                aria-label="Toggle color theme"
                className="pm-btn-secondary h-8 w-8 flex items-center justify-center"
              >
                {themeMode === 'light' ? <Moon className="w-4 h-4" strokeWidth={1.5} /> : <Sun className="w-4 h-4" strokeWidth={1.5} />}
              </button>
              <button
                type="button"
                onClick={() => setShowWelcomeAbout(true)}
                className="pm-btn-secondary h-8 px-3 text-xs"
              >
                About & Team
              </button>
            </div>
          </div>
        </header>

        <main className="max-w-7xl mx-auto w-full px-6 py-12 lg:py-16 grid lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-7 space-y-8">
            <div className="space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 text-xs font-medium border border-[var(--border-subtle)] bg-[var(--bg-surface)] rounded-md text-[var(--text-secondary)]">
                <span className="w-2 h-2 rounded-full bg-emerald-600" />
                SRM School of Computing · Section AD2 · 2026
              </div>
              <h1 className="text-3xl sm:text-4xl font-medium tracking-tight leading-[1.12] text-[var(--text-primary)]">
                Placement readiness and verification for Section AD2
              </h1>
              <p className="text-sm sm:text-base leading-relaxed max-w-xl text-[var(--text-secondary)]">
                Track the official 100-mark placement rubric, sync live GitHub and LeetCode metrics, and verify academic proofs in one institutional portal.
              </p>
            </div>

            <SurfaceCard className="p-5 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[var(--text-primary)]">Official AD2 100-Mark Rubric</span>
                <span className="text-xs font-mono text-[var(--text-muted)]">11 components</span>
              </div>
              <div className="grid sm:grid-cols-3 gap-3 text-xs">
                <div className="p-3 rounded-lg bg-[var(--bg-subtle)]">
                  <div className="text-[var(--text-muted)]">Academics & Coding</div>
                  <div className="text-xl font-mono font-medium mt-1">35 <span className="text-xs text-[var(--text-muted)]">marks</span></div>
                  <div className="text-[var(--text-muted)] mt-1">10th, 12th, CGPA, GitHub, LeetCode</div>
                </div>
                <div className="p-3 rounded-lg bg-[var(--bg-subtle)]">
                  <div className="text-[var(--text-muted)]">Projects & Internships</div>
                  <div className="text-xl font-mono font-medium mt-1">28 <span className="text-xs text-[var(--text-muted)]">marks</span></div>
                  <div className="text-[var(--text-muted)] mt-1">Internships, FSD, UROP/SERI</div>
                </div>
                <div className="p-3 rounded-lg bg-[var(--bg-subtle)]">
                  <div className="text-[var(--text-muted)]">Certs & Assessments</div>
                  <div className="text-xl font-mono font-medium mt-1">37 <span className="text-xs text-[var(--text-muted)]">marks</span></div>
                  <div className="text-[var(--text-muted)] mt-1">Global certs, Hackathons, SHL, IEEE</div>
                </div>
              </div>
            </SurfaceCard>

            <div className="grid sm:grid-cols-3 gap-4 text-xs">
              {[
                { title: 'Student Portal', desc: 'Personal score breakdown, live GitHub & LeetCode stats, and document uploads' },
                { title: 'Coordinator Desk', desc: 'Verification queue, rubric scoring, reminder emails, and XLSX exports' },
                { title: 'Governance Console', desc: 'Section-scoped coordinator roles, reset approvals, and backups' }
              ].map((item) => (
                <div key={item.title} className="space-y-1">
                  <div className="font-medium text-sm text-[var(--text-primary)]">{item.title}</div>
                  <div className="text-[var(--text-muted)] leading-relaxed">{item.desc}</div>
                </div>
              ))}
            </div>
          </div>

          <SurfaceCard className="lg:col-span-5 p-6">
            <div className="grid grid-cols-3 gap-1 p-1 rounded-lg bg-[var(--bg-subtle)] mb-6 text-xs">
              {[
                { id: 'login', label: 'Sign in' },
                { id: 'register', label: 'Register' },
                { id: 'forgot', label: 'Reset' }
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => { setAuthError(''); setAuthMode(tab.id as any); }}
                  className={`h-8 rounded-md font-medium ui-transition ${
                    authMode === tab.id
                      ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm'
                      : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="mb-5">
              <h2 className="text-base font-medium tracking-tight">
                {authMode === 'login'
                  ? 'Sign in to your portal'
                  : authMode === 'register'
                  ? 'First-time student registration'
                  : 'Request password reset'}
              </h2>
              <p className="text-xs mt-1 text-[var(--text-muted)]">
                {authMode === 'login'
                  ? 'Use your registered @srmist.edu.in email and password'
                  : authMode === 'register'
                  ? 'Submit your academic details and create your password'
                  : 'Submit a reset request for coordinator approval'}
              </p>
            </div>

            {authError && (
              <div className="mb-4 px-3 py-2.5 text-xs border border-red-500/35 bg-red-500/10 text-red-700 dark:text-red-400 rounded-lg">
                {authError}
              </div>
            )}

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-medium mb-1.5 text-[var(--text-secondary)]">
                  College email (@srmist.edu.in)
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@srmist.edu.in"
                  className="pm-input w-full h-10 px-3 text-sm"
                />
              </div>

              {(authMode === 'forgot' || authMode === 'register') && (
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <label className="block font-medium mb-1 text-[var(--text-secondary)]">Register number</label>
                    <input
                      required
                      value={regForm.registerNumber}
                      onChange={(e) => setRegForm({ ...regForm, registerNumber: e.target.value })}
                      placeholder="RA2511026010905"
                      className="pm-input w-full h-9 px-3 font-mono"
                    />
                  </div>
                  <div>
                    <label className="block font-medium mb-1 text-[var(--text-secondary)]">Full name</label>
                    <input
                      required
                      value={regForm.fullName}
                      onChange={(e) => setRegForm({ ...regForm, fullName: e.target.value })}
                      placeholder="Full name"
                      className="pm-input w-full h-9 px-3"
                    />
                  </div>
                </div>
              )}

              {authMode === 'register' && (
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <label className="block font-medium mb-1 text-[var(--text-secondary)]">10th %</label>
                    <input
                      type="number"
                      step="0.01"
                      required
                      value={regForm.tenthPercent}
                      onChange={(e) => setRegForm({ ...regForm, tenthPercent: e.target.value })}
                      className="pm-input w-full h-9 px-3 font-mono"
                    />
                  </div>
                  <div>
                    <label className="block font-medium mb-1 text-[var(--text-secondary)]">12th %</label>
                    <input
                      type="number"
                      step="0.01"
                      required
                      value={regForm.twelfthPercent}
                      onChange={(e) => setRegForm({ ...regForm, twelfthPercent: e.target.value })}
                      className="pm-input w-full h-9 px-3 font-mono"
                    />
                  </div>
                  <div>
                    <label className="block font-medium mb-1 text-[var(--text-secondary)]">Sem 1 SGPA</label>
                    <input
                      type="number"
                      step="0.01"
                      required
                      value={regForm.sgpaSem1}
                      onChange={(e) => setRegForm({ ...regForm, sgpaSem1: e.target.value })}
                      className="pm-input w-full h-9 px-3 font-mono"
                    />
                  </div>
                  <div>
                    <label className="block font-medium mb-1 text-[var(--text-secondary)]">Sem 2 SGPA</label>
                    <input
                      type="number"
                      step="0.01"
                      required
                      value={regForm.sgpaSem2}
                      onChange={(e) => setRegForm({ ...regForm, sgpaSem2: e.target.value })}
                      className="pm-input w-full h-9 px-3 font-mono"
                    />
                  </div>
                  <div className="col-span-2">
                    <label className="block font-medium mb-1 text-[var(--text-secondary)]">GitHub URL (optional)</label>
                    <input
                      type="url"
                      value={regForm.githubUrl}
                      onChange={(e) => setRegForm({ ...regForm, githubUrl: e.target.value })}
                      placeholder="https://github.com/username"
                      className="pm-input w-full h-9 px-3"
                    />
                  </div>
                  <div className="col-span-2">
                    <label className="block font-medium mb-1 text-[var(--text-secondary)]">LeetCode URL (optional)</label>
                    <input
                      type="url"
                      value={regForm.leetcodeUrl}
                      onChange={(e) => setRegForm({ ...regForm, leetcodeUrl: e.target.value })}
                      placeholder="https://leetcode.com/u/username"
                      className="pm-input w-full h-9 px-3"
                    />
                  </div>
                </div>
              )}

              {authMode !== 'forgot' && (
                <div>
                  <label className="block text-xs font-medium mb-1.5 text-[var(--text-secondary)]">Password</label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="pm-input w-full h-10 px-3 pr-10 text-sm"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-3 top-3 text-[var(--text-muted)]"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" strokeWidth={1.5} /> : <Eye className="w-4 h-4" strokeWidth={1.5} />}
                    </button>
                  </div>
                </div>
              )}

              <button type="submit" disabled={authBusy} className="pm-btn-primary w-full h-10 text-sm disabled:opacity-50">
                {authBusy
                  ? 'Please wait...'
                  : authMode === 'login'
                  ? 'Sign in'
                  : authMode === 'register'
                  ? 'Register & submit profile'
                  : 'Submit reset request'}
              </button>
            </form>
          </SurfaceCard>
        </main>

        <footer className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] py-4">
          <div className="max-w-7xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
            <div className="font-medium text-[var(--text-secondary)]">© 2026 Placement Metrics · Section AD2</div>
            <div className="flex flex-wrap items-center gap-4 text-[var(--text-muted)]">
              <button type="button" onClick={() => setShowWelcomeAbout(true)} className="hover:underline">Faculty Mentor</button>
              <button type="button" onClick={() => setShowWelcomeAbout(true)} className="hover:underline">Developers</button>
            </div>
          </div>
        </footer>

        {showWelcomeAbout && (
          <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-[2px] flex items-center justify-center p-4">
            <SurfaceCard className="max-w-3xl w-full max-h-[88vh] overflow-y-auto p-6 space-y-6">
              <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-4">
                <div>
                  <h3 className="text-base font-medium">About Placement Metrics</h3>
                  <p className="text-xs text-[var(--text-muted)]">SRM School of Computing · Section AD2</p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowWelcomeAbout(false)}
                  aria-label="Close about modal"
                  className="pm-btn-secondary h-8 w-8 flex items-center justify-center"
                >
                  <X className="w-4 h-4" strokeWidth={1.5} />
                </button>
              </div>
              <FacultyAndTeamSection />
            </SurfaceCard>
          </div>
        )}

        {toast && (
          <div className="fixed bottom-4 right-4 z-50 px-4 py-2.5 text-xs font-medium bg-[#0f172a] text-white border border-white/15 rounded-lg flex items-center gap-2 shadow-lg">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" strokeWidth={1.5} />
            {toast}
          </div>
        )}
      </div>
    );
  }

  // ==========================================================================
  // AUTHENTICATED SHELL
  // ==========================================================================
  const isEvaluator = user.isSuperAdmin || user.canViewSubmissions || user.evaluatorAssigned;
  const unreadCount = notifications.filter((n) => !n.readAt).length;

  const navItems: { id: string; label: string; icon: any; badge?: number }[] = [
    ...(isEvaluator
      ? [
          { id: 'coord_dashboard', label: 'Coordinator Desk', icon: LayoutDashboard },
          { id: 'coord_students', label: 'Student Roster', icon: Users },
          { id: 'coord_verify', label: 'Verification Queue', icon: FileCheck },
          { id: 'coord_missing', label: 'Missing Docs & Email', icon: Mail }
        ]
      : []),
    ...(user.isSuperAdmin
      ? [
          { id: 'admin_coordinators', label: 'Coordinators', icon: Shield },
          { id: 'admin_forgot', label: 'Password Resets', icon: KeyRound },
          { id: 'admin_settings', label: 'Governance & Backups', icon: Settings }
        ]
      : []),
    ...(mySubmission
      ? [
          { id: 'dashboard', label: 'My Overview', icon: LayoutDashboard },
          { id: 'profile', label: 'My Profile', icon: User },
          { id: 'coding', label: 'Coding Profiles', icon: Code2 },
          { id: 'projects', label: 'Projects & Links', icon: Briefcase },
          { id: 'documents', label: 'Documents', icon: FileText }
        ]
      : []),
    { id: 'rubric', label: 'Matrix Rules', icon: FileCheck },
    { id: 'notifications', label: 'Notifications', icon: Bell, badge: unreadCount }
  ];

  const roleLabel = user.isSuperAdmin ? 'Super Admin' : isEvaluator ? 'Coordinator' : 'Student';
  const activeNavLabel = activeTab === 'about' ? 'About & Team' : navItems.find((n) => n.id === activeTab)?.label || 'Overview';

  const renderPage = () => {
    switch (activeTab) {
      case 'coord_dashboard':
        return (
          <CoordinatorDashboardView
            students={students}
            onRefresh={() => loadWorkspaceData(user)}
            onSelectStudent={openStudentDetail}
            notify={notify}
          />
        );
      case 'coord_students':
        return (
          <CoordinatorStudentsView
            students={students}
            onSelectStudent={openStudentDetail}
            onRefresh={() => loadWorkspaceData(user)}
            notify={notify}
          />
        );
      case 'coord_verify':
        return (
          <CoordinatorVerifyQueueView
            students={students}
            onRefresh={() => loadWorkspaceData(user)}
            notify={notify}
          />
        );
      case 'coord_missing':
        return <CoordinatorMissingDocsView students={students} notify={notify} />;
      case 'admin_coordinators':
        return <AdminCoordinatorsView notify={notify} />;
      case 'admin_forgot':
        return <AdminForgotRequestsView notify={notify} />;
      case 'admin_settings':
        return <AdminSettingsArchivesView notify={notify} />;
      case 'dashboard':
        return mySubmission ? (
          <StudentDashboardView
            student={mySubmission}
            totalStudents={students.length}
            notifications={notifications}
            setActiveTab={setActiveTab}
          />
        ) : null;
      case 'profile':
        return mySubmission ? (
          <StudentProfileView
            student={mySubmission}
            onUpdated={() => loadWorkspaceData(user)}
            notify={notify}
          />
        ) : null;
      case 'coding':
        return mySubmission ? <StudentCodingView student={mySubmission} /> : null;
      case 'projects':
        return mySubmission ? (
          <StudentProjectsView
            student={mySubmission}
            onUpdated={() => loadWorkspaceData(user)}
            notify={notify}
          />
        ) : null;
      case 'documents':
        return mySubmission ? (
          <StudentDocumentsView
            student={mySubmission}
            onUpdated={() => loadWorkspaceData(user)}
            notify={notify}
          />
        ) : null;
      case 'rubric':
        return <RubricRulesView />;
      case 'notifications':
        return (
          <NotificationsView
            notifications={notifications}
            onUpdated={() => loadWorkspaceData(user)}
            notify={notify}
          />
        );
      case 'about':
        return (
          <div className="space-y-6">
            <div>
              <h1 className="text-2xl font-medium tracking-tight">About Placement Metrics</h1>
              <p className="text-xs mt-1 text-[var(--text-muted)]">SRM Institute of Science and Technology · Section AD2</p>
            </div>
            <FacultyAndTeamSection />
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen flex relative">
      {sidebarOpen && <div onClick={() => setSidebarOpen(false)} className="fixed inset-0 bg-black/40 z-30 lg:hidden" />}

      <aside
        className={`fixed lg:sticky top-0 left-0 z-40 h-screen w-64 border-r border-[var(--border-subtle)] bg-[var(--bg-surface)] flex flex-col justify-between transition-transform duration-150 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="p-4 overflow-y-auto">
          <div className="flex items-center justify-between pb-4 mb-4 border-b border-[var(--border-subtle)]">
            <BrandLogo subLabel={user.registerNumber || roleLabel} />
            <button type="button" onClick={() => setSidebarOpen(false)} className="lg:hidden">
              <X className="w-4 h-4" strokeWidth={1.5} />
            </button>
          </div>
          <nav className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(item.id);
                    setSidebarOpen(false);
                  }}
                  className={`w-full h-9 flex items-center justify-between px-3 text-sm font-medium rounded-lg ui-transition ${
                    active
                      ? 'bg-[var(--accent-subtle)] text-[var(--accent-text)]'
                      : 'text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]'
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <Icon className="w-4 h-4" strokeWidth={1.5} />
                    {item.label}
                  </span>
                  {item.badge && item.badge > 0 ? (
                    <span className="text-xs font-mono tabular-nums text-[var(--accent-text)]">{item.badge}</span>
                  ) : null}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-4 border-t border-[var(--border-subtle)] space-y-1">
          <button
            type="button"
            onClick={() => {
              setActiveTab('about');
              setSidebarOpen(false);
            }}
            className={`w-full h-9 flex items-center gap-3 px-3 text-sm font-medium rounded-lg ui-transition ${
              activeTab === 'about'
                ? 'bg-[var(--accent-subtle)] text-[var(--accent-text)]'
                : 'text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]'
            }`}
          >
            <Info className="w-4 h-4" strokeWidth={1.5} /> About & Team
          </button>
          <button
            type="button"
            onClick={handleSignOut}
            className="w-full h-9 flex items-center gap-3 px-3 text-sm font-medium rounded-lg ui-transition text-[var(--text-muted)] hover:bg-[var(--bg-subtle)]"
          >
            <LogOut className="w-4 h-4" strokeWidth={1.5} /> Sign out
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0 relative z-10">
        <header className="sticky top-0 z-20 h-14 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button type="button" onClick={() => setSidebarOpen(true)} className="lg:hidden pm-btn-secondary h-8 w-8 flex items-center justify-center">
              <Menu className="w-4 h-4" strokeWidth={1.5} />
            </button>
            <div className="flex items-center gap-2 text-xs truncate">
              <span className="font-medium text-[var(--accent-text)]">{roleLabel}</span>
              <ChevronRight className="w-4 h-4 text-[var(--text-muted)]" strokeWidth={1.5} />
              <span className="font-medium truncate">{activeNavLabel}</span>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <span className="hidden sm:inline-flex items-center gap-2 h-8 px-3 text-xs font-medium border border-[var(--border-subtle)] bg-[var(--bg-subtle)] rounded-lg text-[var(--text-secondary)]">
              <Lock className="w-3.5 h-3.5" strokeWidth={1.5} /> {user.fullName}
            </span>

            <button
              type="button"
              onClick={() => setThemeMode(themeMode === 'light' ? 'dark' : 'light')}
              aria-label="Toggle color theme"
              className="pm-btn-secondary h-8 w-8 flex items-center justify-center"
            >
              {themeMode === 'light' ? <Moon className="w-4 h-4" strokeWidth={1.5} /> : <Sun className="w-4 h-4" strokeWidth={1.5} />}
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('notifications')}
              aria-label="Notifications"
              className="relative pm-btn-secondary h-8 w-8 flex items-center justify-center"
            >
              <Bell className="w-4 h-4" strokeWidth={1.5} />
              {unreadCount > 0 && <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-[var(--accent)]" />}
            </button>
          </div>
        </header>

        <main className="flex-1 p-6 max-w-7xl w-full mx-auto">
          {renderPage()}
        </main>
      </div>

      {selectedStudentDetail && (
        <StudentDetailModal
          student={selectedStudentDetail}
          user={user}
          onClose={() => setSelectedStudentDetail(null)}
          onRefresh={refreshAfterDetailUpdate}
          notify={notify}
        />
      )}

      {toast && (
        <div className="fixed bottom-4 right-4 z-50 px-4 py-2.5 text-xs font-medium bg-[#0f172a] text-white border border-white/15 rounded-lg flex items-center gap-2 shadow-lg">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" strokeWidth={1.5} />
          {toast}
        </div>
      )}
    </div>
  );
}

export default function HomePage() {
  return (
    <ErrorBoundary>
      <PlacementMetricsApp />
    </ErrorBoundary>
  );
}
