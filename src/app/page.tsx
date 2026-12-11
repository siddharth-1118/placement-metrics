"use client";

import React, { useState, useEffect, Component } from 'react';
import {
  LayoutDashboard, User, Briefcase, FileText, Bell, Palette,
  Settings, LogOut, Menu, X, Mail, Shield, Users, Info,
  Eye, EyeOff, FileCheck, ChevronRight, Check, Lock, KeyRound, Code2, CheckCircle2
} from 'lucide-react';
import { api } from '@/lib/api-client';
import {
  StudentDashboardView,
  StudentProfileView,
  StudentCodingView,
  StudentProjectsView,
  StudentDocumentsView,
  NotificationsView,
  RubricRulesView,
  type ThemeConfig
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

const THEMES: Record<string, ThemeConfig> = {
  normal: {
    id: 'normal',
    name: 'Slate',
    category: 'Light',
    subtitle: 'Cool slate neutral ramp with cobalt accent',
    isDark: false,
    canvas: 'bg-[#F5F7FA]',
    surface: 'bg-white',
    subtle: 'bg-[#ECEFF4]',
    hoverRow: 'hover:bg-[#F5F7FA]',
    border: 'border-[#111827]/10',
    textPrimary: 'text-[#111827]',
    textSecondary: 'text-[#4B5565]',
    textMuted: 'text-[#6B7487]',
    btnPrimary: 'bg-[#111827] hover:bg-[#1F2937] text-white',
    btnAccent: 'bg-[#1D4ED8] hover:bg-[#1E40AF] text-white',
    accentText: 'text-[#1D4ED8]',
    activeNav: 'bg-[#ECEFF4] text-[#111827] border-[#111827]/12',
    radius: 'rounded-lg',
    cardRadius: 'rounded-xl',
    strokePrimary: '#1D4ED8',
    strokeSecondary: '#94A3B8',
    swatches: ['#F5F7FA', '#FFFFFF', '#1D4ED8', '#111827']
  },
  light: {
    id: 'light',
    name: 'Paper',
    category: 'Light',
    subtitle: 'High-clarity white surface with graphite ink',
    isDark: false,
    canvas: 'bg-[#FAFAFA]',
    surface: 'bg-white',
    subtle: 'bg-[#F4F4F5]',
    hoverRow: 'hover:bg-[#F4F4F5]/70',
    border: 'border-[#171717]/10',
    textPrimary: 'text-[#171717]',
    textSecondary: 'text-[#525252]',
    textMuted: 'text-[#737373]',
    btnPrimary: 'bg-[#171717] hover:bg-[#262626] text-white',
    btnAccent: 'bg-[#1D4ED8] hover:bg-[#1E40AF] text-white',
    accentText: 'text-[#1D4ED8]',
    activeNav: 'bg-[#F4F4F5] text-[#171717] border-[#171717]/12',
    radius: 'rounded-lg',
    cardRadius: 'rounded-xl',
    strokePrimary: '#1D4ED8',
    strokeSecondary: '#A1A1AA',
    swatches: ['#FAFAFA', '#FFFFFF', '#1D4ED8', '#171717']
  },
  dark: {
    id: 'dark',
    name: 'Graphite',
    category: 'Dark',
    subtitle: 'Low-glare graphite ramp with cobalt accent',
    isDark: true,
    canvas: 'bg-[#141415]',
    surface: 'bg-[#19191B]',
    subtle: 'bg-[#232325]',
    hoverRow: 'hover:bg-[#232325]',
    border: 'border-[#EDEDED]/10',
    textPrimary: 'text-[#EDEDED]',
    textSecondary: 'text-[#A1A1A6]',
    textMuted: 'text-[#85858B]',
    btnPrimary: 'bg-[#EDEDED] hover:bg-[#D4D4D8] text-[#141415]',
    btnAccent: 'bg-[#3B82F6] hover:bg-[#2563EB] text-white',
    accentText: 'text-[#60A5FA]',
    activeNav: 'bg-[#232325] text-[#EDEDED] border-[#EDEDED]/12',
    radius: 'rounded-lg',
    cardRadius: 'rounded-xl',
    strokePrimary: '#3B82F6',
    strokeSecondary: '#52525B',
    swatches: ['#141415', '#19191B', '#3B82F6', '#EDEDED']
  }
};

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
    bio: 'Built the Next.js API backend, Prisma & Supabase PostgreSQL database, 11-component AD2 scoring engine, GitHub & LeetCode scrapers, Nodemailer email outreach, XLSX exporters, and Vercel deployment.',
    skills: ['Next.js API', 'PostgreSQL', 'Prisma', 'Scrapers', 'TypeScript']
  },
  {
    name: 'Malik Mohmmad Ausaib',
    initials: 'MA',
    role: 'Frontend',
    group: 'II Year · Section AO1',
    bio: 'Built the React & Next.js frontend views, interactive student and coordinator workflows, and client state integration.',
    skills: ['React', 'Next.js', 'TypeScript', 'Client Workflows']
  },
  {
    name: 'Y Harshitha',
    initials: 'YH',
    role: 'UI Design',
    group: 'II Year · Section AO1',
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
        <div className="min-h-screen flex items-center justify-center p-6 bg-[#F5F7FA] text-[#111827]">
          <div className="max-w-md w-full p-6 bg-white border border-[#111827]/10 rounded-xl space-y-3">
            <h2 className="text-base font-medium">Something went wrong</h2>
            <p className="text-xs text-[#6B7487]">{this.state.error?.message || 'Unexpected application error'}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="h-9 px-4 text-xs font-medium bg-[#111827] text-white rounded-lg"
            >
              Reload page
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function BrandLogo({ theme, subLabel = 'II Year · Section AD2' }: { theme: ThemeConfig; subLabel?: string }) {
  return (
    <div className="flex items-center gap-3 select-none">
      <div className={`w-8 h-8 ${theme.radius} flex items-center justify-center border ${theme.border} ${theme.subtle}`}>
        <svg viewBox="0 0 20 20" className="w-4 h-4" fill="none">
          <rect x="2.5" y="11" width="3.5" height="6.5" rx="0.75" fill={theme.strokeSecondary} />
          <rect x="8.25" y="7" width="3.5" height="10.5" rx="0.75" fill={theme.strokeSecondary} />
          <rect x="14" y="2.5" width="3.5" height="15" rx="0.75" fill={theme.strokePrimary} />
        </svg>
      </div>
      <div className="leading-tight">
        <div className={`text-base font-semibold tracking-tight leading-none ${theme.textPrimary}`}>Placement Metrics</div>
        <div className={`text-xs font-mono mt-1 ${theme.textMuted}`}>{subLabel}</div>
      </div>
    </div>
  );
}

function Card({ theme, className = '', children }: { theme: ThemeConfig; className?: string; children: React.ReactNode }) {
  return (
    <div className={`border ${theme.border} ${theme.surface} ${theme.cardRadius || theme.radius} ${theme.isDark ? '' : 'shadow-[0_1px_2px_rgba(0,0,0,0.04)]'} ${className}`}>
      {children}
    </div>
  );
}

function PlacementMetricsApp() {
  const [booting, setBooting] = useState(true);
  const [user, setUser] = useState<any>(null);
  const [themeId, setThemeId] = useState('normal');
  const [activeTab, setActiveTab] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const [authMode, setAuthMode] = useState<'login' | 'register' | 'forgot'>('login');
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
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState('');
  const [showWelcomeAbout, setShowWelcomeAbout] = useState(false);

  const [mySubmission, setMySubmission] = useState<any>(null);
  const [students, setStudents] = useState<any[]>([]);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [selectedStudentDetail, setSelectedStudentDetail] = useState<any>(null);

  const theme = THEMES[themeId] || THEMES.normal;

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
      <div className={`min-h-screen flex items-center justify-center ${theme.canvas} ${theme.textPrimary}`}>
        <div className="text-xs font-mono">Loading Placement Metrics...</div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className={`min-h-screen flex flex-col justify-between relative ${theme.canvas} ${theme.textPrimary}`}>
        <header className={`relative z-10 h-14 border-b ${theme.border} ${theme.surface}`}>
          <div className="max-w-7xl mx-auto px-6 h-full flex items-center justify-between">
            <BrandLogo theme={theme} />
            <div className="flex items-center gap-3">
              <select
                aria-label="Theme"
                value={themeId}
                onChange={(e) => setThemeId(e.target.value)}
                className={`h-8 text-xs font-medium px-3 border ${theme.border} ${theme.surface} ${theme.radius} ui-transition focus:outline-none`}
              >
                {Object.values(THEMES).map((t) => (
                  <option key={t.id} value={t.id}>{t.name}</option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => setShowWelcomeAbout(true)}
                className={`h-8 text-xs font-medium px-3 border ${theme.border} ${theme.subtle} ${theme.radius} ui-transition`}
              >
                About Placement Metrics
              </button>
            </div>
          </div>
        </header>

        <main className="relative z-10 max-w-7xl mx-auto w-full px-6 py-12 lg:py-20 grid lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className={`inline-flex items-center gap-2 px-3 py-1 text-xs font-medium border ${theme.border} ${theme.surface} rounded-md ${theme.textSecondary}`}>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
              II Year · Section AD2 · Academic Year 2026
            </div>
            <h1 className="text-3xl sm:text-4xl font-medium tracking-tight leading-[1.12]">
              Placement readiness and document verification for Section AD2
            </h1>
            <p className={`text-sm sm:text-base leading-relaxed max-w-xl ${theme.textSecondary}`}>
              Sign in with your college email and password to open your Student Portal, Coordinator Verification Desk, or Governance Console.
            </p>

            <div className={`grid sm:grid-cols-2 gap-4 pt-4 border-t ${theme.border}`}>
              {[
                { title: 'Student Portal', desc: '11-component placement score, live GitHub & LeetCode metrics, projects, and document uploads' },
                { title: 'Coordinator Desk', desc: 'Document verification queue, rubric scoring, live rescrape, reminder emails, and XLSX exports' },
                { title: 'Governance Console', desc: 'Section-scoped coordinator permissions, password reset approvals, and database backups' },
                { title: 'Role-Scoped Sessions', desc: 'Authenticated HTTP-only sessions backed by the institutional placement database' }
              ].map((item) => (
                <div key={item.title} className="pt-2">
                  <div className="text-sm font-medium">{item.title}</div>
                  <div className={`text-xs mt-1 leading-relaxed ${theme.textMuted}`}>{item.desc}</div>
                </div>
              ))}
            </div>

            <div className="flex items-center gap-4 pt-2 text-xs font-medium">
              <button type="button" onClick={() => setShowWelcomeAbout(true)} className={`${theme.accentText} hover:underline flex items-center gap-1`}>
                About Placement Metrics <ChevronRight className="w-4 h-4" strokeWidth={1.5} />
              </button>
            </div>
          </div>

          <Card theme={theme} className="lg:col-span-5 p-6">
            <div className="mb-6">
              <h2 className="text-base font-medium tracking-tight">
                {authMode === 'login'
                  ? 'Sign in'
                  : authMode === 'register'
                  ? 'First-time student registration'
                  : 'Request password reset'}
              </h2>
              <p className={`text-xs mt-1 ${theme.textMuted}`}>
                {authMode === 'login'
                  ? 'Enter your registered SRM email and password'
                  : authMode === 'register'
                  ? 'Submit your academic details and create your portal password'
                  : 'Submit a reset request for coordinator approval'}
              </p>
            </div>

            {authError && (
              <div className="mb-4 px-3 py-2 text-xs border border-red-500/40 bg-red-500/10 text-red-600 rounded-lg">
                {authError}
              </div>
            )}

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className={`block text-xs font-medium mb-2 ${theme.textSecondary}`}>
                  College email
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@srmist.edu.in"
                  className={`w-full h-10 px-3 text-sm border ${theme.border} ${theme.surface} ${theme.radius} focus:outline-none focus:ring-2 focus:ring-blue-600/30`}
                />
              </div>

              {authMode === 'forgot' && (
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <label className={`block font-medium mb-1 ${theme.textSecondary}`}>Register number</label>
                    <input
                      required
                      value={regForm.registerNumber}
                      onChange={(e) => setRegForm({ ...regForm, registerNumber: e.target.value })}
                      placeholder="RA2511026010905"
                      className={`w-full h-9 px-3 font-mono border ${theme.border} ${theme.surface} ${theme.radius}`}
                    />
                  </div>
                  <div>
                    <label className={`block font-medium mb-1 ${theme.textSecondary}`}>Full name</label>
                    <input
                      required
                      value={regForm.fullName}
                      onChange={(e) => setRegForm({ ...regForm, fullName: e.target.value })}
                      placeholder="Full name"
                      className={`w-full h-9 px-3 border ${theme.border} ${theme.surface} ${theme.radius}`}
                    />
                  </div>
                </div>
              )}

              {authMode === 'register' && (
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <label className={`block font-medium mb-1 ${theme.textSecondary}`}>Register number</label>
                    <input
                      required
                      value={regForm.registerNumber}
                      onChange={(e) => setRegForm({ ...regForm, registerNumber: e.target.value })}
                      placeholder="RA2511026010905"
                      className={`w-full h-9 px-3 font-mono border ${theme.border} ${theme.surface} ${theme.radius}`}
                    />
                  </div>
                  <div>
                    <label className={`block font-medium mb-1 ${theme.textSecondary}`}>Full name</label>
                    <input
                      required
                      value={regForm.fullName}
                      onChange={(e) => setRegForm({ ...regForm, fullName: e.target.value })}
                      placeholder="Full name"
                      className={`w-full h-9 px-3 border ${theme.border} ${theme.surface} ${theme.radius}`}
                    />
                  </div>
                  <div>
                    <label className={`block font-medium mb-1 ${theme.textSecondary}`}>10th %</label>
                    <input
                      type="number"
                      step="0.01"
                      required
                      value={regForm.tenthPercent}
                      onChange={(e) => setRegForm({ ...regForm, tenthPercent: e.target.value })}
                      className={`w-full h-9 px-3 font-mono border ${theme.border} ${theme.surface} ${theme.radius}`}
                    />
                  </div>
                  <div>
                    <label className={`block font-medium mb-1 ${theme.textSecondary}`}>12th %</label>
                    <input
                      type="number"
                      step="0.01"
                      required
                      value={regForm.twelfthPercent}
                      onChange={(e) => setRegForm({ ...regForm, twelfthPercent: e.target.value })}
                      className={`w-full h-9 px-3 font-mono border ${theme.border} ${theme.surface} ${theme.radius}`}
                    />
                  </div>
                  <div>
                    <label className={`block font-medium mb-1 ${theme.textSecondary}`}>Sem 1 SGPA</label>
                    <input
                      type="number"
                      step="0.01"
                      required
                      value={regForm.sgpaSem1}
                      onChange={(e) => setRegForm({ ...regForm, sgpaSem1: e.target.value })}
                      className={`w-full h-9 px-3 font-mono border ${theme.border} ${theme.surface} ${theme.radius}`}
                    />
                  </div>
                  <div>
                    <label className={`block font-medium mb-1 ${theme.textSecondary}`}>Sem 2 SGPA</label>
                    <input
                      type="number"
                      step="0.01"
                      required
                      value={regForm.sgpaSem2}
                      onChange={(e) => setRegForm({ ...regForm, sgpaSem2: e.target.value })}
                      className={`w-full h-9 px-3 font-mono border ${theme.border} ${theme.surface} ${theme.radius}`}
                    />
                  </div>
                  <div className="col-span-2">
                    <label className={`block font-medium mb-1 ${theme.textSecondary}`}>GitHub URL (optional)</label>
                    <input
                      type="url"
                      value={regForm.githubUrl}
                      onChange={(e) => setRegForm({ ...regForm, githubUrl: e.target.value })}
                      placeholder="https://github.com/username"
                      className={`w-full h-9 px-3 border ${theme.border} ${theme.surface} ${theme.radius}`}
                    />
                  </div>
                  <div className="col-span-2">
                    <label className={`block font-medium mb-1 ${theme.textSecondary}`}>LeetCode URL (optional)</label>
                    <input
                      type="url"
                      value={regForm.leetcodeUrl}
                      onChange={(e) => setRegForm({ ...regForm, leetcodeUrl: e.target.value })}
                      placeholder="https://leetcode.com/u/username"
                      className={`w-full h-9 px-3 border ${theme.border} ${theme.surface} ${theme.radius}`}
                    />
                  </div>
                </div>
              )}

              {authMode !== 'forgot' && (
                <div>
                  <label className={`block text-xs font-medium mb-2 ${theme.textSecondary}`}>
                    Password
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className={`w-full h-10 px-3 pr-10 text-sm border ${theme.border} ${theme.surface} ${theme.radius} focus:outline-none focus:ring-2 focus:ring-blue-600/30`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className={`absolute right-3 top-3 ${theme.textMuted}`}
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" strokeWidth={1.5} /> : <Eye className="w-4 h-4" strokeWidth={1.5} />}
                    </button>
                  </div>
                </div>
              )}

              {authMode === 'login' && (
                <div className="flex items-center justify-end text-xs">
                  <button type="button" onClick={() => setAuthMode('forgot')} className={`font-medium ${theme.accentText} hover:underline`}>
                    Forgot password?
                  </button>
                </div>
              )}

              <button
                type="submit"
                disabled={authBusy}
                className={`w-full h-10 text-sm font-medium ${theme.radius} ${theme.btnPrimary} ui-transition active:scale-[0.98] disabled:opacity-50`}
              >
                {authBusy
                  ? 'Please wait...'
                  : authMode === 'login'
                  ? 'Sign in'
                  : authMode === 'register'
                  ? 'Register & submit profile'
                  : 'Submit reset request'}
              </button>
            </form>

            <div className={`mt-4 pt-3 border-t ${theme.border} text-center text-xs ${theme.textMuted}`}>
              {authMode === 'login' ? (
                <>
                  New student?{' '}
                  <button
                    type="button"
                    onClick={() => { setAuthError(''); setAuthMode('register'); }}
                    className={`font-medium ${theme.accentText} hover:underline`}
                  >
                    First-time registration
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => { setAuthError(''); setAuthMode('login'); }}
                  className={`font-medium ${theme.accentText} hover:underline`}
                >
                  Return to sign in
                </button>
              )}
            </div>
          </Card>
        </main>

        <footer className={`relative z-10 border-t ${theme.border} ${theme.surface} py-4`}>
          <div className="max-w-7xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
            <div className={`font-medium ${theme.textSecondary}`}>© 2026 Placement Metrics</div>
            <div className={`flex flex-wrap items-center gap-4 ${theme.textMuted}`}>
              <button type="button" onClick={() => setShowWelcomeAbout(true)} className="hover:underline">About Us</button>
              <button type="button" onClick={() => setShowWelcomeAbout(true)} className="hover:underline">Developers</button>
            </div>
          </div>
        </footer>

        {showWelcomeAbout && (
          <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
            <Card theme={theme} className="max-w-3xl w-full max-h-[85vh] overflow-y-auto p-6 space-y-6">
              <div className="flex items-center justify-between border-b border-inherit pb-4">
                <div>
                  <h3 className="text-base font-medium">About Placement Metrics</h3>
                  <p className={`text-xs ${theme.textMuted}`}>SRM School of Computing · Section AD2</p>
                </div>
                <button type="button" onClick={() => setShowWelcomeAbout(false)} className={`p-1.5 border ${theme.border} ${theme.radius}`}>
                  <X className="w-4 h-4" strokeWidth={1.5} />
                </button>
              </div>
              <div className={`p-4 border ${theme.border} ${theme.subtle} ${theme.radius} flex flex-col sm:flex-row items-start sm:items-center gap-4`}>
                <img
                  src={FACULTY_MENTOR.photo}
                  alt={FACULTY_MENTOR.name}
                  className={`w-20 h-20 object-cover border ${theme.border} ${theme.radius} shrink-0`}
                />
                <div className="space-y-1 text-xs">
                  <div className={`font-medium ${theme.accentText}`}>Faculty Mentor</div>
                  <div className="text-sm font-medium">{FACULTY_MENTOR.name}</div>
                  <div className={`font-mono ${theme.textMuted}`}>
                    Faculty ID: {FACULTY_MENTOR.facultyId} · Dept: {FACULTY_MENTOR.department} · FA Class: {FACULTY_MENTOR.faClass}
                  </div>
                  <div className={theme.textSecondary}>
                    Mail: <a href={`mailto:${FACULTY_MENTOR.email}`} className={`${theme.accentText} hover:underline`}>{FACULTY_MENTOR.email}</a> · Mobile: <span className="font-mono tabular-nums">{FACULTY_MENTOR.mobile}</span>
                  </div>
                </div>
              </div>
              <div className="grid sm:grid-cols-3 gap-4">
                {DEVELOPERS.map((dev) => (
                  <div key={dev.name} className={`p-4 border ${theme.border} ${theme.subtle} ${theme.radius} flex flex-col justify-between space-y-3`}>
                    <div>
                      <div className={`w-10 h-10 ${theme.radius} border ${theme.border} ${theme.surface} font-mono font-medium text-xs flex items-center justify-center mb-3`}>
                        {dev.initials}
                      </div>
                      <div className="text-sm font-medium">{dev.name}</div>
                      <div className={`text-xs ${theme.accentText} font-medium`}>{dev.role}</div>
                      <div className={`text-xs mb-2 font-mono ${theme.textMuted}`}>{dev.group}</div>
                      <p className={`text-xs leading-relaxed ${theme.textSecondary}`}>{dev.bio}</p>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        )}

        {toast && (
          <div className="fixed bottom-4 right-4 z-50 px-4 py-2.5 text-xs font-medium bg-[#111827] text-white border border-white/15 rounded-lg flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" strokeWidth={1.5} />
            {toast}
          </div>
        )}
      </div>
    );
  }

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
    { id: 'notifications', label: 'Notifications', icon: Bell, badge: unreadCount },
    { id: 'themes', label: 'Appearance', icon: Palette }
  ];

  const roleLabel = user.isSuperAdmin ? 'Super Admin' : isEvaluator ? 'Coordinator' : 'Student';
  const activeNavLabel = navItems.find((n) => n.id === activeTab)?.label || 'Overview';

  const renderPage = () => {
    switch (activeTab) {
      case 'coord_dashboard':
        return (
          <CoordinatorDashboardView
            students={students}
            theme={theme}
            Card={Card}
            onRefresh={() => loadWorkspaceData(user)}
            onSelectStudent={openStudentDetail}
            notify={notify}
          />
        );
      case 'coord_students':
        return (
          <CoordinatorStudentsView
            students={students}
            theme={theme}
            Card={Card}
            onSelectStudent={openStudentDetail}
            onRefresh={() => loadWorkspaceData(user)}
            notify={notify}
          />
        );
      case 'coord_verify':
        return (
          <CoordinatorVerifyQueueView
            students={students}
            theme={theme}
            Card={Card}
            onRefresh={() => loadWorkspaceData(user)}
            notify={notify}
          />
        );
      case 'coord_missing':
        return (
          <CoordinatorMissingDocsView
            students={students}
            theme={theme}
            Card={Card}
            notify={notify}
          />
        );
      case 'admin_coordinators':
        return <AdminCoordinatorsView theme={theme} Card={Card} notify={notify} />;
      case 'admin_forgot':
        return <AdminForgotRequestsView theme={theme} Card={Card} notify={notify} />;
      case 'admin_settings':
        return <AdminSettingsArchivesView theme={theme} Card={Card} notify={notify} />;
      case 'dashboard':
        return mySubmission ? (
          <StudentDashboardView
            student={mySubmission}
            totalStudents={students.length}
            notifications={notifications}
            theme={theme}
            Card={Card}
            setActiveTab={setActiveTab}
          />
        ) : null;
      case 'profile':
        return mySubmission ? (
          <StudentProfileView
            student={mySubmission}
            theme={theme}
            Card={Card}
            onUpdated={() => loadWorkspaceData(user)}
            notify={notify}
          />
        ) : null;
      case 'coding':
        return mySubmission ? <StudentCodingView student={mySubmission} theme={theme} Card={Card} /> : null;
      case 'projects':
        return mySubmission ? (
          <StudentProjectsView
            student={mySubmission}
            theme={theme}
            Card={Card}
            onUpdated={() => loadWorkspaceData(user)}
            notify={notify}
          />
        ) : null;
      case 'documents':
        return mySubmission ? (
          <StudentDocumentsView
            student={mySubmission}
            theme={theme}
            Card={Card}
            onUpdated={() => loadWorkspaceData(user)}
            notify={notify}
          />
        ) : null;
      case 'rubric':
        return <RubricRulesView theme={theme} Card={Card} />;
      case 'notifications':
        return (
          <NotificationsView
            notifications={notifications}
            theme={theme}
            Card={Card}
            onUpdated={() => loadWorkspaceData(user)}
            notify={notify}
          />
        );
      case 'themes':
        return (
          <div className="space-y-6">
            <div>
              <h1 className="text-xl font-medium tracking-tight">Appearance</h1>
              <p className={`text-xs mt-1 ${theme.textMuted}`}>Choose a neutral ramp for the workspace</p>
            </div>
            <div className="grid sm:grid-cols-3 gap-4">
              {Object.values(THEMES).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    setThemeId(t.id);
                    notify(`Switched to ${t.name} theme.`);
                  }}
                  className={`p-5 text-left border ${theme.cardRadius} ${theme.surface} ui-transition ${
                    themeId === t.id ? 'ring-2 ring-blue-600/30 border-blue-600' : theme.border
                  }`}
                >
                  <div className="flex items-center justify-between mb-4">
                    <span className={`text-xs font-medium ${theme.textMuted}`}>{t.category}</span>
                    {themeId === t.id && <Check className={`w-4 h-4 ${theme.accentText}`} strokeWidth={1.5} />}
                  </div>
                  <div className="flex gap-2 mb-4">
                    {t.swatches.map((hex: string, i: number) => (
                      <span key={i} className="w-5 h-5 rounded border border-black/10" style={{ backgroundColor: hex }} />
                    ))}
                  </div>
                  <div className="text-sm font-medium">{t.name}</div>
                  <div className={`text-xs mt-1 ${theme.textMuted}`}>{t.subtitle}</div>
                </button>
              ))}
            </div>
          </div>
        );
      case 'about':
        return (
          <div className="space-y-6">
            <div>
              <h1 className="text-xl font-medium tracking-tight">About Placement Metrics</h1>
              <p className={`text-xs mt-1 ${theme.textMuted}`}>SRM Institute of Science and Technology · Section AD2</p>
            </div>
            <Card theme={theme} className="p-5 flex flex-col sm:flex-row items-start sm:items-center gap-5">
              <img
                src={FACULTY_MENTOR.photo}
                alt={FACULTY_MENTOR.name}
                className={`w-24 h-24 object-cover border ${theme.border} ${theme.radius} shrink-0`}
              />
              <div className="space-y-1.5 text-xs">
                <div className={`font-medium ${theme.accentText}`}>Faculty Mentor</div>
                <div className="text-base font-medium">{FACULTY_MENTOR.name}</div>
                <div className={`font-mono ${theme.textMuted}`}>
                  Faculty ID: {FACULTY_MENTOR.facultyId} · Department: {FACULTY_MENTOR.department} · FA Class: {FACULTY_MENTOR.faClass}
                </div>
                <div className={theme.textSecondary}>
                  Mail: <a href={`mailto:${FACULTY_MENTOR.email}`} className={`${theme.accentText} hover:underline`}>{FACULTY_MENTOR.email}</a> · Mobile: <span className="font-mono tabular-nums">{FACULTY_MENTOR.mobile}</span>
                </div>
              </div>
            </Card>
            <div className="grid sm:grid-cols-3 gap-4">
              {DEVELOPERS.map((dev) => (
                <Card key={dev.name} theme={theme} className="p-5 space-y-3">
                  <div className={`w-10 h-10 ${theme.radius} border ${theme.border} ${theme.subtle} font-mono font-medium text-xs flex items-center justify-center`}>
                    {dev.initials}
                  </div>
                  <div>
                    <div className="text-sm font-medium">{dev.name}</div>
                    <div className={`text-xs ${theme.accentText} font-medium`}>{dev.role}</div>
                    <div className={`text-xs font-mono mt-0.5 ${theme.textMuted}`}>{dev.group}</div>
                  </div>
                  <p className={`text-xs leading-relaxed ${theme.textSecondary}`}>{dev.bio}</p>
                </Card>
              ))}
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className={`min-h-screen flex relative ${theme.canvas} ${theme.textPrimary}`}>
      {sidebarOpen && <div onClick={() => setSidebarOpen(false)} className="fixed inset-0 bg-black/40 z-30 lg:hidden" />}

      <aside
        className={`fixed lg:sticky top-0 left-0 z-40 h-screen w-64 border-r ${theme.border} ${theme.surface} flex flex-col justify-between transition-transform duration-150 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="p-4 overflow-y-auto">
          <div className="flex items-center justify-between pb-4 mb-4 border-b border-inherit">
            <BrandLogo theme={theme} subLabel={user.registerNumber || roleLabel} />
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
                  className={`w-full h-9 flex items-center justify-between px-3 text-sm font-medium border ${theme.radius} ui-transition ${
                    active ? theme.activeNav : `border-transparent ${theme.textSecondary} ${theme.hoverRow}`
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <Icon className="w-4 h-4" strokeWidth={1.5} />
                    {item.label}
                  </span>
                  {item.badge && item.badge > 0 ? (
                    <span className={`text-xs font-mono tabular-nums ${theme.accentText}`}>{item.badge}</span>
                  ) : null}
                </button>
              );
            })}
          </nav>
        </div>

        <div className={`p-4 border-t ${theme.border} space-y-1`}>
          <button
            type="button"
            onClick={() => {
              setActiveTab('about');
              setSidebarOpen(false);
            }}
            className={`w-full h-9 flex items-center gap-3 px-3 text-sm font-medium border ${theme.radius} ui-transition ${
              activeTab === 'about' ? theme.activeNav : `border-transparent ${theme.textSecondary} ${theme.hoverRow}`
            }`}
          >
            <Info className="w-4 h-4" strokeWidth={1.5} /> About Placement Metrics
          </button>
          <button
            type="button"
            onClick={handleSignOut}
            className={`w-full h-9 flex items-center gap-3 px-3 text-sm font-medium border border-transparent ${theme.radius} ui-transition ${theme.textMuted} ${theme.hoverRow}`}
          >
            <LogOut className="w-4 h-4" strokeWidth={1.5} /> Sign out
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0 relative z-10">
        <header className={`sticky top-0 z-20 h-14 border-b ${theme.border} ${theme.surface} px-6 flex items-center justify-between gap-4`}>
          <div className="flex items-center gap-3 min-w-0">
            <button type="button" onClick={() => setSidebarOpen(true)} className={`lg:hidden p-2 border ${theme.border} ${theme.radius}`}>
              <Menu className="w-4 h-4" strokeWidth={1.5} />
            </button>
            <div className="flex items-center gap-2 text-xs truncate">
              <span className={`font-medium ${theme.accentText}`}>{roleLabel}</span>
              <ChevronRight className={`w-4 h-4 ${theme.textMuted}`} strokeWidth={1.5} />
              <span className="font-medium truncate">{activeNavLabel}</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className={`hidden sm:inline-flex items-center gap-2 h-8 px-3 text-xs font-medium border ${theme.border} ${theme.subtle} ${theme.radius} ${theme.textSecondary}`}>
              <Lock className="w-3.5 h-3.5" strokeWidth={1.5} /> {user.fullName}
            </span>

            <select
              aria-label="Theme Selector"
              value={themeId}
              onChange={(e) => setThemeId(e.target.value)}
              className={`h-8 text-xs font-medium px-3 border ${theme.border} ${theme.surface} ${theme.radius} ui-transition focus:outline-none`}
            >
              {Object.values(THEMES).map((t) => (
                <option key={t.id} value={t.id}>{t.name}</option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => setActiveTab('notifications')}
              aria-label="Notifications"
              className={`relative h-8 w-8 flex items-center justify-center border ${theme.border} ${theme.subtle} ${theme.radius} ui-transition`}
            >
              <Bell className="w-4 h-4" strokeWidth={1.5} />
              {unreadCount > 0 && <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-blue-600" />}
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
          theme={theme}
          Card={Card}
          onClose={() => setSelectedStudentDetail(null)}
          onRefresh={refreshAfterDetailUpdate}
          notify={notify}
        />
      )}

      {toast && (
        <div className="fixed bottom-4 right-4 z-50 px-4 py-2.5 text-xs font-medium bg-[#111827] text-white border border-white/15 rounded-lg flex items-center gap-2">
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
