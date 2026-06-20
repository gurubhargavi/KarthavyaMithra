import React from 'react';

export default function StatusBadge({ text, variant = 'primary' }) {
  const styles = {
    primary: 'bg-brand-primary/15 text-brand-primary',
    success: 'bg-green-100 text-green-700',
    warning: 'bg-amber-100 text-amber-700',
    neutral: 'bg-brand-accent/40 text-brand-dark',
  };

  return (
    <span className={`inline-flex items-center justify-center rounded-full px-3 py-1 text-[11px] font-semibold ${styles[variant] || styles.primary}`}>
      {text}
    </span>
  );
}
