import React, { useState, useEffect } from "react";
import {
  LayoutDashboard,
  Utensils,
  Calendar,
  Package,
  TrendingUp,
  LogOut,
  ClipboardList,
  User,
} from "lucide-react";
import { Outlet, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "./context/AuthContext";
import { axiosAuthInstance } from "./api/axiosSetup";

// ── Logout Confirm Dialog ─────────────────────────────────────────────────────
const LogoutConfirmDialog: React.FC<{
  onConfirm: () => void;
  onCancel: () => void;
}> = ({ onConfirm, onCancel }) => (
  <div className="fixed inset-0 z-[200] flex items-center justify-center p-6">
    <div
      className="absolute inset-0 bg-black/60 backdrop-blur-sm"
      onClick={onCancel}
    />
    <div className="relative glass p-8 rounded-2xl w-full max-w-sm shadow-2xl border border-white/10">
      <div className="flex flex-col items-center text-center gap-4">
        <div className="w-14 h-14 rounded-full bg-rose-500/10 border border-rose-500/30 flex items-center justify-center">
          <LogOut size={24} className="text-rose-500" />
        </div>
        <div>
          <h3 className="text-lg font-black text-slate-100">
            Confirm Logout
          </h3>
          <p className="text-slate-400 text-sm mt-1">
            Are you sure you want to end your session?
          </p>
        </div>
        <div className="flex gap-3 w-full mt-2">
          <button
            onClick={onCancel}
            className="flex-1 py-3 rounded-xl border border-white/10 text-xs font-black text-slate-400 hover:text-slate-200"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className="flex-1 py-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 hover:bg-rose-500/20 text-xs font-black"
          >
            Logout
          </button>
        </div>
      </div>
    </div>
  </div>
);

// ── Main Dashboard ────────────────────────────────────────────────────────────
const AdminDashboard: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [stats, setStats] = useState<any>({
    orders: 0,
    revenue: "0.00",
    tables: "0 / 0",
    stock: 0,
  });

  const [showLogoutDialog, setShowLogoutDialog] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (user) fetchDashboardData();
  }, [user]);

  const fetchDashboardData = async () => {
    try {
      const orderRes = await axiosAuthInstance.get("/orders/");
      const totalRevenue = orderRes.data.reduce(
        (sum: number, o: any) => sum + parseFloat(o.total_price),
        0
      );

      setStats({
        orders: orderRes.data.length,
        revenue: totalRevenue.toFixed(2),
        tables: "8 / 15",
        stock: 3,
      });
    } catch (err) {
      console.error(err);
    }
  };

  const handleLogout = () => {
    logout(() => navigate("/", { replace: true }));
  };

  const navItems = [
    {
      id: "dashboard",
      path: "/admin",
      icon: LayoutDashboard,
      roles: ["admin"],
      label: "Dashboard",
    },
    {
      id: "orders",
      path: "/admin/orders",
      icon: ClipboardList,
      roles: ["admin"],
      label: "Orders",
    },
    {
      id: "menu",
      path: "/admin/menu",
      icon: Utensils,
      roles: ["admin"],
      label: "Menu",
    },
    {
      id: "users",
      path: "/admin/users",
      icon: User,
      roles: ["admin"],
      label: "Users",
    },
    {
      id: "reservations",
      path: "/admin/reservations",
      icon: Calendar,
      roles: ["admin", "staff"],
      label: "Reservations",
    },
    {
      id: "inventory",
      path: "/admin/inventory",
      icon: Package,
      roles: ["admin"],
      label: "Inventory",
    },
    {
      id: "staff",
      path: "/admin/staff",
      icon: TrendingUp,
      roles: ["admin", "staff"],
      label: "Live Orders",
    },
  ].filter(item => user && item.roles.includes(user.role));

  const isActive = (path: string) => {
    if (path === "/admin") return location.pathname === "/admin";
    return location.pathname.startsWith(path);
  };

  const currentTab =
    navItems.find(item => isActive(item.path))?.label ?? "Admin";

  return (
    <>
      {showLogoutDialog && (
        <LogoutConfirmDialog
          onConfirm={handleLogout}
          onCancel={() => setShowLogoutDialog(false)}
        />
      )}

      <div className="flex h-screen bg-[#0f172a] text-slate-50 lg:p-8 p-4 gap-4 lg:gap-8 overflow-hidden">

        {/* Overlay */}
        {sidebarOpen && (
          <div
            className="fixed inset-0 bg-black/60 z-[150] lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* Sidebar */}
        <aside
          className={`
            fixed lg:static top-0 left-0 h-full w-72 z-[200]
            transform transition-transform duration-300
            ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}
            lg:translate-x-0
            glass flex flex-col p-8 border-r border-white/5 shadow-2xl
          `}
        >
          {/* Close button */}
          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden absolute top-4 right-4"
          >
            ✕
          </button>

          {/* Logo */}
          <div className="flex items-center gap-3 text-2xl font-black mb-4">
            <Utensils size={30} className="text-amber-500" />
            <span>
              {user?.role?.toUpperCase()}
              <br />
              <span className="text-amber-500 text-sm">PORTAL</span>
            </span>
          </div>

          {/* Nav */}
          <nav className="flex-1 space-y-1">
            {navItems.map(item => (
              <div
                key={item.id}
                onClick={() => {
                  navigate(item.path);
                  setSidebarOpen(false);
                }}
                className={`nav-item py-2.5 cursor-pointer ${
                  isActive(item.path)
                    ? "bg-amber-500/10 text-amber-500"
                    : ""
                }`}
              >
                <item.icon size={20} />
                <span className="font-bold">{item.label}</span>
              </div>
            ))}
          </nav>

          {/* Logout */}
          <button
            onClick={() => {
              setSidebarOpen(false);
              setShowLogoutDialog(true);
            }}
            className="flex items-center gap-3 mt-4 text-rose-400"
          >
            <LogOut size={18} />
            Logout
          </button>
        </aside>

        {/* Main */}
        <main className="flex-1 flex flex-col gap-6 overflow-y-auto">
          <header className="flex justify-between items-center border-b border-white/5 pb-3">

            {/* Hamburger */}
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden text-xl"
            >
              ☰
            </button>

            <h1 className="text-2xl font-black">{currentTab}</h1>
          </header>

          <Outlet context={{ stats }} />
        </main>
      </div>
    </>
  );
};

export default AdminDashboard;