"use client";

import React from 'react';

export function SurfaceCard({
  className = '',
  children
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return <div className={`pm-card ${className}`}>{children}</div>;
}

export function StatusPill({ status }: { status?: string }) {
  const map: Record<string, { label: string; dot: string; bg: string }> = {
    VERIFIED: { label: 'Verified', dot: 'bg-emerald-600', bg: 'border-emerald-600/25 bg-emerald-600/10 text-emerald-700 dark:text-emerald-400' },
    Verified: { label: 'Verified', dot: 'bg-emerald-600', bg: 'border-emerald-600/25 bg-emerald-600/10 text-emerald-700 dark:text-emerald-400' },
    PENDING: { label: 'Pending', dot: 'bg-amber-600', bg: 'border-amber-600/25 bg-amber-600/10 text-amber-700 dark:text-amber-400' },
    Pending: { label: 'Pending', dot: 'bg-amber-600', bg: 'border-amber-600/25 bg-amber-600/10 text-amber-700 dark:text-amber-400' },
    REJECTED: { label: 'Rejected', dot: 'bg-red-600', bg: 'border-red-600/25 bg-red-600/10 text-red-700 dark:text-red-400' },
    Rejected: { label: 'Rejected', dot: 'bg-red-600', bg: 'border-red-600/25 bg-red-600/10 text-red-700 dark:text-red-400' }
  };
  const info = (status && map[status]) || {
    label: status || 'Unknown',
    dot: 'bg-slate-400',
    bg: 'border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-secondary)]'
  };
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 text-xs font-medium border rounded-md ${info.bg}`}>
      <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${info.dot}`} />
      {info.label}
    </span>
  );
}

export function StatTile({
  label,
  value,
  meta,
  accent = false
}: {
  label: string;
  value: string | number;
  meta: string;
  accent?: boolean;
}) {
  return (
    <div className="pm-card p-5 flex flex-col justify-between">
      <div className="text-xs font-medium text-[var(--text-muted)]">{label}</div>
      <div
        className={`text-3xl font-medium font-mono tabular-nums mt-2 leading-none ${
          accent ? 'text-[var(--accent-text)]' : 'text-[var(--text-primary)]'
        }`}
      >
        {value}
      </div>
      <div className="text-xs text-[var(--text-muted)] mt-2.5">{meta}</div>
    </div>
  );
}

export function ScoreProgressRing({ score, size = 76 }: { score: number; size?: number }) {
  const r = 28;
  const c = 2 * Math.PI * r;
  const clamped = Math.min(100, Math.max(0, Number(score) || 0));
  const offset = c - (clamped / 100) * c;

  return (
    <div className="relative flex items-center justify-center shrink-0" style={{ width: size, height: size }}>
      <svg className="w-full h-full -rotate-90" viewBox="0 0 68 68" aria-hidden="true">
        <circle cx="34" cy="34" r={r} fill="none" stroke="var(--bg-subtle)" strokeWidth="5" />
        <circle
          cx="34"
          cy="34"
          r={r}
          fill="none"
          stroke="var(--accent)"
          strokeWidth="5"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={offset}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center font-mono tabular-nums">
        <span className="text-sm font-semibold leading-none text-[var(--text-primary)]">{clamped.toFixed(0)}</span>
        <span className="text-[11px] text-[var(--text-muted)] mt-0.5">/100</span>
      </div>
    </div>
  );
}

export function SectionTitle({
  title,
  subtitle,
  right
}: {
  title: string;
  subtitle?: string;
  right?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div>
        <h1 className="text-2xl font-medium tracking-tight text-[var(--text-primary)]">{title}</h1>
        {subtitle && <p className="text-xs text-[var(--text-muted)] mt-1">{subtitle}</p>}
      </div>
      {right && <div className="flex flex-wrap items-center gap-2 shrink-0">{right}</div>}
    </div>
  );
}
