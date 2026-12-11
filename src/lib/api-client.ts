// Client for the Placement Metrics Next.js API routes

export interface ApiError extends Error {
  status?: number;
  data?: unknown;
}

export async function apiFetch<T = any>(path: string, options: { method?: string; body?: unknown; headers?: Record<string, string> } = {}): Promise<T> {
  const { body, headers = {}, ...rest } = options;
  const isFormData = typeof FormData !== 'undefined' && body instanceof FormData;

  const res = await fetch(path, {
    credentials: 'include',
    headers: isFormData
      ? headers
      : {
          'Content-Type': 'application/json',
          ...headers
        },
    body: isFormData ? (body as FormData) : body !== undefined ? JSON.stringify(body) : undefined,
    ...rest
  });

  const text = await res.text();
  let data: any = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = { raw: text };
  }

  if (!res.ok) {
    const msg = data?.error || data?.message || `Request failed (${res.status})`;
    const err = new Error(msg) as ApiError;
    err.status = res.status;
    err.data = data;
    throw err;
  }
  return data as T;
}

export const SCORE_RUBRIC = [
  { key: 'academic', label: 'Academic marks', max: 10, scope: 'ACADEMIC', auto: true, hint: '10th (2.5) · 12th (2.5) · CGPA (5)' },
  { key: 'github', label: 'GitHub profile', max: 15, scope: 'GITHUB', auto: true, hint: 'Contributions, frequency, stars, forks' },
  { key: 'coding', label: 'Coding practice', max: 10, scope: 'CODING', auto: true, hint: 'LeetCode badges & medium/hard solved' },
  { key: 'internship', label: 'Internships', max: 10, scope: 'INTERNSHIP', auto: false, hint: 'DRDO/ISRO/IIT (5) · F500 (4) · Paid (+1)' },
  { key: 'certifications', label: 'Certifications', max: 15, scope: 'CERTIFICATIONS', auto: false, hint: 'Global (5) · NPTEL (2) · Coursera (1)' },
  { key: 'projects', label: 'Projects', max: 5, scope: 'PROJECTS', auto: false, hint: 'Up to 3 verified projects' },
  { key: 'fullstack', label: 'Full-stack dev', max: 5, scope: 'FULLSTACK', auto: false, hint: 'Deployed frontend + backend + DB app' },
  { key: 'hackathons', label: 'Hackathons', max: 10, scope: 'HACKATHONS', auto: false, hint: '1st (5) · 2nd (4) · 3rd (3) · Part. (1)' },
  { key: 'inhouse', label: 'In-house projects', max: 8, scope: 'INHOUSE', auto: false, hint: 'UROP / SERI / special lab (4 each, max 2)' },
  { key: 'membership', label: 'Memberships', max: 2, scope: 'MEMBERSHIP', auto: false, hint: 'Valid IEEE / ACM / CSI / ISTE' },
  { key: 'shl', label: 'SHL / NCET', max: 10, scope: 'SHL', auto: false, hint: 'Assessment score band (0–10)' }
] as const;

export const DOC_CATEGORIES = [
  { key: 'TENTH_MARKSHEET', label: '10th Marksheet', required: true },
  { key: 'TWELFTH_MARKSHEET', label: '12th Marksheet', required: true },
  { key: 'CGPA_MARKSHEET', label: 'CGPA / Consolidated Marksheet', required: true },
  { key: 'SEM1_MARKSHEET', label: 'Semester 1 Marksheet', required: false },
  { key: 'SEM2_MARKSHEET', label: 'Semester 2 Marksheet', required: false },
  { key: 'INTERNSHIP', label: 'Internship Proof', required: false },
  { key: 'SKILL_CERT', label: 'Skills & Global Certifications', required: false },
  { key: 'COMPETITION', label: 'Competitions & Hackathons', required: false },
  { key: 'INHOUSE_PROJECT', label: 'In-house Project (UROP / SERI)', required: false },
  { key: 'MEMBERSHIP', label: 'Professional Membership', required: false },
  { key: 'SHL', label: 'SHL Talent Discovery Program', required: false }
] as const;

export const LINK_CATEGORIES = [
  { key: 'PROJECT', label: 'Project Link' },
  { key: 'FULLSTACK_PROJECT', label: 'Full-stack Project Link' },
  { key: 'INHOUSE_PROJECT_LINK', label: 'In-house Project Link' }
] as const;

export const SCORE_SCOPE_OPTIONS = [
  { key: 'ACADEMIC', label: 'Academic marks' },
  { key: 'GITHUB', label: 'GitHub' },
  { key: 'CODING', label: 'LeetCode / coding' },
  { key: 'PROJECTS', label: 'Project links' },
  { key: 'FULLSTACK', label: 'Full-stack dev' },
  { key: 'INTERNSHIP', label: 'Internships' },
  { key: 'CERTIFICATIONS', label: 'Certifications' },
  { key: 'HACKATHONS', label: 'Hackathons' },
  { key: 'INHOUSE', label: 'In-house projects' },
  { key: 'MEMBERSHIP', label: 'Memberships' },
  { key: 'SHL', label: 'SHL assessment' }
] as const;

