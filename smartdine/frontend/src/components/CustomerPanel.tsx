import React, { useState, useEffect } from "react";
import {
  ShoppingCart,
  Search,
  User,
  Heart,
  ChevronRight,
  Utensils,
  LogOut,
  X,
  PlusCircle,
  Minus,
  Plus,
  Pizza,
  Coffee,
  Sandwich,
  IceCream,
  Beef,
  Soup,
  Sparkles,
  Info,
  Star,
  Clock,
  AlertCircle,
  Receipt,
  Calendar,
} from "lucide-react";
import { axiosInstance, axiosAuthInstance } from "../api/axiosSetup";
import { getTokenFromCookies } from "../api/cookies";
import { Logo } from "./Logo";
import Cart from "./Cart";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { motion, AnimatePresence } from "framer-motion";
import { Dialog } from "./Dialog";

const UtensilsIcon = ({
  category,
  size,
}: {
  category: string;
  size: number;
}) => {
  const cat = category.toLowerCase();
  if (cat.includes("pizza")) return <Pizza size={size} />;
  if (
    cat.includes("coffee") ||
    cat.includes("drink") ||
    cat.includes("beverage")
  )
    return <Coffee size={size} />;
  if (cat.includes("burger") || cat.includes("sandwich"))
    return <Sandwich size={size} />;
  if (cat.includes("dessert") || cat.includes("sweet"))
    return <IceCream size={size} />;
  if (cat.includes("meat") || cat.includes("steak") || cat.includes("main"))
    return <Beef size={size} />;
  if (cat.includes("soup") || cat.includes("starter"))
    return <Soup size={size} />;
  return <Utensils size={size} />;
};

