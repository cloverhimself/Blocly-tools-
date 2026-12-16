import React from 'react';

export function Card({ children, className = '' }: { children: React.ReactNode, className?: string }) {
  return (
    <div className={`border border-[#E5E7EB] bg-white rounded-xl shadow-[0_8px_28px_rgba(15,23,42,0.04)] overflow-hidden ${className}`}>
      {children}
    </div>
  );
}

export function CardHeader({ children, className = '' }: { children: React.ReactNode, className?: string }) {
  return (
    <div className={`flex justify-between items-center px-5 py-3 border-b border-[#E5E7EB] bg-[#F8FAFC] ${className}`}>
      {children}
    </div>
  );
}

export function CardTitle({ children }: { children: React.ReactNode }) {
  return (
    <span className="font-mono font-bold text-[12px] uppercase">
      {children}
    </span>
  );
}

export function CardContent({ children, className = '' }: { children: React.ReactNode, className?: string }) {
  return (
    <div className={`p-5 ${className}`}>
      {children}
    </div>
  );
}
