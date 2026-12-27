import React from "react";
import { Toaster } from "react-hot-toast";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { GuestGuard, RoleGuard } from "./components/RouteMiddleware";

import CustomerPanel from "./components/CustomerPanel";
import AdminDashboard from "./AdminDashboard";
import Login from "./components/Login";

import DashboardHome from "./components/DashboardHome";
import Menu from "./components/Menu";
import Reservation from "./components/Reservation";
import StaffOrders from "./components/StaffOrders";
import Inventory from "./components/Inventory";
import OrderHistory from "./components/OrderHistory";
import OrderDetail from "./components/OrderDetail";
import UserList from "./components/UserList";

/**
 * App component with structured routing & middleware-style guards
 */
const App: React.FC = () => {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster position="top-right" reverseOrder={false} />
        <Routes>
          {/* Public Routes (Accessible by anyone) */}
          <Route path="/" element={<CustomerPanel />} />

          {/* Guest Only Routes (Login, Register - Redirect if already logged in) */}
          <Route element={<GuestGuard />}>
            <Route path="/login" element={<Login />} />
          </Route>

          {/* Protected Routes (Admin & Staff Only) */}
          <Route element={<RoleGuard allowedRoles={["admin", "staff"]} />}>
            <Route path="/admin" element={<AdminDashboard />}>
              <Route index element={<DashboardHome />} />
              <Route path="menu" element={<Menu />} />
              <Route path="users" element={<UserList />} />
              <Route path="reservations" element={<Reservation />} />
              <Route path="inventory" element={<Inventory />} />
              <Route path="staff" element={<StaffOrders />} />
              <Route path="orders" element={<OrderHistory />} />
              <Route path="orders/:id" element={<OrderDetail />} />
            </Route>
          </Route>

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
};

export default App;

