import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { axiosAuthInstance } from '../api/axiosSetup';
import {
  Clock, ChefHat, CheckCircle, XCircle,
  Eye, Filter, RefreshCw, Receipt
} from 'lucide-react';
import toast from 'react-hot-toast';

import { PaginationFooter } from './Pagination';

// ... other imports ...

// ── Types ─────────────────────────────────────────────────────────────────────
interface OrderItem {
  id: number;
  menu_item: number;
  menu_item_details?: { id: number; name: string; price: string };
  quantity: number;
  price: string;
}

export interface Order {
  id: number;
  user: number | null;
  guest_name?: string;
  table_number: string;
  total_price: string;
  status: string;
  items: OrderItem[];
  created_at: string;
  updated_at: string;
  updated_by_username?: string;
  payment_status?: string; // might not exist in model; handled gracefully
}

// ── Status config ─────────────────────────────────────────────────────────────
const ALL_STATUSES = ['All', 'Pending', 'Preparing', 'Ready', 'Served', 'Cancelled'];

const STATUS_META: Record<string, { color: string; icon: React.ReactNode }> = {
  Pending:   { color: 'bg-amber-500/20 text-amber-400 border-amber-500/30',   icon: <Clock size={11} /> },
  Preparing: { color: 'bg-blue-500/20 text-blue-400 border-blue-500/30',     icon: <ChefHat size={11} /> },
  Ready:     { color: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30', icon: <CheckCircle size={11} /> },
  Served:    { color: 'bg-teal-500/20 text-teal-400 border-teal-500/30',     icon: <CheckCircle size={11} /> },
  Cancelled: { color: 'bg-rose-500/20 text-rose-400 border-rose-500/30',     icon: <XCircle size={11} /> },
};

const formatDate = (iso: string) =>
  new Date(iso).toLocaleString('en-NP', {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });

const formatItems = (items: OrderItem[]) => {
  if (!Array.isArray(items) || items.length === 0) return '—';
  return items.map(i => `${i.quantity}× ${i.menu_item_details?.name ?? `Item #${i.menu_item}`}`).join(', ');
};

// ── Component ─────────────────────────────────────────────────────────────────
const OrderHistory: React.FC = () => {
  const navigate = useNavigate();
  const [orders, setOrders]         = useState<Order[]>([]);
  const [loading, setLoading]       = useState(true);
  const [filter, setFilter]         = useState('All');
  const [search, setSearch]         = useState('');

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    try {
      const res = await axiosAuthInstance.get('/orders/');
      setOrders(res.data);
    } catch {
      // no toast
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchOrders(); }, [fetchOrders]);

  const [currentPage, setCurrentPage] = useState(1);
  const ITEMS_PER_PAGE = 6;

  // ── Filtering ─────────────────────────────────────────────────────────────
  const filtered = orders.filter(o => {
    const matchStatus = filter === 'All' || o.status === filter;
    const q = search.toLowerCase();
    const matchSearch =
      !q ||
      String(o.id).includes(q) ||
      o.table_number.toLowerCase().includes(q) ||
      (o.guest_name ?? '').toLowerCase().includes(q) ||
      formatItems(o.items).toLowerCase().includes(q);
    return matchStatus && matchSearch;
  });

  const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE) || 1;
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const paginatedOrders = filtered.slice(startIndex, startIndex + ITEMS_PER_PAGE);

  useEffect(() => {
    setCurrentPage(1);
  }, [filter, search]);

  // ── Summary counts ────────────────────────────────────────────────────────
  const counts = ALL_STATUSES.filter(s => s !== 'All').reduce<Record<string, number>>((acc, s) => {
    acc[s] = orders.filter(o => o.status === s).length;
    return acc;
  }, {});

  const isPaymentComplete = (o: Order) =>
    o.status === 'Served' || o.status === 'Cancelled';

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between gap-4">
        <div>
          <h2 className="text-xl font-black text-slate-100">Order History</h2>
          <p className="text-xs text-slate-500 mt-1">{orders.length} total orders</p>
        </div>
        <button
          onClick={fetchOrders}
          className="flex items-center gap-2 glass px-4 py-2 rounded-xl text-xs font-bold text-slate-400 hover:text-amber-500 transition-all border border-white/5 self-start"
        >
          <RefreshCw size={13} className={loading ? 'animate-spin' : ''} />
          Refresh
        </button>
      </div>

      {/* Summary badges */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {ALL_STATUSES.filter(s => s !== 'All').map(s => {
          const meta = STATUS_META[s];
          return (
            <button
              key={s}
              onClick={() => setFilter(s === filter ? 'All' : s)}
              className={`glass p-4 rounded-xl text-left transition-all border ${
                filter === s
                  ? 'border-amber-500/40 bg-amber-500/5'
                  : 'border-white/5 hover:border-white/10'
              }`}
            >
              <div className="text-2xl font-black text-slate-100">{counts[s] ?? 0}</div>
              <div className={`mt-1 inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[9px] font-black tracking-widest uppercase border ${meta.color}`}>
                {meta.icon} {s}
              </div>
            </button>
          );
        })}
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
        {/* Status tabs */}
        <div className="flex gap-2 flex-wrap">
          <Filter size={14} className="text-slate-500 self-center" />
          {ALL_STATUSES.map(s => (
            <button
              key={s}
              onClick={() => setFilter(s)}
              className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${
                filter === s
                  ? 'bg-amber-500 text-black'
                  : 'bg-white/5 text-slate-400 hover:bg-white/10'
              }`}
            >
              {s}
            </button>
          ))}
        </div>

        {/* Search */}
        <input
          type="text"
          placeholder="Search by ID, table, items..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="ml-auto bg-slate-900/50 border border-white/5 rounded-xl px-4 py-2 text-sm text-white outline-none focus:border-amber-500 transition-all placeholder:text-slate-600 w-full sm:w-64"
        />
      </div>

      {/* Table */}
      <div className="glass p-0 overflow-hidden">
        {loading ? (
          <div className="p-8 space-y-4">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="h-14 bg-slate-700/30 rounded-xl animate-pulse" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-20 text-center">
            <Receipt size={48} className="mx-auto text-slate-700 mb-4" />
            <p className="text-slate-500 font-bold">No orders match your filter</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-white/5 text-slate-500 text-[10px] font-black uppercase tracking-widest">
                  <th className="px-6 py-4">Order</th>
                  <th className="px-6 py-4">Table</th>
                  <th className="px-6 py-4">Items</th>
                  <th className="px-6 py-4">Total</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Payment</th>
                  <th className="px-6 py-4">Date</th>
                  <th className="px-6 py-4">Updated By</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.04]">
                {paginatedOrders.map(order => {
                  const meta = STATUS_META[order.status] ?? STATUS_META['Pending'];
                  const paid = isPaymentComplete(order);
                  return (
                    <tr key={order.id} className="hover:bg-white/[0.02] transition-all group">
                      <td className="px-6 py-4 font-mono text-amber-500 font-bold text-sm">
                        #{order.id}
                      </td>
                      <td className="px-6 py-4 text-sm font-bold text-slate-200">
                        Table {order.table_number}
                      </td>
                      <td className="px-6 py-4 text-slate-400 text-xs max-w-[180px] truncate">
                        <span title={formatItems(order.items)}>{formatItems(order.items)}</span>
                      </td>
                      <td className="px-6 py-4 font-black text-amber-400 text-sm">
                        NRS {parseFloat(order.total_price).toFixed(2)}
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[9px] font-black tracking-widest uppercase border ${meta.color}`}>
                          {meta.icon} {order.status}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        {paid ? (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[9px] font-black tracking-widest uppercase border bg-emerald-500/15 text-emerald-400 border-emerald-500/30">
                            <CheckCircle size={9} /> Completed
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[9px] font-black tracking-widest uppercase border bg-slate-500/10 text-slate-500 border-slate-500/20">
                            Pending
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-slate-500 text-xs whitespace-nowrap">
                        {formatDate(order.created_at)}
                      </td>
                      <td className="px-6 py-4 text-slate-500 text-xs whitespace-nowrap">
                        {order.updated_by_username || '—'}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button
                          onClick={() => navigate(`/admin/orders/${order.id}`)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-700/50 hover:bg-amber-500/20 hover:text-amber-400 text-slate-400 text-[10px] font-black tracking-widest uppercase transition-all border border-white/5 hover:border-amber-500/30"
                        >
                          <Eye size={12} /> View
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
              {totalPages > 1 && (
                <PaginationFooter currentPage={currentPage} totalPages={totalPages} setCurrentPage={setCurrentPage} colSpan={8} />
              )}
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default OrderHistory;
