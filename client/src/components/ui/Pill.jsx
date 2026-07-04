import React from 'react';

export default function Pill({
  children,
  className = '',
  variant = 'primary',
  ...props
}) {
  const base = 'inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-sm font-semibold border';
  const v =
    variant === 'primary'
      ? 'bg-brand-primary/10 text-brand-primary border-brand-accent/50'
      : variant === 'green'
        ? 'bg-brand-accent/20 text-brand-accent border-brand-accent/40'
        : variant === 'beige'
          ? 'bg-brand-beige/60 text-brand-dark border-brand-accent/40'
          : 'bg-brand-bg text-brand-dark border-brand-accent/40';

  return (
    <span className={`${base} ${v} ${className}`} {...props}>
      {children}
    </span>
  );
}

