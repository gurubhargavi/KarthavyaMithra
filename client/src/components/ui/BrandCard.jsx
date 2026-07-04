import React from 'react';

export default function BrandCard({
  className = '',
  children,
  padding = 'p-6',
  shadow = 'premium',
  ...props
}) {
  const shadowClass = shadow === 'premium' ? 'shadow-[var(--shadow-premium)]' : '';
  return (
    <div
      className={`bg-brand-white border border-brand-accent/40 rounded-[20px] ${padding} ${shadowClass} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}

