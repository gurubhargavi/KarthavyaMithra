import React from 'react';

export default function MetricCard({ label, value, compliment, icon, accent }) {
  return (
    <div className="premium-card p-5 rounded-3xl border-brand-accent/40">
      <div className="flex items-center justify-between gap-4 text-brand-dark/70">
        <span className="text-[10px] uppercase tracking-[0.24em] font-semibold">{label}</span>
        <div className={`inline-flex items-center justify-center rounded-2xl px-2 py-1 text-[10px] font-semibold ${accent}`}>{icon}</div>
      </div>
      <div className="mt-5">
        <h3 className="text-3xl font-bold text-brand-dark">{value}</h3>
        {compliment && <p className="mt-2 text-sm text-brand-dark/50">{compliment}</p>}
      </div>
    </div>
  );
}