export function docCategoryLabel(key: string): string {
  return DOC_CATEGORIES.find((c) => c.key === key)?.label || key;
}

export function linkCategoryLabel(key: string): string {
  return LINK_CATEGORIES.find((c) => c.key === key)?.label || key;
}

export const api = {
  // Auth
  getSession: () => apiFetch('/api/auth/login'),
  login: (email: string, password: string) => apiFetch('/api/auth/login', { method: 'POST', body: { email, password } }),
  logout: () => apiFetch('/api/auth/login', { method: 'DELETE' }),
  changePassword: (currentPassword: string, newPassword: string) =>
    apiFetch('/api/auth/change-password', { method: 'POST', body: { currentPassword, newPassword } }),
  forgotPassword: (fullName: string, email: string, registerNumber: string) =>
    apiFetch('/api/auth/forgot', { method: 'POST', body: { fullName, email, registerNumber } }),
  listForgotRequests: () => apiFetch('/api/auth/forgot/manage'),
  manageForgotRequest: (id: string, action: string) =>
    apiFetch('/api/auth/forgot/manage', { method: 'POST', body: { id, action } }),

  // Student self-service
  getMySubmission: () => apiFetch('/api/me/submission'),
  saveBasicData: (payload: Record<string, unknown>) =>
    apiFetch('/api/students/basic-data', { method: 'POST', body: payload }),
  submitStudentData: (payload: Record<string, unknown>) =>
    apiFetch('/api/students', { method: 'POST', body: payload }),
  uploadDocument: (file: File, category: string, note = '') => {
    const fd = new FormData();
    fd.append('file', file);
    fd.append('category', category);
    if (note) fd.append('note', note);
    return apiFetch('/api/documents', { method: 'POST', body: fd });
  },
  deleteDocument: (id: string) => apiFetch(`/api/documents?id=${encodeURIComponent(id)}`, { method: 'DELETE' }),
  addProjectLink: (category: string, label: string, url: string) =>
    apiFetch('/api/project-links', { method: 'POST', body: { category, label, url } }),
  deleteProjectLink: (id: string) => apiFetch(`/api/project-links?id=${encodeURIComponent(id)}`, { method: 'DELETE' }),

  // Notifications
  getNotifications: () => apiFetch('/api/notifications'),
  markNotificationsRead: (ids: string[]) => apiFetch('/api/notifications', { method: 'PATCH', body: { ids } }),
  broadcastNotification: (title: string, message: string, target = 'ALL') =>
    apiFetch('/api/notifications/broadcast', { method: 'POST', body: { title, message, target } }),

  // Coordinator Desk
  listStudents: () => apiFetch('/api/students'),
  getStudent: (id: string) => apiFetch(`/api/students/${encodeURIComponent(id)}`),
  scoreStudent: (id: string, payload: Record<string, unknown>) =>
    apiFetch(`/api/students/${encodeURIComponent(id)}/score`, { method: 'PATCH', body: payload }),
  verifyDocument: (payload: Record<string, unknown>) =>
    apiFetch('/api/documents/verify', { method: 'PATCH', body: payload }),
  rescrapeStudent: (id: string) => apiFetch(`/api/students/${encodeURIComponent(id)}/rescrape`, { method: 'POST' }),
  recalculateAll: () => apiFetch('/api/students/recalculate', { method: 'POST' }),
  unlockStudent: (id: string, sections: string[]) =>
    apiFetch(`/api/students/${encodeURIComponent(id)}/unlock`, { method: 'POST', body: { sections } }),
  unlockBatch: (studentIds: string[], sections: string[]) =>
    apiFetch('/api/students/unlock-batch', { method: 'POST', body: { studentIds, sections } }),
  getEmailStatus: () => apiFetch('/api/students/send-email'),
  sendMissingDocEmail: (payload: Record<string, unknown>) =>
    apiFetch('/api/students/send-email', { method: 'POST', body: payload }),

  // Super Admin
  listCoordinators: () => apiFetch('/api/admin/coordinators'),
  createCoordinator: (payload: Record<string, unknown>) =>
    apiFetch('/api/admin/coordinators', { method: 'POST', body: payload }),
  updateCoordinator: (payload: Record<string, unknown>) =>
    apiFetch('/api/admin/coordinators', { method: 'PATCH', body: payload }),
  deleteCoordinator: (id: string) =>
    apiFetch('/api/admin/coordinators', { method: 'DELETE', body: { id } }),
  getSettings: () => apiFetch('/api/settings'),
  updateSettings: (payload: Record<string, unknown>) =>
    apiFetch('/api/settings', { method: 'PATCH', body: payload }),
  listArchives: () => apiFetch('/api/admin/archives'),
  createArchive: () => apiFetch('/api/admin/archives', { method: 'POST' }),
  restoreArchive: (filename: string) =>
    apiFetch('/api/admin/archives/restore', { method: 'POST', body: { filename } })
};
