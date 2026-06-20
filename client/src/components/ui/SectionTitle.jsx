import React from 'react';

export default function SectionTitle({ eyebrow, title, description, actions }) {
  return (
    <div className="flex flex-col gap-3 md:gap-4">
      {eyebrow && <span className="text-xs uppercase tracking-[0.3em] text-brand-primary/80 font-semibold">{eyebrow}</span>}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
        <div className="space-y-2">
          <h2 className="text-3xl md:text-4xl font-serif font-bold text-brand-dark leading-tight">{title}</h2>
          {description && <p className="max-w-2xl text-sm text-brand-dark/65">{description}</p>}
        </div>
        {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
      </div>
    </div>
  );
}
