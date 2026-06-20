import React from 'react';

export default function ResponsiveGrid({ children }) {
  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-2 2xl:grid-cols-3">
      {children}
    </div>
  );
}
