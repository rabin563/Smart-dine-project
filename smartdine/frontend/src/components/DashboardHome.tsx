import React from 'react';
import { useOutletContext, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { TrendingUp, ShoppingBag, Users, AlertTriangle } from 'lucide-react';

interface DashboardStats {
  orders: number;
  revenue: string;
  tables: string;
  stock: number;
}

const DashboardHome: React.FC = () => {
  const { stats } = useOutletContext<{ stats: DashboardStats }>();
  const { user } = useAuth();

  // Staff have no admin overview — redirect them directly to their primary view
  if (user?.role === 'staff') {
    return <Navigate to="/admin/staff" replace />;
  }

  const statCards = [
    {
      label: 'Total Orders',
      value: stats.orders,
      trend: '+12% from yesterday',
      type: 'positive',
      icon: <ShoppingBag size={20} />,
    },
    {
      label: 'Revenue',
      value: `NRS ${stats.revenue}`,
      trend: '+5.4% from last week',
      type: 'positive',
      icon: <TrendingUp size={20} />,
    },
    {
      label: 'Active Tables',
      value: stats.tables,
      trend: 'Busy now',
      type: 'neutral',
      icon: <Users size={20} />,
    },
    {
      label: 'Low Stock Items',
      value: stats.stock,
      trend: 'Action required',
      type: 'negative',
      icon: <AlertTriangle size={20} />,
    },
  ];

  const typeClasses = {
    positive: {
      badge: 'bg-emerald-500/10 text-emerald-400',
      icon: 'text-emerald-400 bg-emerald-500/10',
    },
    negative: {
      badge: 'bg-rose-500/10 text-rose-400',
      icon: 'text-rose-400 bg-rose-500/10',
    },
    neutral: {
      badge: 'bg-slate-500/10 text-slate-400',
      icon: 'text-slate-400 bg-slate-500/10',
    },
  };

  return (
    <div className="space-y-10 animate-in fade-in duration-500">
      {/* Welcome banner */}
      <div className="glass p-8 flex items-center justify-between overflow-hidden relative">
        <div className="absolute inset-0 bg-gradient-to-r from-amber-500/5 to-transparent pointer-events-none" />
        <div>
          <p className="text-xs font-black uppercase tracking-[0.3em] text-amber-500 mb-2">
            Overview
          </p>
          <h2 className="text-3xl font-black text-slate-100">
            Good {getGreeting()}, Admin 👋
          </h2>
          <p className="text-slate-400 mt-1 text-sm">
            Here's what's happening at Smart Dine today.
          </p>
        </div>
        <div className="hidden md:flex text-6xl select-none opacity-20 font-black text-amber-500">
          SD
        </div>
      </div>

      {/* Stat cards */}
      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat, i) => {
          const cls = typeClasses[stat.type as keyof typeof typeClasses];
          return (
            <div key={i} className="stat-card group hover:border-amber-500/20 transition-all duration-500 flex flex-col gap-4">
              <div className="flex justify-between items-start">
                <h3 className="text-xs font-black text-slate-500 uppercase tracking-widest">{stat.label}</h3>
                <span className={`p-2 rounded-lg ${cls.icon}`}>{stat.icon}</span>
              </div>
              <div className="text-4xl font-black text-slate-100">{stat.value}</div>
              <span className={`text-[10px] font-bold px-2 py-1 rounded-full self-start ${cls.badge}`}>
                {stat.trend}
              </span>
            </div>
          );
        })}
      </section>
    </div>
  );
};

const getGreeting = () => {
  const h = new Date().getHours();
  if (h < 12) return 'morning';
  if (h < 18) return 'afternoon';
  return 'evening';
};

export default DashboardHome;
