import React from 'react';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="h-screen bg-white text-[#13241A] antialiased select-none overflow-x-hidden flex flex-col">
      {children}
    </div>
  );
}
