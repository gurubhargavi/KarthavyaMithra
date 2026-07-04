import React from 'react';

export default function Section({
  className = '',
  children,
  variant = 'default',
  ...props
}) {
  const variantClass =
    variant === 'soft'
      ? 'bg-brand-accent/10'
      : variant === 'secondary'
        ? 'bg-brand-secondary-bg'
        : '';

  return (
    <section className={`w-full ${variantClass} py-16 ${className}`} {...props}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">{children}</div>
    </section>
  );
}

