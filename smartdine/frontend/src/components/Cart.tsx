import React, { useState } from 'react';
import { X, Minus, Plus, Trash2, CreditCard, ShoppingCart as ShoppingCartIcon } from 'lucide-react';
import { axiosInstance, axiosAuthInstance } from '../api/axiosSetup';
import toast from 'react-hot-toast';

interface CartProps {
  items: any[];
  onClose: () => void;
  onUpdateQuantity: (id: number, delta: number) => void;
  onRemove: (id: number) => void;
  isLoggedIn: boolean;
  onOrderSuccess: () => void;
}

const Cart: React.FC<CartProps> = ({ items, onClose, onUpdateQuantity, onRemove, isLoggedIn, onOrderSuccess }) => {
  const [tableNumber, setTableNumber] = useState('');
  const [guestName, setGuestName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const subtotal = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  const handleCheckout = async () => {
    if (!tableNumber) {
      setError('Please enter your table number');
      return;
    }
    if (!isLoggedIn && !guestName) {
      setError('Please enter your name');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const orderData = {
        table_number: tableNumber,
        guest_name: isLoggedIn ? undefined : guestName,
        items: items.map(i => ({ menu_item_id: i.id, quantity: i.quantity }))
      };

      const instance = isLoggedIn ? axiosAuthInstance : axiosInstance;
      const res = await instance.post('/orders/place_order/', orderData);
      const orderId = res.data?.id ? `#${res.data.id}` : '';
      toast.success(`Order ${orderId} placed! Pay at the counter.`);
      onOrderSuccess();
    } catch (err) {
      setError('Failed to place order. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex justify-end">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose}></div>
      <div className="relative w-full max-w-md bg-white h-full shadow-2xl flex flex-col animate-in slide-in-from-right duration-300">
        <div className="p-6 border-b flex justify-between items-center bg-slate-50">
          <h2 className="text-xl font-black text-slate-800">Your Order</h2>
          <button onClick={onClose} className="p-2 hover:bg-slate-200 rounded-full transition-all text-slate-500">
            <X size={24} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-slate-400 space-y-4">
              <ShoppingCartIcon size={64} className="opacity-20" />
              <p className="font-bold">Your cart is empty</p>
              <button 
                onClick={onClose}
                className="text-teal-600 font-bold hover:underline"
              >
                Browse Menu
              </button>
            </div>
          ) : (
            <>
              <div className="space-y-4">
                {items.map((item) => (
                  <div key={item.id} className="flex gap-4 p-4 bg-slate-50 rounded-2xl border border-slate-100 group">
                    <img src={item.image_url} alt={item.name} className="w-16 h-16 rounded-xl object-cover" />
                    <div className="flex-1 space-y-1">
                      <h4 className="font-bold text-slate-800 text-sm line-clamp-1">{item.name}</h4>
                      <p className="text-teal-600 font-black">NRS {item.price}</p>
                      <div className="flex items-center gap-3 mt-2">
                        <button 
                          onClick={() => onUpdateQuantity(item.id, -1)}
                          className="w-8 h-8 rounded-lg bg-white border border-slate-200 flex items-center justify-center hover:bg-teal-500 hover:text-white transition-all shadow-sm"
                        >
                          <Minus size={14} />
                        </button>
                        <span className="font-black text-sm w-6 text-center">{item.quantity}</span>
                        <button 
                          onClick={() => onUpdateQuantity(item.id, 1)}
                          className="w-8 h-8 rounded-lg bg-white border border-slate-200 flex items-center justify-center hover:bg-teal-500 hover:text-white transition-all shadow-sm"
                        >
                          <Plus size={14} />
                        </button>
                      </div>
                    </div>
                    <button 
                      onClick={() => onRemove(item.id)}
                      className="text-slate-300 hover:text-rose-500 transition-colors self-start p-1"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                ))}
              </div>

              <div className="pt-6 space-y-4 border-t">
                <h3 className="font-black text-slate-800 uppercase tracking-widest text-xs">Order Details</h3>
                <div className="space-y-4">
                  {!isLoggedIn && (
                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Your Name</label>
                      <input 
                        type="text" 
                        value={guestName}
                        onChange={(e) => setGuestName(e.target.value)}
                        placeholder="e.g. Rabin" 
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:border-teal-500 outline-none transition-all"
                      />
                    </div>
                  )}
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Table Number</label>
                    <input 
                      type="text" 
                      value={tableNumber}
                      onChange={(e) => setTableNumber(e.target.value)}
                      placeholder="Enter table (e.g. 12)" 
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:border-teal-500 outline-none transition-all"
                    />
                  </div>
                </div>
              </div>
            </>
          )}
        </div>

        {items.length > 0 && (
          <div className="p-6 bg-white border-t space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-slate-400 font-bold">Total Amount</span>
              <span className="text-2xl font-black text-teal-600">NRS {subtotal.toFixed(2)}</span>
            </div>
            {error && <p className="text-rose-500 text-xs font-bold text-center">{error}</p>}
            <button 
              onClick={handleCheckout}
              disabled={loading}
              className="w-full bg-black text-white py-4 rounded-2xl font-black uppercase tracking-[0.2em] text-xs flex items-center justify-center gap-3 hover:bg-teal-600 transition-all shadow-xl disabled:opacity-50"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
              ) : (
                <>
                  <CreditCard size={18} />
                  Place Order Now
                </>
              )}
            </button>
            <p className="text-[10px] text-center text-slate-400">Pay at counter after your meal.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Cart;
