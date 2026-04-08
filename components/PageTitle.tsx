// components/PageTitle.tsx

import React from 'react';

interface PageTitleProps {
  title: string;
  subtitle?: string; // The '?' makes this prop optional
}

const PageTitle = ({ title, subtitle }: PageTitleProps) => {
  return (
    <div className="mb-6">
      <h1 className="text-3xl font-bold">{title}</h1>
      {subtitle && <p className="text-lg text-base-content/70">{subtitle}</p>}
    </div>
  );
};

export default PageTitle;
