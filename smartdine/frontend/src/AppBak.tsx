import React, { useState, useEffect } from "react";
import {
  LayoutDashboard,
  Utensils,
  Calendar,
  Package,
  TrendingUp,
  LogOut,
} from "lucide-react";
import Menu from "./components/Menu";
import Reservation from "./components/Reservation";
import StaffOrders from "./components/StaffOrders";
import Inventory from "./components/Inventory";
import { getTokenFromCookies, clearCookies } from "./api/cookies";
import { axiosAuthInstance } from "./api/axiosSetup";

const AdminDashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState<string>("Dashboard");
  const [user, setUser] = useState<{ name: string; role: string }>({
    name: "Admin",
    role: "admin",
  });
  const [stats, setStats] = useState<any>({ orders: 0, revenue: "0.00" });

  useEffect(() => {
    const init = async () => {
      const tokenData = await getTokenFromCookies();
      if (tokenData) {
        setUser({ name: tokenData.email.split("@")[0], role: tokenData.role });
        fetchStats();
      }
    };
    init();
  }, []);

  const fetchStats = async () => {
    try {
      const res = await axiosAuthInstance.get("/orders/");
      const total = res.data.reduce(
        (s: number, o: any) => s + parseFloat(o.total_price),
        0,
      );
      setStats({ orders: res.data.length, revenue: total.toFixed(2) });
    } catch (err) {
      console.error(err);
    }
  };

  const logout = () => {
    clearCookies();
    window.location.href = "/";
  };

  const renderContent = () => {
    switch (activeTab) {
      case "Menu":
        return <Menu />;
      case "Reservations":
        return <Reservation />;
      case "Inventory":
        return <Inventory />;
      case "Staff":
        return <StaffOrders />;
      default:
        return (
          <div className="grid grid-cols-4 gap-6">
            <div className="glass p-6">
              <h4 className="text-xs font-bold text-slate-500 uppercase mb-2">
                Orders
              </h4>
              <div className="text-3xl font-black">{stats.orders}</div>
            </div>
            <div className="glass p-6">
              <h4 className="text-xs font-bold text-slate-500 uppercase mb-2">
                Revenue
              </h4>
              <div className="text-3xl font-black">${stats.revenue}</div>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="flex h-screen bg-[#0f172a] text-slate-50 overflow-hidden font-urbanist">
      <aside className="w-80 glass flex flex-col p-10 border-r border-white/5 shrink-0">
        <h2 className="text-2xl font-black text-amber-500 mb-12 flex items-center gap-3">
          <Utensils /> ADMIN PORTAL
        </h2>
        <nav className="flex-1 space-y-2">
          {["Dashboard", "Menu", "Reservations", "Inventory", "Staff"].map(
            id => (
              <button
                key={id}
                onClick={() => setActiveTab(id)}
                className={`w-full text-left p-4 rounded-xl font-bold transition-all ${activeTab === id ? "bg-amber-500 text-black" : "hover:bg-white/5"}`}
              >
                {id}
              </button>
            ),
          )}
        </nav>
        <button
          onClick={logout}
          className="p-4 text-rose-500 font-bold flex items-center gap-2 hover:bg-rose-500/10 rounded-xl transition-all"
        >
          <LogOut size={20} /> EXIT
        </button>
      </aside>
      <main className="flex-1 p-10 overflow-y-auto">
        <div className="border-b border-white/5 pb-6 mb-10 flex justify-between items-end">
          <h1 className="text-4xl font-black">{activeTab}</h1>
          <div className="text-right">
            <span className="text-xs font-bold text-slate-500 block uppercase">
              Role: {user.role}
            </span>
            <span className="text-sm font-black text-amber-500">
              {user.name}
            </span>
          </div>
        </div>
        {renderContent()}
      </main>
    </div>
  );
};

export default AdminDashboard;