const CustomerPanel: React.FC = () => {
  const { user, logout, updateUser } = useAuth();
  const navigate = useNavigate();
  const [items, setItems] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [recommendations, setRecommendations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [cart, setCart] = useState<any[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [viewingItem, setViewingItem] = useState<any>(null);
  const [showViewModal, setShowViewModal] = useState(false);
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [showReservationListModal, setShowReservationListModal] = useState(false);
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [userOrders, setUserOrders] = useState<any[]>([]);
  const [userReservations, setUserReservations] = useState<any[]>([]);
  const [editUserName, setEditUserName] = useState("");

  const isLoggedIn = !!user;

  useEffect(() => {
    fetchData(isLoggedIn);
    if (user) setEditUserName(user.username);
  }, [isLoggedIn, user?.username]);

  const handleLogout = () => {
    logout(() => {
      toast.success("Logged out successfully");
      navigate("/");
    });
  };

  const fetchData = async (auth: boolean) => {
    try {
      const [itemRes, catRes] = await Promise.all([
        axiosInstance.get("/menu-items/"),
        axiosInstance.get("/categories/"),
      ]);
      setItems(itemRes.data);
      setCategories(catRes.data);

      if (auth) {
        const recRes = await axiosAuthInstance.get("/recommendations/");
        setRecommendations(recRes.data);
      } else {
        const popRes = await axiosInstance.get("/recommendations/popular/");
        setRecommendations(popRes.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const addToCart = (item: any) => {
    toast.success(`${item.name} added to cart`);
    const existing = cart.find(i => i.id === item.id);
    if (existing) {
      setCart(
        cart.map(i =>
          i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i,
        ),
      );
    } else {
      setCart([...cart, { ...item, quantity: 1 }]);
    }
  };

  const updateQuantity = (id: number, delta: number) => {
    setCart(prev =>
      prev
        .map(item => {
          if (item.id === id) {
            const newQty = item.quantity + delta;
            if (newQty <= 0) return null;
            return { ...item, quantity: newQty };
          }
          return item;
        })
        .filter(Boolean),
    );
  };

  const removeItem = (id: number) => {
    setCart(cart.filter(i => i.id !== id));
  };

  const filteredItemsBySearch = items.filter(i => {
    const q = searchTerm.toLowerCase();
    const matchSearch =
      i.name.toLowerCase().includes(q) ||
      i.description.toLowerCase().includes(q);
    const matchCat =
      selectedCategory === "All" || i.category_name === selectedCategory;
    return matchSearch && matchCat;
  });

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900 font-urbanist">
      <header className="sticky top-0 z-50 bg-white/90 backdrop-blur-xl shadow-sm px-6 py-4 flex items-center justify-between border-b border-slate-100">
        <Logo size={25} />
        <div className={`
          flex-1 max-w-lg mx-8 relative group transition-all duration-300
          ${isSearchOpen ? 'flex absolute inset-x-0 top-16 bg-white p-4 mx-0 shadow-lg z-50 rounded-b-2xl' : 'hidden md:flex'}
        `}>
          <Search
            className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-teal-500 transition-colors"
            size={18}
          />
          <input
            type="text"
            placeholder="Search our delicious catalog..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="w-full bg-slate-100/50 hover:bg-slate-100 rounded-2xl py-3 pl-12 pr-4 outline-none focus:ring-4 ring-teal-500/10 transition-all border border-transparent focus:border-teal-500/30 text-sm font-medium shadow-inner"
          />
        </div>
        <div className="flex items-center gap-2 md:gap-4">
          <button
            onClick={() => setIsSearchOpen(!isSearchOpen)}
            className="md:hidden p-2.5 bg-slate-100 rounded-full hover:bg-slate-200 transition-all"
          >
            <Search size={20} />
          </button>
          <button
            onClick={() => setIsCartOpen(true)}
            className="relative p-2.5 bg-slate-100 rounded-full hover:bg-slate-200 transition-all active:scale-90"
          >
            <ShoppingCart size={20} />
            {cart.length > 0 && (
              <span className="absolute -top-1 -right-1 bg-teal-500 text-white text-[10px] w-5 h-5 rounded-full flex items-center justify-center font-bold border-2 border-white animate-bounce">
                {cart.reduce((s, i) => s + i.quantity, 0)}
              </span>
            )}
          </button>
          {!isLoggedIn ? (
            <button
              onClick={() => navigate("/login")}
              className="bg-black text-white px-6 py-2.5 rounded-xl text-sm font-black uppercase tracking-widest shadow-lg shadow-black/10 hover:scale-105 transition-all active:scale-95"
            >
              Login
            </button>
          ) : (
            <div className="relative">
              <button
                onClick={() => setShowProfileMenu(!showProfileMenu)}
                className="w-10 h-10 rounded-full bg-teal-500 flex items-center justify-center text-white font-black border-2 border-white shadow-lg hover:scale-110 transition-transform active:scale-95"
              >
                {user?.username.charAt(0).toUpperCase()}
              </button>
              <AnimatePresence>
                {showProfileMenu && (
                  <>
                    <div
                      className="fixed inset-0 z-10"
                      onClick={() => setShowProfileMenu(false)}
                    ></div>
                    <motion.div
                      initial={{ opacity: 0, scale: 0.9, y: 10 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.9, y: 10 }}
                      className="absolute right-0 mt-3 w-64 bg-white rounded-3xl shadow-2xl border border-slate-100 z-20 py-3 overflow-hidden shadow-black/5"
                    >
                      <div className="px-5 py-4 border-b border-slate-50 mb-1">
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">
                          Validated Session
                        </p>
                        <p className="text-sm font-black text-slate-800 truncate">
                          {user?.username}
                        </p>
                      </div>
                      <button
                        onClick={() => {
                          setShowBookingModal(true);
                          setShowProfileMenu(false);
                        }}
                        className="w-full flex items-center gap-3 px-5 py-3.5 text-sm font-bold text-slate-600 hover:bg-slate-50 hover:text-teal-600 transition-all text-left"
                      >
                        <Calendar size={18} /> Book a Table
                      </button>
                      <button
                        onClick={async () => {
                          setShowHistoryModal(true);
                          setShowProfileMenu(false);
                          try {
                            const res = await axiosAuthInstance.get("/orders/");
                            setUserOrders(res.data);
                          } catch {}
                        }}
                        className="w-full flex items-center gap-3 px-5 py-3.5 text-sm font-bold text-slate-600 hover:bg-slate-50 hover:text-teal-600 transition-all text-left"
                      >
                        <Clock size={18} /> Order History
                      </button>
                      <button
                        onClick={async () => {
                          setShowReservationListModal(true);
                          setShowProfileMenu(false);
                          try {
                            const res = await axiosAuthInstance.get("/reservations/");
                            setUserReservations(res.data);
                          } catch {}
                        }}
                        className="w-full flex items-center gap-3 px-5 py-3.5 text-sm font-bold text-slate-600 hover:bg-slate-50 hover:text-teal-600 transition-all text-left"
                      >
                        <Calendar size={18} /> My Reservations
                      </button>
                      <button
                        onClick={() => {
                          setShowProfileModal(true);
                          setShowProfileMenu(false);
                        }}
                        className="w-full flex items-center gap-3 px-5 py-3.5 text-sm font-bold text-slate-600 hover:bg-slate-50 hover:text-teal-600 transition-all text-left"
                      >
                        <User size={18} /> Edit Identity
                      </button>
                      <div className="h-px bg-slate-50 my-1"></div>
                      <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-3 px-5 py-3.5 text-sm font-bold text-rose-500 hover:bg-rose-50 transition-all text-left"
                      >
                        <LogOut size={18} /> Terminate
                      </button>
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>
          )}
        </div>
      </header>

      {isCartOpen && (
        <Cart
          items={cart}
          onClose={() => setIsCartOpen(false)}
          onUpdateQuantity={updateQuantity}
          onRemove={removeItem}
          isLoggedIn={isLoggedIn}
          onOrderSuccess={() => {
            setCart([]);
            setIsCartOpen(false);
          }}
        />
      )}

      <AnimatePresence>
        {showProfileModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-slate-950/40 backdrop-blur-md"
              onClick={() => setShowProfileModal(false)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-md bg-white rounded-[40px] shadow-2xl p-10 overflow-hidden"
            >
              <div className="flex justify-between items-center mb-8">
                <div>
                  <h3 className="text-2xl font-black text-slate-800 tracking-tight">
                    Identity Suite
                  </h3>
                  <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-1">
                    Personnel Information
                  </p>
                </div>
                <button
                  onClick={() => setShowProfileModal(false)}
                  className="w-12 h-12 rounded-2xl bg-slate-100 flex items-center justify-center text-slate-400 hover:bg-slate-200 transition-all"
                >
                  <X size={24} />
                </button>
              </div>
              <form
                className="space-y-6"
                onSubmit={async e => {
                  e.preventDefault();
                  try {
                    await axiosAuthInstance.patch("/users/me/", { username: editUserName });
                    updateUser(editUserName);
                    toast.success("Identity Refined Successfully");
                    setShowProfileModal(false);
                  } catch (err: any) {
                    toast.error(err.response?.data?.username?.[0] || "Failed to update identity");
                  }
                }}
              >
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">
                    Username Alias
                  </label>
                  <input
                    type="text"
                    value={editUserName}
                    onChange={e => setEditUserName(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-6 py-5 text-sm font-bold focus:border-teal-500 outline-none transition-all shadow-inner text-slate-800"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">
                    Email Address
                  </label>
                  <input
                    type="email"
                    disabled
                    value={user?.email || ""}
                    className="w-full bg-slate-100 border border-slate-200 rounded-2xl px-6 py-5 text-sm font-bold text-slate-400 cursor-not-allowed"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full bg-black text-white py-5 rounded-2xl text-[10px] font-black uppercase tracking-[0.4em] shadow-xl shadow-black/10 hover:bg-teal-600 transition-all active:scale-95 mt-6"
                >
                  Apply Changes
                </button>
              </form>
            </motion.div>
          </div>
        )}

        {showHistoryModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-slate-950/40 backdrop-blur-md"
              onClick={() => setShowHistoryModal(false)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-2xl bg-white rounded-[40px] shadow-2xl p-10 overflow-hidden max-h-[80vh] flex flex-col"
            >
              <div className="flex justify-between items-center mb-8 flex-shrink-0">
                <div>
                  <h3 className="text-2xl font-black text-slate-800 tracking-tight">
                    Order History
                  </h3>
                  <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-1">
                    Your previous culinary experiences
                  </p>
                </div>
                <button
                  onClick={() => setShowHistoryModal(false)}
                  className="w-12 h-12 rounded-2xl bg-slate-100 flex items-center justify-center text-slate-400 hover:bg-slate-200 transition-all"
                >
                  <X size={24} />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto pr-2 space-y-4 scroller-hide">
                {userOrders.length === 0 ? (
                  <div className="py-20 text-center">
                    <Receipt className="mx-auto text-slate-300 mb-4" />
                    <p className="text-slate-400 font-bold">No orders found yet</p>
                  </div>
                ) : (
                  userOrders.map((order, idx) => (
                    <div key={idx} className="bg-slate-50 rounded-3xl p-6 border border-slate-100 hover:border-teal-100 transition-all">
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <p className="text-[10px] font-black text-teal-600 uppercase tracking-widest">Order #{order.id}</p>
                          <p className="text-xs text-slate-400 font-medium">{new Date(order.created_at).toLocaleDateString()}</p>
                        </div>
                        <span className="px-3 py-1 bg-white border border-slate-200 rounded-full text-[10px] font-black uppercase tracking-widest text-slate-600">
                          {order.status}
                        </span>
                      </div>
                      <div className="space-y-2">
                        {order.items?.map((item: any, i: number) => (
                          <div key={i} className="flex justify-between text-sm">
                            <span className="text-slate-600 font-bold">{item.quantity}x {item.menu_item_details?.name}</span>
                            <span className="text-slate-400">NRS {item.price}</span>
                          </div>
                        ))}
                      </div>
                      <div className="mt-4 pt-4 border-t border-slate-200 flex justify-between items-center">
                        <span className="text-xs font-black text-slate-400 uppercase tracking-widest">Total Sustenance</span>
                        <span className="text-lg font-black text-slate-800">NRS {order.total_price}</span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </motion.div>
          </div>
        )}

        {showReservationListModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-slate-950/40 backdrop-blur-md"
              onClick={() => setShowReservationListModal(false)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-2xl bg-white rounded-[40px] shadow-2xl p-10 overflow-hidden max-h-[80vh] flex flex-col"
            >
              <div className="flex justify-between items-center mb-8 flex-shrink-0">
                <div>
                  <h3 className="text-2xl font-black text-slate-800 tracking-tight">
                    Table Commitments
                  </h3>
                  <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-1">
                    Manage your dining orchestrations
                  </p>
                </div>
                <button
                  onClick={() => setShowReservationListModal(false)}
                  className="w-12 h-12 rounded-2xl bg-slate-100 flex items-center justify-center text-slate-400 hover:bg-slate-200 transition-all"
                >
                  <X size={24} />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto pr-2 space-y-4 scroller-hide">
                {userReservations.length === 0 ? (
                  <div className="py-20 text-center">
                    <Calendar className="mx-auto text-slate-300 mb-4" />
                    <p className="text-slate-400 font-bold">No reservations encountered</p>
                  </div>
                ) : (
                  userReservations.map((res, idx) => (
                    <div key={idx} className="bg-slate-50 rounded-3xl p-6 border border-slate-100 hover:border-teal-100 transition-all">
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <p className="text-[10px] font-black text-teal-600 uppercase tracking-widest">
                            Reference #{res.id}
                          </p>
                          <p className="text-xs text-slate-400 font-bold">
                            {res.date} @ {res.time}
                          </p>
                        </div>
                        <span className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest ${
                          res.status === 'Confirmed' ? 'bg-emerald-100 text-emerald-600' : 
                          res.status === 'Pending' ? 'bg-amber-100 text-amber-600' : 'bg-slate-100 text-slate-500'
                        }`}>
                          {res.status}
                        </span>
                      </div>
                      <div className="flex justify-between items-center">
                        <div>
                          <p className="text-sm font-bold text-slate-700">{res.number_of_guests} Guests</p>
                          {res.special_requests && (
                            <p className="text-xs text-slate-400 italic mt-1">"{res.special_requests}"</p>
                          )}
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </motion.div>
          </div>
        )}

        {showBookingModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-slate-950/40 backdrop-blur-md"
              onClick={() => setShowBookingModal(false)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-md bg-white rounded-[40px] shadow-2xl p-10 overflow-hidden"
            >
              <div className="flex justify-between items-center mb-8">
                <div>
                  <h3 className="text-2xl font-black text-slate-800 tracking-tight">Table Reservation</h3>
                  <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-1">Orchestrate your experience</p>
                </div>
                <button onClick={() => setShowBookingModal(false)} className="w-12 h-12 rounded-2xl bg-slate-100 flex items-center justify-center text-slate-400 hover:bg-slate-200 transition-all">
                  <X size={24} />
                </button>
              </div>
              <form 
                className="space-y-6"
                onSubmit={async e => {
                  e.preventDefault();
                  const target = e.target as any;
                  const data = {
                    customer_name: user?.username || "Guest",
                    date: target.date.value,
                    time: target.time.value,
                    number_of_guests: target.guests.value,
                    special_requests: target.notes.value
                  };
                  try {
                    await axiosAuthInstance.post("/reservations/", data);
                    toast.success("Reservation confirmed!");
                    setShowBookingModal(false);
                  } catch {
                    toast.error("Failed to secure table");
                  }
                }}
              >
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Date</label>
                    <input name="date" type="date" required className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-sm font-bold focus:border-teal-500 outline-none" min={new Date().toISOString().split('T')[0]} />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Time</label>
                    <input name="time" type="time" required className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-sm font-bold focus:border-teal-500 outline-none" />
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Guests</label>
                  <select name="guests" className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-sm font-bold focus:border-teal-500 outline-none appearance-none">
                    {[1,2,3,4,5,6,7,8,9,10].map(n => <option key={n} value={n}>{n} Personnel</option>)}
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Notes</label>
                  <textarea name="notes" placeholder="Special requirements..." className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-sm font-bold focus:border-teal-500 outline-none h-20 resize-none" />
                </div>
                <button type="submit" className="w-full bg-teal-600 text-white py-5 rounded-2xl text-[10px] font-black uppercase tracking-[0.4em] shadow-xl shadow-teal-600/10 hover:bg-black transition-all active:scale-95">
                  Confirm Table
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <main className="max-w-7xl mx-auto py-12 px-6 space-y-16 scroller-hide overflow-hidden">
        <section>
          <div className="flex justify-between items-center mb-10">
            <h2 className="text-2xl font-black text-slate-800 flex items-center gap-3 tracking-tight">
              {searchTerm ? (
                <>
                  Results for "
                  <span className="text-teal-600">{searchTerm}</span>"
                </>
              ) : (
                <>
                  {isLoggedIn ? <Sparkles className="text-teal-500" /> : "🔥"}
                  {isLoggedIn ? "AI Personal Selection" : "Current Trending"}
                </>
              )}
            </h2>
          </div>
          <div className="flex gap-8 overflow-x-auto pb-6 scroller-hide px-2">
            {(searchTerm ? filteredItemsBySearch : recommendations)
              .slice(0, 8)
              .map((item, i) => {
                const cartItem = cart.find(ci => ci.id === item.id);
                return (
                  <div
                    key={i}
                    onClick={() => {
                      setViewingItem(item);
                      setShowViewModal(true);
                    }}
                    className="flex-none w-80 bg-white rounded-[40px] overflow-hidden shadow-2xl shadow-slate-200/40 group cursor-pointer hover:-translate-y-2 transition-all duration-500 border border-transparent hover:border-teal-100"
                  >
                    <div
                      className="h-56 bg-cover bg-center overflow-hidden transition-all group-hover:scale-105 duration-700"
                      style={{
                        backgroundImage: `url(${item.image_display_url || "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500"})`,
                      }}
                    ></div>
                    <div className="p-8 space-y-5">
                      <div className="flex justify-between items-start mb-1">
                        <h4 className="text-lg font-black text-slate-800 line-clamp-1 truncate flex-1 leading-tight">
                          {item.name}
                        </h4>
                        {(!item.variations_data ||
                          Object.keys(item.variations_data).length === 0) && (
                          <span className="text-base font-black text-teal-600 ml-3 whitespace-nowrap">
                            NRS {item.price}
                          </span>
                        )}
                      </div>
                      {item.variations_data &&
                        Object.keys(item.variations_data).length > 0 && (
                          <p className="text-[10px] font-black text-amber-500 uppercase tracking-widest">
                            Multi-Variety Pricing
                          </p>
                        )}
                      <p className="text-xs text-slate-400 font-medium line-clamp-2 leading-relaxed">
                        {item.description}
                      </p>
                      <div className="flex justify-between items-center pt-2">
                        <div className="flex items-center gap-1.5 ">
                          <Star
                            className="fill-amber-400 text-amber-400"
                            size={14}
                          />
                          <span className="text-[10px] font-black text-slate-400">
                            4.9 (2k+)
                          </span>
                        </div>
                        {cartItem ? (
                          <div className="flex items-center gap-4 bg-teal-50 rounded-2xl px-3 py-1.5 border border-teal-100">
                            <button
                              onClick={e => {
                                e.stopPropagation();
                                updateQuantity(item.id, -1);
                              }}
                              className="w-8 h-8 rounded-full bg-white flex items-center justify-center text-teal-600 hover:shadow-lg transition-all active:scale-90"
                            >
                              <Minus size={14} />
                            </button>
                            <span className="text-sm font-black text-teal-700 w-4 text-center">
                              {cartItem.quantity}
                            </span>
                            <button
                              onClick={e => {
                                e.stopPropagation();
                                updateQuantity(item.id, 1);
                              }}
                              className="w-8 h-8 rounded-full bg-white flex items-center justify-center text-teal-600 hover:shadow-lg transition-all active:scale-90"
                            >
                              <Plus size={14} />
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={e => {
                              e.stopPropagation();
                              addToCart(item);
                            }}
                            className="bg-black text-white p-3 rounded-2xl hover:bg-teal-500 transition-all shadow-xl active:scale-95 group-hover:rotate-6"
                          >
                            <ShoppingCart size={18} />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
          </div>
        </section>

        <section className="flex gap-5 overflow-x-auto pb-4 scroller-hide pt-2">
          {["All", ...categories.map(c => c.name)].map((cat, i) => (
            <button
              key={i}
              onClick={() => setSelectedCategory(cat)}
              className={`flex flex-col items-center gap-4 px-8 py-6 rounded-[36px] min-w-[120px] transition-all duration-500 border ${selectedCategory === cat ? "bg-black text-white border-black shadow-2xl scale-110" : "bg-white text-slate-500 hover:bg-slate-50 border-slate-100"}`}
            >
              <div
                className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-transform ${selectedCategory === cat ? "bg-white/10 rotate-12" : "bg-slate-50 group-hover:rotate-6"}`}
              >
                <UtensilsIcon category={cat} size={28} />
              </div>
              <span className="text-[10px] font-black uppercase tracking-[0.2em]">
                {cat}
              </span>
            </button>
          ))}
        </section>

        <section className="space-y-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-100 pb-8">
            <div className="space-y-2">
              <h3 className="text-4xl font-black text-slate-900 tracking-tighter uppercase">
                {selectedCategory} Catalog
              </h3>
              <p className="text-xs text-slate-400 font-bold uppercase tracking-[0.4em] ml-1">
                Curation of premium culinary excellence
              </p>
            </div>
            <div className="bg-teal-50 text-teal-600 px-6 py-3 rounded-2xl border border-teal-100 text-[10px] font-black uppercase tracking-widest">
              Manifest: {filteredItemsBySearch.length} ITEMS
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-10">
            {filteredItemsBySearch.map(item => {
              const cartItem = cart.find(ci => ci.id === item.id);
              return (
                <div
                  key={item.id}
                  onClick={() => {
                    setViewingItem(item);
                    setShowViewModal(true);
                  }}
                  className="bg-white rounded-[48px] p-6 shadow-2xl shadow-slate-200/40 hover:shadow-black/5 hover:-translate-y-2 transition-all duration-700 group relative border border-transparent hover:border-slate-100 cursor-pointer"
                >
                  <div className="absolute top-10 right-10 z-10 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button className="w-12 h-12 bg-white/80 backdrop-blur-xl rounded-2xl flex items-center justify-center text-slate-300 hover:text-rose-500 transition-all shadow-xl hover:scale-110 active:scale-90">
                      <Heart size={24} />
                    </button>
                  </div>
                  <div className="h-60 bg-slate-100 rounded-[40px] overflow-hidden mb-8 shadow-inner">
                    <img
                      src={
                        item.image_display_url ||
                        "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500"
                      }
                      alt={item.name}
                      className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110"
                    />
                  </div>
                  <div className="space-y-5 px-3">
                    <div>
                      <div className="flex justify-between items-start mb-1">
                        <h4 className="text-xl font-black text-slate-900 line-clamp-1 leading-tight tracking-tight uppercase">
                          {item.name}
                        </h4>
                        {(!item.variations_data ||
                          Object.keys(item.variations_data).length === 0) && (
                          <span className="text-xl font-black text-teal-600 ml-3 whitespace-nowrap">
                            NRS {item.price}
                          </span>
                        )}
                      </div>
                      {item.variations_data &&
                        Object.keys(item.variations_data).length > 0 && (
                          <p className="text-[10px] font-black text-amber-500 mt-1 uppercase tracking-widest animate-pulse">
                            Variety Selection Available
                          </p>
                        )}
                      <p className="text-xs text-slate-500 font-medium line-clamp-2 mt-2 leading-relaxed opacity-80">
                        {item.description}
                      </p>
                    </div>
                    <div className="flex justify-between items-center pt-3">
                      <div className="flex items-center gap-2">
                        <Clock size={16} className="text-slate-400" />
                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                          15-20 Min
                        </span>
                      </div>
                      {cartItem ? (
                        <div
                          className="flex items-center gap-5 bg-slate-50 rounded-[20px] px-5 py-2.5 border border-slate-100 shadow-inner"
                          onClick={e => e.stopPropagation()}
                        >
                          <button
                            onClick={e => {
                              e.stopPropagation();
                              updateQuantity(item.id, -1);
                            }}
                            className="w-9 h-9 rounded-xl bg-white flex items-center justify-center text-slate-400 hover:text-teal-600 transition-all active:scale-90"
                          >
                            <Minus size={18} />
                          </button>
                          <span className="text-sm font-black text-slate-800 w-4 text-center">
                            {cartItem.quantity}
                          </span>
                          <button
                            onClick={e => {
                              e.stopPropagation();
                              updateQuantity(item.id, 1);
                            }}
                            className="w-9 h-9 rounded-xl bg-white flex items-center justify-center text-slate-400 hover:text-teal-600 transition-all active:scale-90"
                          >
                            <Plus size={18} />
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={e => {
                            e.stopPropagation();
                            addToCart(item);
                          }}
                          className="bg-black text-white flex items-center justify-center gap-3 px-7 py-4 rounded-[24px] text-[10px] font-black uppercase tracking-[0.2em] hover:bg-teal-500 transition-all active:scale-95 shadow-xl shadow-black/10"
                        >
                          <Plus size={16} /> Add Cart
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </main>

      <Dialog
        isOpen={showViewModal}
        onClose={() => setShowViewModal(false)}
        title="Asset Insight"
        description="Detailed dish architectural profile"
        maxWidth="max-w-4xl"
      >
        {viewingItem && (
          <div className="flex flex-col lg:flex-row gap-10 text-slate-100">
            <div className="lg:w-1/2">
              <div className="relative rounded-[40px] overflow-hidden border border-white/10 shadow-2xl group h-[400px]">
                <img
                  src={
                    viewingItem.image_display_url ||
                    "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500"
                  }
                  className="w-full h-full object-cover"
                  alt={viewingItem.name}
                />
              </div>
            </div>
            <div className="lg:w-1/2 space-y-8 py-4">
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <span className="px-5 py-2 bg-amber-500/10 text-amber-500 rounded-full text-[10px] font-black uppercase tracking-widest border border-amber-500/20">
                    {viewingItem.category_name}
                  </span>
                </div>
                <h2 className="text-xl sm:text-2xl font-black uppercase tracking-tighter leading-none">
                  {viewingItem.name}
                </h2>
              </div>
              <div className="space-y-3">
                <p className="text-[11px] font-black text-slate-500 uppercase tracking-[0.4em] flex items-center gap-2">
                  <Info size={14} /> Molecular Blueprint
                </p>
                <p className="text-slate-400 text-sm italic">
                  "{viewingItem.ingredients}"
                </p>
              </div>
              <div className="space-y-4">
                <p className="text-[11px] font-black text-slate-500 uppercase tracking-[0.4em] flex items-center gap-2">
                  <AlertCircle size={14} /> Pricing Architecture
                </p>
                {viewingItem.variations_data &&
                Object.keys(viewingItem.variations_data).length > 0 ? (
                  <div className="grid grid-cols-1 gap-3">
                    {Object.entries(viewingItem.variations_data).map(
                      ([name, price]: any, i) => (
                        <div
                          key={i}
                          className="flex justify-between items-center p-5 bg-white/5 rounded-[24px] shadow-sm"
                        >
                          <span className="text-xs font-black uppercase tracking-widest">
                            {name}
                          </span>
                          <span className="text-sm font-black text-amber-500">
                            NRS {price}
                          </span>
                        </div>
                      ),
                    )}
                  </div>
                ) : (
                  <div className="p-6 bg-amber-500 rounded-[24px] flex justify-between items-center">
                    <span className="text-[10px] font-black text-black uppercase tracking-[0.3em]">
                      Regular Selection
                    </span>
                    <span className="text-2xl font-black text-black tracking-tighter">
                      NRS {viewingItem.price}
                    </span>
                  </div>
                )}
              </div>
              <button
                onClick={() => {
                  addToCart(viewingItem);
                  setShowViewModal(false);
                }}
                className="w-full bg-amber-500 text-black py-6 rounded-[28px] text-[11px] font-black uppercase tracking-[0.5em] shadow-button hover:bg-amber-400 transition-all active:scale-95"
              >
                Augment Cart
              </button>
            </div>
          </div>
        )}
      </Dialog>
    </div>
  );
};

export default CustomerPanel;
