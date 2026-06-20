import React from 'react';

export default function ChartCard({ title, children }) {
  return (
    <div className="premium-card p-5 rounded-3xl border-brand-accent/40">
      <div className="flex items-center justify-between gap-4 mb-5">
        <div>
          <p className="text-xs uppercase tracking-[0.24em] text-brand-dark/50 font-semibold">Insights</p>
          <h3 className="text-xl font-semibold text-brand-dark">{title}</h3>
        </div>
      </div>
      <div className="min-h-[220px]">{children}</div>
    </div>
  );
}
