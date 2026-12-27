import React, { useEffect, useState } from "react";
import { axiosAuthInstance } from "../api/axiosSetup";
import {
  Calendar,
  Clock,
  Users,
  MessageSquare,
  CheckCircle,
  Filter,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthContext";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "./DropdownMenu";
import { Button } from "./Button";
import { PaginationFooter } from "./Pagination";

interface ReservationItem {
  id: number;
  customer_name: string;
  date: string;
  time: string;
  number_of_guests: number;
  status: string;
  special_requests?: string;
  updated_by_username?: string;
}

interface ReservationForm {
  customer_name: string;
  date: string;
  time: string;
  number_of_guests: number;
  special_requests: string;
}

const INITIAL_FORM: ReservationForm = {
  customer_name: "",
  date: "",
  time: "",
  number_of_guests: 2,
  special_requests: "",
};

const ITEMS_PER_PAGE = 10;

const Reservation: React.FC = () => {
  const [reservations, setReservations] = useState<ReservationItem[]>([]);
  const [form, setForm] = useState<ReservationForm>(INITIAL_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);

  const [statusFilter, setStatusFilter] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [updating, setUpdating] = useState<number | null>(null);
  const [editingItem, setEditingItem] = useState<ReservationItem | null>(null);
  const { user } = useAuth();

  const updateStatus = async (id: number, nextStatus: string) => {
    if (!nextStatus) return;
    setUpdating(id);
    try {
      await axiosAuthInstance.patch(`/reservations/${id}/`, { status: nextStatus });
      setReservations(prev => prev.map(r => r.id === id ? { ...r, status: nextStatus } : r));
      toast.success(`Reservation status updated to ${nextStatus}`);
    } catch {
      toast.error('Failed to update status');
    } finally {
      setUpdating(null);
    }
  };

  useEffect(() => {
    const fetchReservations = async () => {
      try {
        const res = await axiosAuthInstance.get("/reservations/");
        setReservations(res.data);
        // ... inside fetchReservations
      } catch {
        // toast removed for fetching
      } finally {
        setLoading(false);
      }
    };
    fetchReservations();
  }, []);

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >,
  ) => {
    const { name, value } = e.target;
    setForm(prev => ({
      ...prev,
      [name]: name === "number_of_guests" ? parseInt(value) : value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.customer_name || !form.date || !form.time) {
      toast.error("Please fill in all required fields");
      return;
    }
    setSubmitting(true);
    try {
      if (editingItem) {
        const res = await axiosAuthInstance.patch(`/reservations/${editingItem.id}/`, form);
        setReservations(prev => prev.map(r => r.id === editingItem.id ? res.data : r));
        toast.success("Reservation updated!");
      } else {
        const res = await axiosAuthInstance.post("/reservations/", form);
        setReservations(prev => [res.data, ...prev]);
        toast.success("Reservation confirmed!");
      }
      setForm(INITIAL_FORM);
      setShowForm(false);
      setEditingItem(null);
    } catch (err: any) {
      const msg = err.response?.data?.detail || "Process failed. Please verify connectivity.";
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const statusColor = (status: string) => {
    switch (status?.toLowerCase()) {
      case "confirmed":
        return "bg-emerald-500/20 text-emerald-400 border-emerald-500/30";
      case "pending":
        return "bg-amber-500/20 text-amber-400 border-amber-500/30";
      case "completed":
        return "bg-blue-500/20 text-blue-400 border-blue-500/30";
      case "cancelled":
        return "bg-rose-500/20 text-rose-400 border-rose-500/30";
      default:
        return "bg-slate-500/20 text-slate-400 border-slate-500/30";
    }
  };

  const filteredReservations = reservations.filter(
    r =>
      statusFilter === "" ||
      r.status.toLowerCase() === statusFilter.toLowerCase(),
  );

  const totalPages =
    Math.ceil(filteredReservations.length / ITEMS_PER_PAGE) || 1;
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const paginatedReservations = filteredReservations.slice(
    startIndex,
    startIndex + ITEMS_PER_PAGE,
  );

  const canUpdateStatus = user?.role === "admin";

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* Page Actions */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-xl font-black text-slate-100">Reservations</h2>
          <p className="text-xs text-slate-500 mt-1">
            {filteredReservations.length} total bookings
          </p>
        </div>
        <div className="flex gap-3">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline">
                <Filter size={14} />
                {statusFilter === ""
                  ? "Filter Status"
                  : statusFilter.charAt(0).toUpperCase() +
                    statusFilter.slice(1)}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem
                onClick={() => {
                  setStatusFilter("");
                  setCurrentPage(1);
                }}
              >
                All Statuses
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => {
                  setStatusFilter("pending");
                  setCurrentPage(1);
                }}
              >
                Pending
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => {
                  setStatusFilter("confirmed");
                  setCurrentPage(1);
                }}
              >
                Confirmed
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => {
                  setStatusFilter("completed");
                  setCurrentPage(1);
                }}
              >
                Completed
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => {
                  setStatusFilter("cancelled");
                  setCurrentPage(1);
                }}
              >
                Cancelled
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <Button onClick={() => {
            setEditingItem(null);
            setForm(INITIAL_FORM);
            setShowForm(v => !v);
          }}>
            {showForm ? "Cancel" : "+ New Booking"}
          </Button>
        </div>
      </div>

      {/* New Booking Form */}
      {showForm && (
        <div className="glass p-8 animate-in slide-in-from-top duration-300 relative">
          <button
            onClick={() => setShowForm(false)}
            className="absolute top-4 right-4 text-slate-500 hover:text-white"
          >
            &times;
          </button>
          <h3 className="text-lg font-black mb-6 text-amber-500 uppercase tracking-wider">
            New Reservation
          </h3>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Name */}
            <div className="flex flex-col gap-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-slate-500">
                Guest Name *
              </label>
              <input
                name="customer_name"
                value={form.customer_name}
                onChange={handleChange}
                type="text"
                placeholder="John Doe"
                required
                className="bg-slate-900/50 border border-white/5 rounded-xl px-4 py-3 outline-none focus:border-amber-500 transition-all text-white placeholder:text-slate-600"
              />
            </div>

            {/* Date & Time */}
            <div className="grid grid-cols-2 gap-6">
              <div className="flex flex-col gap-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 flex items-center gap-1">
                  <Calendar size={10} /> Date *
                </label>
                <input
                  name="date"
                  value={form.date}
                  onChange={handleChange}
                  type="date"
                  required
                  min={new Date().toISOString().split("T")[0]}
                  className="bg-slate-900/50 border border-white/5 rounded-xl px-4 py-3 outline-none focus:border-amber-500 transition-all text-white"
                />
              </div>
              <div className="flex flex-col gap-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 flex items-center gap-1">
                  <Clock size={10} /> Time *
                </label>
                <input
                  name="time"
                  value={form.time}
                  onChange={handleChange}
                  type="time"
                  required
                  className="bg-slate-900/50 border border-white/5 rounded-xl px-4 py-3 outline-none focus:border-amber-500 transition-all text-white"
                />
              </div>
            </div>

            {/* Guests */}
            <div className="flex flex-col gap-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 flex items-center gap-1">
                <Users size={10} /> Guests
              </label>
              <select
                name="number_of_guests"
                value={form.number_of_guests}
                onChange={handleChange}
                className="bg-slate-900/50 border border-white/5 rounded-xl px-4 py-3 outline-none focus:border-amber-500 transition-all text-white appearance-none"
              >
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(n => (
                  <option key={n} value={n} className="bg-slate-900">
                    {n} {n === 1 ? "Guest" : "Guests"}
                  </option>
                ))}
              </select>
            </div>

            {/* Special Requests */}
            <div className="flex flex-col gap-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 flex items-center gap-1">
                <MessageSquare size={10} /> Special Requests
              </label>
              <textarea
                name="special_requests"
                value={form.special_requests}
                onChange={handleChange}
                placeholder="Allergies, seat preferences, occasion..."
                className="bg-slate-900/50 border border-white/5 rounded-xl px-4 py-3 outline-none focus:border-amber-500 transition-all text-white h-24 resize-none placeholder:text-slate-600"
              />
            </div>

            <div className="flex gap-4 pt-2">
              <Button
                type="submit"
                disabled={submitting}
                className="flex-1 py-3 uppercase tracking-widest text-xs"
              >
                {submitting ? (
                  <span className="flex items-center justify-center gap-2">
                    <span className="w-4 h-4 border-2 border-black/30 border-t-black rounded-full animate-spin" />
                    Saving...
                  </span>
                ) : (
                  <span className="flex items-center justify-center gap-2">
                    {editingItem ? "Update Details" : "Confirm Booking"}
                  </span>
                )}
              </Button>
            </div>
          </form>
        </div>
      )}

      {/* Reservations List */}
      <div className="glass p-6">
        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3].map(i => (
              <div
                key={i}
                className="h-16 bg-slate-700/30 rounded-xl animate-pulse"
              />
            ))}
          </div>
        ) : filteredReservations.length === 0 ? (
          <div className="text-center py-16">
            <Calendar size={48} className="mx-auto text-slate-600 mb-4" />
            <p className="text-slate-500 font-bold">
              No reservations match the filter
            </p>
          </div>
        ) : (
          <div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-white/5 text-slate-500 text-xs font-bold uppercase tracking-widest">
                    <th className="pb-4 px-2">Guest</th>
                    <th className="pb-4 px-2">Date</th>
                    <th className="pb-4 px-2">Time</th>
                    <th className="pb-4 px-2">Guests</th>
                    <th className="pb-4 px-2">Status</th>
                    <th className="pb-4 px-2">Notes</th>
                    <th className="pb-4 px-2">Updated By</th>
                    <th className="pb-4 px-2 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {paginatedReservations.map(r => (
                    <tr
                      key={r.id}
                      className="hover:bg-white/[0.03] transition-all"
                    >
                      <td className="py-4 font-bold text-slate-100 px-2">
                        {r.customer_name}
                      </td>
                      <td className="py-4 text-slate-400 text-sm px-2">{r.date}</td>
                      <td className="py-4 text-slate-400 text-sm px-2">{r.time}</td>
                      <td className="py-4 text-slate-300 font-bold px-2">
                        {r.number_of_guests}
                      </td>
                      <td className="py-4 px-2">
                        {canUpdateStatus ? (
                          <div className="inline-block relative">
                            <select
                              disabled={updating === r.id}
                              value={r.status}
                              onChange={(e) => updateStatus(r.id, e.target.value)}
                              className="bg-slate-900 border border-white/10 text-slate-300 text-[10px] font-black uppercase tracking-widest rounded-lg px-3 py-2 outline-none cursor-pointer hover:border-amber-500/50 transition-all appearance-none pr-8 disabled:opacity-50"
                            >
                              {["Pending", "Confirmed", "Completed", "Cancelled"].map(s => (
                                <option key={s} value={s}>{s}</option>
                              ))}
                            </select>
                            <div className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 flex items-center text-slate-500">
                              ▼
                            </div>
                          </div>
                        ) : (
                          <span
                            className={`px-3 py-1 rounded-full text-[10px] font-black tracking-widest uppercase border ${statusColor(r.status)}`}
                          >
                            {r.status}
                          </span>
                        )}
                      </td>
                      <td className="py-4 max-w-[180px] truncate text-slate-500 text-xs px-2">
                        {r.special_requests || "—"}
                      </td>
                      <td className="py-4 text-slate-500 text-[10px] font-black uppercase tracking-widest px-2">
                        {r.updated_by_username || "—"}
                      </td>
                      <td className="py-4 px-2 text-right">
                        <button
                          onClick={() => {
                            setEditingItem(r);
                            setForm({
                              customer_name: r.customer_name,
                              date: r.date,
                              time: r.time,
                              number_of_guests: r.number_of_guests,
                              special_requests: r.special_requests || ""
                            });
                            setShowForm(true);
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                          }}
                          className="p-2 text-slate-500 hover:text-amber-500 transition-all font-black text-[10px] uppercase tracking-widest border border-white/5 rounded-lg hover:border-amber-500/30"
                        >
                          Modify
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
                {totalPages > 1 && (
                  <PaginationFooter
                    currentPage={currentPage}
                    totalPages={totalPages}
                    setCurrentPage={setCurrentPage}
                    colSpan={6}
                  />
                )}
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Reservation;
