import React, { useState, useEffect } from 'react';
import { axiosAuthInstance } from '../api/axiosSetup';
import { Package, Plus, Download, RefreshCw, AlertTriangle, CheckCircle2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { Dialog } from './Dialog';

interface InventoryItem {
  id: number;
  name: string;
  quantity: string;
  unit: string;
  threshold: string;
  status: 'In Stock' | 'Low Stock' | 'Out of Stock';
  last_updated: string;
}

const Inventory: React.FC = () => {
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingItem, setEditingItem] = useState<InventoryItem | null>(null);

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    quantity: '',
    unit: '',
    threshold: ''
  });

  const fetchItems = async () => {
    setLoading(true);
    try {
      const res = await axiosAuthInstance.get('/inventory/');
      setItems(res.data);
    } catch (err) {
      toast.error('Failed to fetch inventory');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchItems();
  }, []);

  const handleAddOrUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingItem) {
        await axiosAuthInstance.patch(`/inventory/${editingItem.id}/`, formData);
        toast.success('Inventory updated');
      } else {
        await axiosAuthInstance.post('/inventory/', formData);
        toast.success('Stock item added');
      }
      fetchItems();
      setShowAddModal(false);
      setEditingItem(null);
      setFormData({ name: '', quantity: '', unit: '', threshold: '' });
    } catch (err) {
      toast.error('Operation failed');
    }
  };

  const downloadReport = () => {
    if (items.length === 0) {
      toast.error('No items to export');
      return;
    }

    const headers = ['Name', 'Quantity', 'Unit', 'Threshold', 'Status', 'Last Updated'];
    const csvContent = [
      headers.join(','),
      ...items.map(item => [
        `"${item.name}"`,
        item.quantity,
        `"${item.unit}"`,
        item.threshold,
        `"${item.status}"`,
        new Date(item.last_updated).toLocaleString()
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `inventory_report_${new Date().toLocaleDateString()}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success('Downloading report...');
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'In Stock': return <CheckCircle2 className="text-emerald-500" size={16} />;
      case 'Low Stock': return <AlertTriangle className="text-amber-500" size={16} />;
      default: return <AlertTriangle className="text-rose-500" size={16} />;
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-black text-slate-100 flex items-center gap-3">
            <Package className="text-amber-500" />
            Stock Management
          </h2>
          <p className="text-xs text-slate-500 mt-1 uppercase tracking-widest font-bold">
            Real-time control over resources & ingredients
          </p>
        </div>
        <div className="flex gap-3 w-full sm:w-auto">
          <button
            onClick={downloadReport}
            className="flex-1 sm:flex-none flex items-center justify-center gap-2 glass px-4 py-2.5 rounded-xl text-xs font-bold text-slate-400 hover:text-emerald-500 transition-all border border-white/5"
          >
            <Download size={14} />
            Download Report
          </button>
          <button
            onClick={() => {
              setEditingItem(null);
              setFormData({ name: '', quantity: '', unit: '', threshold: '' });
              setShowAddModal(true);
            }}
            className="flex-1 sm:flex-none flex items-center justify-center gap-2 bg-amber-500 text-black px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest hover:bg-amber-400 transition-all shadow-lg active:scale-95"
          >
            <Plus size={14} />
            Log New Stock
          </button>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="glass h-48 animate-pulse rounded-2xl" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {items.map(item => (
            <div key={item.id} className="glass p-8 group hover:border-amber-500/50 transition-all flex flex-col items-center relative overflow-hidden">
              <div className="absolute top-0 right-0 p-3 opacity-0 group-hover:opacity-100 transition-opacity">
                <button
                   onClick={() => {
                     setEditingItem(item);
                     setFormData({
                       name: item.name,
                       quantity: item.quantity,
                       unit: item.unit,
                       threshold: item.threshold
                     });
                     setShowAddModal(true);
                   }}
                   className="p-2 bg-white/5 hover:bg-amber-500/20 text-slate-400 hover:text-amber-500 rounded-lg transition-all"
                >
                  <RefreshCw size={14} />
                </button>
              </div>

              <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-6">{item.name}</h4>
              
              <div className={`text-4xl font-black mb-1 flex items-baseline gap-2 ${
                item.status === 'In Stock' ? 'text-slate-100' :
                item.status === 'Low Stock' ? 'text-amber-500' : 'text-rose-500'
              }`}>
                {parseFloat(item.quantity)} <span className="text-xs font-black text-slate-600 uppercase">{item.unit}</span>
              </div>

              <div className="flex items-center gap-1.5 mt-2 mb-6">
                {getStatusIcon(item.status)}
                <span className={`text-[10px] font-black uppercase tracking-[0.2em] ${
                  item.status === 'In Stock' ? 'text-slate-500' :
                  item.status === 'Low Stock' ? 'text-amber-500' : 'text-rose-500'
                }`}>
                  {item.status}
                </span>
              </div>

              <div className="w-full h-1 bg-slate-800 rounded-full overflow-hidden mb-6">
                <div 
                  className={`h-full transition-all duration-1000 ${
                    item.status === 'In Stock' ? 'bg-emerald-500' :
                    item.status === 'Low Stock' ? 'bg-amber-500' : 'bg-rose-500'
                  }`}
                  style={{ width: `${Math.min((parseFloat(item.quantity) / (parseFloat(item.threshold) * 2)) * 100, 100)}%` }}
                />
              </div>

              <button
                onClick={() => {
                  setEditingItem(item);
                  setFormData({ ...formData, name: item.name, unit: item.unit, threshold: item.threshold, quantity: (parseFloat(item.quantity) + 10).toString() });
                  // Direct update for quick mock "Restock"
                  axiosAuthInstance.patch(`/inventory/${item.id}/`, { quantity: parseFloat(item.quantity) + 10 }).then(() => {
                    toast.success(`Added 10 ${item.unit} to ${item.name}`);
                    fetchItems();
                  });
                }}
                className="bg-slate-800/50 hover:bg-slate-800 w-full py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all border border-white/5 text-slate-400 hover:text-slate-100"
              >
                Quick Restock (+10)
              </button>
            </div>
          ))}
        </div>
      )}

      <Dialog
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        title={editingItem ? 'Asset Recalibration' : 'Logistical Manifestation'}
        description={editingItem ? 'Update existing stock parameters' : 'Integrate a new resource into the inventory'}
      >
        <form onSubmit={handleAddOrUpdate} className="space-y-6 pt-4">
          <div className="grid grid-cols-2 gap-6">
            <div className="col-span-2 space-y-2">
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Asset Nomenclature</label>
              <input
                type="text"
                required
                placeholder="e.g., Premium Flour"
                value={formData.name}
                onChange={e => setFormData({ ...formData, name: e.target.value })}
                className="w-full bg-slate-900 border border-white/10 rounded-2xl px-6 py-4 text-sm font-bold text-slate-100 placeholder:text-slate-700 focus:border-amber-500 transition-all outline-none"
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Current Quantity</label>
              <input
                type="number"
                step="0.01"
                required
                placeholder="0.00"
                value={formData.quantity}
                onChange={e => setFormData({ ...formData, quantity: e.target.value })}
                className="w-full bg-slate-900 border border-white/10 rounded-2xl px-6 py-4 text-sm font-bold text-slate-100 placeholder:text-slate-700 focus:border-amber-500 transition-all outline-none"
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Metric Unit</label>
              <input
                type="text"
                required
                placeholder="kg, Liters, Units"
                value={formData.unit}
                onChange={e => setFormData({ ...formData, unit: e.target.value })}
                className="w-full bg-slate-900 border border-white/10 rounded-2xl px-6 py-4 text-sm font-bold text-slate-100 placeholder:text-slate-700 focus:border-amber-500 transition-all outline-none"
              />
            </div>
            <div className="col-span-2 space-y-2">
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Critical Threshold</label>
              <input
                type="number"
                step="0.01"
                required
                placeholder="Alert at this quantity"
                value={formData.threshold}
                onChange={e => setFormData({ ...formData, threshold: e.target.value })}
                className="w-full bg-slate-900 border border-white/10 rounded-2xl px-6 py-4 text-sm font-bold text-slate-100 placeholder:text-slate-700 focus:border-amber-500 transition-all outline-none"
              />
            </div>
          </div>
          <button
            type="submit"
            className="w-full bg-amber-500 text-black py-5 rounded-2xl text-[10px] font-black uppercase tracking-[0.4em] shadow-xl shadow-amber-500/10 hover:bg-amber-400 transition-all active:scale-95 mt-4"
          >
            {editingItem ? 'Confirm Recalibration' : 'Authorize Integration'}
          </button>
        </form>
      </Dialog>
    </div>
  );
};

export default Inventory;
