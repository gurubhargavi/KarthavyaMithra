import React from 'react';

export default function BrandButton({
  variant = 'primary',
  className = '',
  rounded = 'full',
  ...props
}) {
  const radius = rounded === 'full' ? 'rounded-full' : rounded === 20 ? 'rounded-[20px]' : 'rounded-xl';

  const variantClasses =
    variant === 'primary'
      ? 'bg-brand-primary text-brand-white hover:bg-brand-primary/90 shadow-[0_6px_18px_-10px_rgba(201,106,40,0.55)]'
      : variant === 'secondary'
        ? 'bg-brand-accent/20 text-brand-dark border border-brand-accent/40 hover:bg-brand-accent/25'
        : variant === 'ghost'
          ? 'bg-transparent text-brand-dark hover:bg-brand-accent/20 border border-brand-accent/30'
          : 'bg-brand-bg text-brand-dark border border-brand-accent/30 hover:bg-brand-bg';

  return (
    <button
      className={`inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold transition-all duration-200 ${radius} ${variantClasses} ${className}`}
      {...props}
    />
  );
}

