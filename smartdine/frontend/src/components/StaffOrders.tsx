import React, { useEffect, useState, useCallback } from 'react';
import { axiosAuthInstance } from '../api/axiosSetup';
import { RefreshCw, CheckCircle, Clock, ChefHat, Filter, Search, X, Plus, Edit2, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { PaginationFooter } from './Pagination';
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from './DropdownMenu';
import { Button } from './Button';

interface OrderItem {
  id: number;
  menu_item: number;
  menu_item_details?: { name: string; price: string };
  quantity: number;
  price: string;
}

interface Order {
  id: number;
  table_number: number | string;
  items: OrderItem[] | string;
  total_price: string;
  status: string;
  created_at?: string;
}

interface MenuItem {
  id: number;
  name: string;
  price: number;
}

const formatItems = (items: OrderItem[] | string): string => {
  if (typeof items === 'string') return items;
  if (!Array.isArray(items) || items.length === 0) return '—';
  return items
    .map(i => {
      const name = i.menu_item_details?.name ?? `Item #${i.menu_item}`;
      return `${i.quantity}× ${name}`;
    })
    .join(', ');
};

const STATUS_CONFIG: Record<string, { label: string; color: string; icon: React.ReactNode }> = {
  pending:   { label: 'Pending',   color: 'bg-amber-500/20 text-amber-400 border-amber-500/30',   icon: <Clock size={12} /> },
  preparing: { label: 'Preparing', color: 'bg-blue-500/20 text-blue-400 border-blue-500/30',     icon: <ChefHat size={12} /> },
  ready:     { label: 'Ready',     color: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30', icon: <CheckCircle size={12} /> },
  served:    { label: 'Served',    color: 'bg-slate-500/20 text-slate-400 border-slate-500/30',   icon: <CheckCircle size={12} /> },
  cancelled: { label: 'Cancelled', color: 'bg-rose-500/20 text-rose-400 border-rose-500/30',     icon: <X size={12} /> },
};

const ALL_STATUSES = ['All', 'Pending', 'Preparing', 'Ready', 'Served'];
const UPDATE_STATUSES = ['Pending', 'Preparing', 'Ready', 'Served', 'Cancelled'];

const StaffOrders: React.FC = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState<number | null>(null);
  
  const [filter, setFilter] = useState('All');
  const [search, setSearch] = useState('');

  // Modals
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [showOrderModal, setShowOrderModal] = useState(false);
  const [editingOrder, setEditingOrder] = useState<Order | null>(null);

  // New/Edit Order State
  const [tableNumber, setTableNumber] = useState<string>('');
  const [orderItems, setOrderItems] = useState<{menu_item: number, quantity: number}[]>([]);

  const fetchOrders = useCallback(async () => {
    try {
      const res = await axiosAuthInstance.get('/orders/');
      setOrders(res.data);
    } catch {
      // Quiet fail for auto-refresh
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchMenu = async () => {
    try {
      const res = await axiosAuthInstance.get('/menu-items/');
      setMenuItems(res.data);
    } catch (err) {
      console.error("Failed to fetch menu for ordering", err);
    }
  };

  useEffect(() => {
    fetchOrders();
    fetchMenu();
    const interval = setInterval(fetchOrders, 30_000);
    return () => clearInterval(interval);
  }, [fetchOrders]);

  const updateStatus = async (order: Order, nextStatus: string) => {
    if (!nextStatus || order.status.toLowerCase() === nextStatus.toLowerCase()) return;
    setUpdating(order.id);
    try {
      await axiosAuthInstance.patch(`/orders/${order.id}/`, { status: nextStatus });
      setOrders(prev =>
        prev.map(o => o.id === order.id ? { ...o, status: nextStatus } : o)
      );
      toast.success(`Order #${order.id} is now ${nextStatus}`);
    } catch {
      toast.error('Failed to update status');
    } finally {
      setUpdating(null);
    }
  };

  const handleOrderSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (orderItems.length === 0) return toast.error("Select at least one item");

    try {
      const payload = {
        table_number: tableNumber,
        items: orderItems,
        status: editingOrder ? editingOrder.status : 'Pending'
      };

      if (editingOrder) {
        const res = await axiosAuthInstance.put(`/orders/${editingOrder.id}/`, payload);
        setOrders(prev => prev.map(o => o.id === editingOrder.id ? res.data : o));
        toast.success("Order updated successfully");
      } else {
        const res = await axiosAuthInstance.post('/orders/', payload);
        setOrders(prev => [res.data, ...prev]);
        toast.success("New order created");
      }
      setShowOrderModal(false);
    } catch (err) {
      toast.error("Failed to save order");
    }
  };

  const deleteOrder = async (id: number) => {
    if (!window.confirm("Delete this order record permanently?")) return;
    try {
      await axiosAuthInstance.delete(`/orders/${id}/`);
      setOrders(prev => prev.filter(o => o.id !== id));
      toast.success("Order deleted");
    } catch {
      toast.error("Delete failed");
    }
  };

  const openNewOrder = () => {
    setEditingOrder(null);
    setTableNumber('');
    setOrderItems([]);
    setShowOrderModal(true);
  };

  const openEditOrder = (o: Order) => {
    setEditingOrder(o);
    setTableNumber(String(o.table_number));
    if (Array.isArray(o.items)) {
      setOrderItems(o.items.map(i => ({ menu_item: i.menu_item, quantity: i.quantity })));
    } else {
      setOrderItems([]);
    }
    setShowOrderModal(true);
  };

  const statusKey = (s: string) => s?.toLowerCase() as keyof typeof STATUS_CONFIG;

  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const filteredOrders = orders.filter(o => {
    const matchStatus = filter === 'All' || o.status.toLowerCase() === filter.toLowerCase();
    const q = search.toLowerCase();
    const matchSearch =
      !q ||
      String(o.table_number).toLowerCase().includes(q) ||
      String(o.id).includes(q) ||
      (Array.isArray(o.items) && o.items.some(i => i.menu_item_details?.name.toLowerCase().includes(q)));
    return matchStatus && matchSearch;
  });

  const totalPages = Math.ceil(filteredOrders.length / pageSize) || 1;
  const startIndex = (currentPage - 1) * pageSize;
  const paginatedOrders = filteredOrders.slice(startIndex, startIndex + pageSize);

  useEffect(() => {
    setCurrentPage(1);
  }, [filter, search, pageSize]);

  return (
    <div className="space-y-6 animate-in slide-in-from-left duration-500">
      {/* Header */}
      <div className="flex justify-between items-center bg-slate-900/40 p-6 rounded-[32px] border border-white/5">
        <div>
          <h2 className="text-2xl font-black text-slate-100 uppercase tracking-tighter">Live Order Suite</h2>
          <p className="text-xs text-slate-500 mt-1 font-bold uppercase tracking-[0.2em]">Management & Fulfillment Dashboard</p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={openNewOrder}
            className="flex items-center gap-2 bg-amber-500 text-black px-5 py-2.5 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-amber-400 transition-all shadow-lg shadow-amber-500/20 active:scale-95"
          >
            <Plus size={14} /> New Order
          </button>
          <button
            onClick={fetchOrders}
            className="p-2.5 glass text-slate-400 hover:text-amber-500 border border-white/5 rounded-2xl transition-all active:scale-95"
          >
            <RefreshCw size={18} className={loading ? 'animate-spin' : ''} />
          </button>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center justify-between glass p-5 relative z-[40]">
        <div className="flex gap-4 items-center flex-wrap">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" className="min-w-[160px] border-white/10 hover:border-amber-500/30 text-[10px] uppercase font-black tracking-widest py-6">
                <Filter size={14} className="mr-2 text-amber-500" />
                {filter === "All" ? "Filter Status" : filter}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="bg-slate-950/95 backdrop-blur-xl border-white/10 p-2 min-w-[180px] shadow-2xl z-[100]">
              {ALL_STATUSES.map((s) => (
                <DropdownMenuItem
                  key={s}
                  onClick={() => setFilter(s)}
                  className="rounded-xl px-4 py-3 text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-amber-500 hover:bg-white/5 cursor-pointer"
                >
                  {s}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          <div className="flex items-center gap-3 glass bg-white/5 px-4 py-2.5 rounded-2xl border border-white/5">
             <span className="text-[9px] font-black uppercase text-slate-500 tracking-widest">Page Size</span>
             <select 
               value={pageSize} 
               onChange={(e) => setPageSize(Number(e.target.value))}
               className="bg-transparent border-none text-slate-300 text-[10px] font-black outline-none cursor-pointer"
             >
                <option value={10} className="bg-slate-950">10</option>
                <option value={20} className="bg-slate-950">20</option>
                <option value={30} className="bg-slate-950">30</option>
             </select>
          </div>
        </div>

        <div className="relative w-full lg:w-96">
          <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            placeholder="Search Meal, Order ID, or Table..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full bg-slate-900/60 border border-white/10 rounded-2xl pl-12 pr-5 py-4 text-xs text-slate-100 outline-none focus:border-amber-500/50 transition-all placeholder:text-slate-600 font-medium"
          />
        </div>
      </div>

      {/* Table */}
      <div className="glass p-6 relative z-10 overflow-hidden rounded-[32px] border border-white/5 shadow-xl shadow-black/20">
        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3, 4, 5].map(i => (
               <div key={i} className="h-16 bg-white/[0.02] rounded-2xl animate-pulse" />
            ))}
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="text-center py-20 bg-white/[0.01] rounded-[24px]">
            <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-6">
              <ChefHat size={40} className="text-slate-700" />
            </div>
            <p className="text-slate-500 font-bold uppercase tracking-[0.3em] text-[10px]">No Order Traffic Detected</p>
          </div>
        ) : (
          <div className="overflow-x-auto scroller-hide">
            <table className="w-full text-left border-separate border-spacing-y-4">
              <thead>
                <tr className="text-slate-500 text-[10px] font-black uppercase tracking-[0.2em] px-4">
                  <th className="pb-2 px-6">Identity</th>
                  <th className="pb-2 px-2">Composition</th>
                  <th className="pb-2 px-2">Valuation</th>
                  <th className="pb-2 px-2">Status Flag</th>
                  <th className="pb-2 px-6 text-right">Utility</th>
                </tr>
              </thead>
              <tbody>
                {paginatedOrders.map(order => {
                  const sk = statusKey(order.status);
                  const cfg = STATUS_CONFIG[sk] ?? STATUS_CONFIG['pending'];
                  
                  return (
                    <tr key={order.id} className="group glass-card hover:bg-white/[0.05] transition-all duration-300">
                      <td className="py-5 px-6 rounded-l-[24px] border-l border-white/5">
                         <div className="flex flex-col">
                            <span className="font-mono text-amber-500 text-xs font-black">ORDER ID: {order.id}</span>
                            <span className="text-sm font-black text-slate-100 mt-0.5">Table {order.table_number}</span>
                         </div>
                      </td>
                      <td className="py-5 px-2 max-w-[280px]">
                        <p className="truncate text-slate-400 text-[11px] font-medium leading-relaxed" title={formatItems(order.items)}>
                          {formatItems(order.items)}
                        </p>
                      </td>
                      <td className="py-5 px-2">
                        <span className="font-black text-amber-500 text-sm">NRS {parseFloat(order.total_price).toFixed(2)}</span>
                      </td>
                      <td className="py-5 px-2">
                        <span className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-[9px] font-black tracking-widest uppercase border ${cfg.color} shadow-sm`}>
                          {cfg.icon}
                          {cfg.label || order.status}
                        </span>
                      </td>
                      <td className="py-5 px-6 text-right rounded-r-[24px] border-r border-white/5">
                        <div className="flex items-center justify-end gap-2.5">
                          <button 
                            onClick={() => setSelectedOrder(order)}
                            className="p-2.5 glass bg-white/5 text-slate-400 hover:text-white border border-white/5 rounded-xl transition-all hover:scale-110 active:scale-95"
                            title="Inspect"
                          >
                             <Search size={14} />
                          </button>
                          <button 
                            onClick={() => openEditOrder(order)}
                            className="p-2.5 glass bg-white/5 text-slate-400 hover:text-amber-500 border border-white/5 rounded-xl transition-all hover:scale-110 active:scale-95"
                            title="Edit"
                          >
                             <Edit2 size={14} />
                          </button>
                          <button 
                            onClick={() => deleteOrder(order.id)}
                            className="p-2.5 glass bg-white/5 text-slate-400 hover:text-rose-500 border border-white/5 rounded-xl transition-all hover:scale-110 active:scale-95"
                            title="Delete"
                          >
                             <Trash2 size={14} />
                          </button>
                          
                          <div className="relative ml-2">
                            <select
                              disabled={updating === order.id}
                              value={order.status.charAt(0).toUpperCase() + order.status.slice(1).toLowerCase()}
                              onChange={(e) => updateStatus(order, e.target.value)}
                              className="bg-slate-900 border border-white/10 text-slate-300 text-[9px] font-black uppercase tracking-widest rounded-xl px-4 py-2.5 outline-none cursor-pointer hover:border-amber-500/50 transition-all appearance-none pr-9 disabled:opacity-50"
                            >
                              {UPDATE_STATUSES.map(s => (
                                <option key={s} value={s} className="bg-slate-950">{s}</option>
                              ))}
                            </select>
                            <div className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 flex items-center text-slate-600 text-[8px]">
                              ▼
                            </div>
                          </div>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            <div className="mt-8 pt-6 border-t border-white/5">
              <PaginationFooter currentPage={currentPage} totalPages={totalPages} setCurrentPage={setCurrentPage} colSpan={5} />
            </div>
          </div>
        )}
      </div>

      {/* Order Entry/Edit Modal */}
      {showOrderModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
          <div className="absolute inset-0 bg-black/80 backdrop-blur-md" onClick={() => setShowOrderModal(false)} />
          <div className="relative glass p-8 rounded-[40px] w-full max-w-2xl border border-white/10 shadow-2xl animate-in zoom-in-95 duration-200 bg-slate-900/90 overflow-hidden">
             <header className="flex justify-between items-center mb-8">
                <div>
                   <h3 className="text-2xl font-black text-slate-100 uppercase tracking-tighter">
                      {editingOrder ? `Modify Order #${editingOrder.id}` : 'Manual Order Entry'}
                   </h3>
                   <p className="text-xs text-slate-500 uppercase font-bold tracking-widest mt-1">Order Logistics Protocol</p>
                </div>
                <button onClick={() => setShowOrderModal(false)} className="p-2 text-slate-500 hover:text-white transition-all"><X size={24} /></button>
             </header>

             <form onSubmit={handleOrderSubmit} className="space-y-6">
                <div className="space-y-2">
                   <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest ml-1">Terminal Table Allocation</label>
                   <input 
                      required 
                      type="text" 
                      value={tableNumber} 
                      onChange={e => setTableNumber(e.target.value)}
                      placeholder="e.g. 15, V1, Patio-2"
                      className="w-full bg-slate-950 border border-white/10 rounded-2xl px-5 py-4 text-sm text-slate-100 font-bold outline-none focus:border-amber-500 transition-all"
                   />
                </div>

                <div className="space-y-4">
                   <div className="flex justify-between items-center">
                      <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest ml-1">Composition Manifest</label>
                      <button 
                        type="button"
                        onClick={() => setOrderItems([...orderItems, { menu_item: menuItems[0]?.id || 0, quantity: 1 }])}
                        className="text-[9px] font-black uppercase text-amber-500 hover:text-amber-400 flex items-center gap-1.5"
                      >
                        <Plus size={12} /> Append Item
                      </button>
                   </div>
                   
                   <div className="max-h-60 overflow-y-auto pr-2 space-y-3 scroller-hide">
                      {orderItems.map((item, idx) => (
                         <div key={idx} className="flex gap-3 items-center glass bg-white/5 p-3 rounded-2xl border border-white/5">
                            <select 
                               value={item.menu_item}
                               onChange={e => {
                                  const newItems = [...orderItems];
                                  newItems[idx].menu_item = Number(e.target.value);
                                  setOrderItems(newItems);
                               }}
                               className="flex-1 bg-slate-950 border border-white/10 rounded-xl px-4 py-2 text-xs text-slate-200 outline-none"
                            >
                               {menuItems.map(m => (
                                  <option key={m.id} value={m.id} className="bg-slate-950">{m.name} - NRS {m.price}</option>
                               ))}
                            </select>
                            <input 
                               type="number" 
                               min="1"
                               value={item.quantity}
                               onChange={e => {
                                  const newItems = [...orderItems];
                                  newItems[idx].quantity = Number(e.target.value);
                                  setOrderItems(newItems);
                               }}
                               className="w-20 bg-slate-950 border border-white/10 rounded-xl px-3 py-2 text-xs text-center text-slate-100 font-bold outline-none"
                            />
                            <button 
                               type="button"
                               onClick={() => setOrderItems(orderItems.filter((_, i) => i !== idx))}
                               className="p-2 text-rose-500 hover:bg-rose-500/10 rounded-lg transition-all"
                            >
                               <Trash2 size={16} />
                            </button>
                         </div>
                      ))}
                      {orderItems.length === 0 && (
                         <div className="py-8 text-center border-2 border-dashed border-white/5 rounded-3xl">
                            <p className="text-[10px] font-bold text-slate-600 uppercase tracking-widest">No Items Added</p>
                         </div>
                      )}
                   </div>
                </div>

                <div className="pt-6 grid grid-cols-2 gap-4">
                   <Button variant="outline" className="py-4 text-[10px] font-black uppercase tracking-widest" onClick={() => setShowOrderModal(false)}>Discard</Button>
                   <Button type="submit" className="py-4 text-[10px] font-black uppercase tracking-widest shadow-xl shadow-amber-500/10">Commit Order</Button>
                </div>
             </form>
          </div>
        </div>
      )}

      {/* Order Inspect Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
          <div 
            className="absolute inset-0 bg-black/60 backdrop-blur-md" 
            onClick={() => setSelectedOrder(null)} 
          />
          <div className="relative glass p-10 rounded-[48px] w-full max-w-xl border border-white/10 shadow-2xl animate-in zoom-in-95 duration-200 bg-slate-900/90 overflow-hidden">
            <div className="flex justify-between items-start mb-10">
              <div>
                <div className="flex items-center gap-4 mb-2">
                  <h3 className="text-3xl font-black text-slate-100 uppercase tracking-tighter">Manifest</h3>
                  <span className="bg-amber-500/10 text-amber-500 px-3 py-1 rounded-full font-mono text-[10px] font-black">#{selectedOrder.id}</span>
                </div>
                <p className="text-xs text-slate-500 font-bold uppercase tracking-[0.2em]">Table {selectedOrder.table_number} • {new Date(selectedOrder.created_at || '').toLocaleString()}</p>
              </div>
              <button 
                onClick={() => setSelectedOrder(null)} 
                className="w-12 h-12 rounded-[20px] bg-white/5 flex items-center justify-center text-slate-400 hover:text-white transition-all"
              >
                <X size={24} />
              </button>
            </div>

            <div className="space-y-8">
               <div className="glass bg-white/[0.02] rounded-[32px] p-6 border border-white/5 shadow-inner">
                 <h4 className="text-[10px] font-black uppercase text-slate-500 tracking-[0.2em] mb-6 flex items-center gap-2">
                    <ChefHat size={14} className="text-amber-500" />
                    Requested Items
                 </h4>
                 <div className="space-y-4 max-h-56 overflow-y-auto pr-3 scroller-hide">
                    {Array.isArray(selectedOrder.items) && selectedOrder.items.map((item, idx) => (
                      <div key={idx} className="flex justify-between items-center py-3 border-b border-white/[0.03] last:border-0 group">
                         <div className="flex items-center gap-4 transition-transform group-hover:translate-x-1">
                            <span className="w-8 h-8 rounded-xl bg-amber-500 text-black flex items-center justify-center text-[10px] font-black">x{item.quantity}</span>
                            <span className="text-sm font-black text-slate-200">{item.menu_item_details?.name || `Item #${item.menu_item}`}</span>
                         </div>
                         <span className="text-sm font-black text-slate-400">NRS {(parseFloat(item.price) * item.quantity).toFixed(2)}</span>
                      </div>
                    ))}
                 </div>
               </div>

               <div className="flex justify-between items-center pt-2 px-4">
                  <div>
                    <p className="text-[10px] font-black uppercase text-slate-600 tracking-[0.3em]">Evaluation</p>
                    <p className="text-4xl font-black text-amber-500 mt-1 tracking-tighter">NRS {parseFloat(selectedOrder.total_price).toFixed(2)}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] font-black uppercase text-slate-600 tracking-[0.3em]">Validation</p>
                    <span className={`mt-3 inline-flex items-center gap-2 px-6 py-2.5 rounded-2xl text-[10px] font-black tracking-widest uppercase border ${STATUS_CONFIG[statusKey(selectedOrder.status)]?.color || 'bg-slate-500/20 text-slate-400'} shadow-lg`}>
                      {selectedOrder.status}
                    </span>
                  </div>
               </div>

               <div className="pt-6 grid grid-cols-2 gap-4">
                  <Button variant="outline" className="w-full py-5 text-[10px] uppercase font-black tracking-widest rounded-[20px]" onClick={() => setSelectedOrder(null)}>Return</Button>
                  <Button className="w-full py-5 text-[10px] uppercase font-black tracking-widest rounded-[20px] shadow-xl shadow-amber-500/20" onClick={() => {
                    const nextIdx = UPDATE_STATUSES.findIndex(s => s.toLowerCase() === selectedOrder.status.toLowerCase()) + 1;
                    if (nextIdx < UPDATE_STATUSES.length) {
                      updateStatus(selectedOrder, UPDATE_STATUSES[nextIdx]);
                      setSelectedOrder(null);
                    }
                  }}>Propagate Status</Button>
               </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default StaffOrders;
