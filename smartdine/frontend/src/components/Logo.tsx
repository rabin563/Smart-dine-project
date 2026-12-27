import React from 'react';

export const Logo: React.FC<{ size?: number; className?: string }> = ({ size = 40, className = "" }) => {
  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <div className="relative" style={{ width: size * 1.5, height: size * 1.5 }}>
        {/* Simplified SVG Recreation of the Chef-Muffin Logo */}
        <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
          {/* Chef Hat */}
          <path d="M30 45C30 35 35 25 50 25C65 25 70 35 70 45" stroke="#f59e0b" strokeWidth="3" strokeLinecap="round" />
          <path d="M25 45H75C78 45 80 47 80 50V55H20V50C20 47 22 45 25 45Z" fill="#f59e0b" fillOpacity="0.1" stroke="#f59e0b" strokeWidth="2" />
          {/* Muffin/Cupcake Bottom */}
          <path d="M30 55L35 85H65L70 55" stroke="#f59e0b" strokeWidth="3" strokeLinejoin="round" />
          <path d="M35 85L38 65M45 85L45 65M55 85L55 65M65 85L62 65" stroke="#f59e0b" strokeWidth="2" strokeLinecap="round" />
          {/* Muffin Top */}
          <path d="M20 55C20 45 35 40 50 40C65 40 80 45 80 55" fill="#f59e0b" fillOpacity="0.2" stroke="#f59e0b" strokeWidth="2" />
          {/* Sprinkles */}
          <circle cx="40" cy="48" r="1.5" fill="#f59e0b" />
          <circle cx="50" cy="52" r="1.5" fill="#f59e0b" />
          <circle cx="60" cy="48" r="1.5" fill="#f59e0b" />
        </svg>
      </div>
      <div className="flex flex-col leading-tight">
        <span className="text-2xl font-black tracking-tight text-slate-800">Smart Dine</span>
        <span className="text-[10px] font-bold text-amber-600 uppercase tracking-widest">Taste The Difference In Every Bite</span>
      </div>
    </div>
  );
};
