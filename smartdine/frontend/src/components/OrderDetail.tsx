import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { axiosAuthInstance } from '../api/axiosSetup';
import {
  ArrowLeft, Clock, ChefHat, CheckCircle,
  XCircle, Save, Receipt
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

// ── Types ─────────────────────────────────────────────────────────────────────
interface OrderItem {
  id: number;
  menu_item: number;
  menu_item_details?: { id: number; name: string; price: string };
  quantity: number;
  price: string;
}

interface Order {
  id: number;
  user: number | null;
  guest_name?: string;
  table_number: string;
  total_price: string;
  status: string;
  items: OrderItem[];
  created_at: string;
  updated_at?: string;
}

// ── Constants ─────────────────────────────────────────────────────────────────
const ALL_STATUSES = ['Pending', 'Preparing', 'Ready', 'Served', 'Cancelled'];

const STATUS_META: Record<string, { color: string; icon: React.ReactNode }> = {
  Pending:   { color: 'bg-amber-500/20 text-amber-400 border-amber-500/30',      icon: <Clock size={13} /> },
  Preparing: { color: 'bg-blue-500/20 text-blue-400 border-blue-500/30',         icon: <ChefHat size={13} /> },
  Ready:     { color: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30', icon: <CheckCircle size={13} /> },
  Served:    { color: 'bg-teal-500/20 text-teal-400 border-teal-500/30',         icon: <CheckCircle size={13} /> },
  Cancelled: { color: 'bg-rose-500/20 text-rose-400 border-rose-500/30',         icon: <XCircle size={13} /> },
};

const formatDate = (iso?: string) =>
  iso
    ? new Date(iso).toLocaleString('en-NP', {
        weekday: 'long', day: '2-digit', month: 'long', year: 'numeric',
        hour: '2-digit', minute: '2-digit',
      })
    : '—';

// ── Component ─────────────────────────────────────────────────────────────────
const OrderDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [order, setOrder]           = useState<Order | null>(null);
  const [loading, setLoading]       = useState(true);
  const [saving, setSaving]         = useState(false);
  const [selectedStatus, setSelectedStatus] = useState('');

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await axiosAuthInstance.get(`/orders/${id}/`);
        setOrder(res.data);
        setSelectedStatus(res.data.status);
      } catch {
        toast.error('Order not found');
        navigate('/admin/orders');
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, [id, navigate]);

  const handleSave = async () => {
    if (!order || selectedStatus === order.status) return;
    setSaving(true);
    try {
      const res = await axiosAuthInstance.patch(`/orders/${id}/`, { status: selectedStatus });
      setOrder(res.data);
      toast.success(`Order #${id} updated to ${selectedStatus}`);
    } catch {
      toast.error('Failed to update order');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-10 h-10 border-4 border-amber-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!order) return null;

  const meta = STATUS_META[order.status] ?? STATUS_META['Pending'];
  const isPaymentDone = order.status === 'Served';
  const canUpdateStatus = user?.role === 'admin' || user?.role === 'staff';

  return (
    <div className="space-y-8 animate-in fade-in duration-400 max-w-4xl">
      {/* Back button */}
      <button
        onClick={() => navigate('/admin/orders')}
        className="flex items-center gap-2 text-slate-400 hover:text-amber-500 text-sm font-bold transition-all"
      >
        <ArrowLeft size={16} /> Back to Order History
      </button>

      {/* Title row */}
      <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
        <div>
          <h2 className="text-3xl font-black text-slate-100 tracking-tighter">
            Order <span className="text-amber-500">#{order.id}</span>
          </h2>
          <p className="text-slate-500 text-sm mt-1">{formatDate(order.created_at)}</p>
        </div>
        <span className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-black tracking-widest uppercase border ${meta.color}`}>
          {meta.icon} {order.status}
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left column — Order information */}
        <div className="lg:col-span-2 space-y-6">
          {/* Order Info */}
          <div className="glass p-6 space-y-4">
            <h3 className="text-xs font-black uppercase tracking-widest text-slate-500 mb-4">Order Information</h3>
            <div className="grid grid-cols-2 gap-6">
              <div>
                <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Table</p>
                <p className="text-lg font-black text-slate-100">Table {order.table_number}</p>
              </div>
              <div>
                <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Customer</p>
                <p className="text-lg font-black text-slate-100">
                  {order.guest_name || (order.user ? `User #${order.user}` : 'Guest')}
                </p>
              </div>
              <div>
                <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Total Amount</p>
                <p className="text-2xl font-black text-amber-400">
                  NRS {parseFloat(order.total_price).toFixed(2)}
                </p>
              </div>
              <div>
                <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Payment</p>
                {isPaymentDone ? (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[9px] font-black tracking-widest uppercase border bg-emerald-500/15 text-emerald-400 border-emerald-500/30">
                    <CheckCircle size={10} /> Completed
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[9px] font-black tracking-widest uppercase border bg-slate-500/10 text-slate-500 border-slate-500/20">
                    Pending
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Order Items */}
          <div className="glass p-6">
            <h3 className="text-xs font-black uppercase tracking-widest text-slate-500 mb-6">
              Items ({order.items.length})
            </h3>
            <div className="space-y-3">
              {order.items.map(item => (
                <div key={item.id} className="flex items-center justify-between py-3 border-b border-white/5 last:border-0">
                  <div className="flex items-center gap-4">
                    <span className="w-8 h-8 rounded-lg bg-amber-500/10 flex items-center justify-center text-amber-500 font-black text-sm">
                      {item.quantity}×
                    </span>
                    <span className="text-slate-200 font-bold text-sm">
                      {item.menu_item_details?.name ?? `Item #${item.menu_item}`}
                    </span>
                  </div>
                  <div className="text-right">
                    <p className="text-slate-400 text-xs">
                      NRS {parseFloat(item.price).toFixed(2)} each
                    </p>
                    <p className="text-amber-400 font-black text-sm">
                      NRS {(parseFloat(item.price) * item.quantity).toFixed(2)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
            {/* Total */}
            <div className="flex justify-between items-center mt-6 pt-4 border-t border-white/10">
              <span className="text-slate-400 font-bold text-sm">Grand Total</span>
              <span className="text-2xl font-black text-amber-400">
                NRS {parseFloat(order.total_price).toFixed(2)}
              </span>
            </div>
          </div>
        </div>

        {/* Right column — Update status */}
        <div className="space-y-6">
          {/* Update Status */}
          {canUpdateStatus && (
            <div className="glass p-6 space-y-4">
              <h3 className="text-xs font-black uppercase tracking-widest text-slate-500">Update Status</h3>
              <div className="space-y-2">
                {ALL_STATUSES.map(s => {
                  const m = STATUS_META[s];
                  return (
                    <button
                      key={s}
                      onClick={() => setSelectedStatus(s)}
                      className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all border text-left ${
                        selectedStatus === s
                          ? `${m.color} border-current`
                          : 'text-slate-400 border-white/5 hover:border-white/10 hover:bg-white/5'
                      }`}
                    >
                      <span className={selectedStatus === s ? '' : 'opacity-40'}>{m.icon}</span>
                      {s}
                      {selectedStatus === s && (
                        <span className="ml-auto text-[9px] font-black tracking-widest uppercase opacity-70">Selected</span>
                      )}
                    </button>
                  );
                })}
              </div>
              <button
                onClick={handleSave}
                disabled={saving || selectedStatus === order.status}
                className="w-full btn-primary py-3 text-xs font-black uppercase tracking-widest flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {saving ? (
                  <span className="w-4 h-4 border-2 border-black/30 border-t-black rounded-full animate-spin" />
                ) : (
                  <Save size={14} />
                )}
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          )}

          {/* Payment receipt panel */}
          <div className="glass p-6 space-y-4">
            <h3 className="text-xs font-black uppercase tracking-widest text-slate-500 flex items-center gap-2">
              <Receipt size={12} /> Payment Summary
            </h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-500">Subtotal</span>
                <span className="text-slate-300 font-bold">NRS {parseFloat(order.total_price).toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Tax (0%)</span>
                <span className="text-slate-400">NRS 0.00</span>
              </div>
              <div className="flex justify-between pt-3 border-t border-white/10">
                <span className="text-slate-200 font-black">Total Due</span>
                <span className="text-amber-400 font-black text-lg">NRS {parseFloat(order.total_price).toFixed(2)}</span>
              </div>
            </div>
            <div className={`mt-2 p-3 rounded-xl text-center text-[10px] font-black uppercase tracking-wider ${
              isPaymentDone
                ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                : 'bg-slate-500/10 text-slate-500 border border-slate-500/20'
            }`}>
              {isPaymentDone ? '✓ Payment Collected' : 'Payment Pending — Collect at Counter'}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderDetail;
