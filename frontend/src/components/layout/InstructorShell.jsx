import React from 'react';
import PublicLayout from './PublicLayout';

export default function InstructorShell({ children }) {
  return (
    <PublicLayout>
      <div className="container-main">{children}</div>
    </PublicLayout>
  );
}
