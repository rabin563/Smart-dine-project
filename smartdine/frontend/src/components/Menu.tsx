import {
  Edit3,
  Filter,
  Image as ImageIcon,
  PlusCircle,
  Search,
  Trash2,
  X,
} from "lucide-react";
import React, { useEffect, useState } from "react";
import toast from "react-hot-toast";
import {
  axiosAuthInstance,
  axiosInstance,
  axiosMultipartInstance,
} from "../api/axiosSetup";
import { useAuth } from "../context/AuthContext";
import { Button } from "./Button";
import { Dialog, AlertDialog } from "./Dialog";
import { motion, AnimatePresence } from "framer-motion";

interface MenuItem {
  id: number;
  name: string;
  price: number;
  category: number;
  category_name?: string;
  image?: string;
  image_url: string;
  image_display_url: string;
  description: string;
  ingredients: string;
  is_available: boolean;
  variations?: string;
  variations_data?: Record<string, number>;
}

interface Category {
  id: number;
  name: string;
  image?: string;
  image_url?: string;
  image_url_display?: string;
}

const Menu: React.FC = () => {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";

  const [items, setItems] = useState<MenuItem[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [searchTerm, setSearchTerm] = useState("");
  const [deferredSearchTerm, setDeferredSearchTerm] = useState("");
  const [isFocused, setIsFocused] = useState(false);
  const [loading, setLoading] = useState(true);

  // Debounced search logic
  useEffect(() => {
    const handler = setTimeout(() => {
      setDeferredSearchTerm(searchTerm);
    }, 400); // 400ms debounce
    return () => clearTimeout(handler);
  }, [searchTerm]);

  // Modal States
  const [showModal, setShowModal] = useState(false);
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [showCategoryList, setShowCategoryList] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showCategoryDeleteConfirm, setShowCategoryDeleteConfirm] =
    useState(false);

  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [viewingItem, setViewingItem] = useState<MenuItem | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    price: "",
    category: "",
    description: "",
    ingredients: "",
    image_url: "",
    image: null as File | null,
    is_available: true,
    variations: [] as { name: string; price: string }[],
  });

  const [categoryFormData, setCategoryFormData] = useState({
    name: "",
    image: null as File | null,
    image_url: "",
  });

  const fetchData = async () => {
    try {
      const [itemRes, catRes] = await Promise.all([
        axiosInstance.get("/menu-items/"),
        axiosInstance.get("/categories/"),
      ]);
      setItems(itemRes.data);
      setCategories(catRes.data);
    } catch (err) {
      console.error("Failed to fetch menu data", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const openAddModal = () => {
    setEditingItem(null);
    setFormData({
      name: "",
      price: "",
      category: String(categories[0]?.id || ""),
      description: "",
      ingredients: "",
      image_url: "",
      image: null,
      is_available: true,
      variations: [],
    });
    setShowModal(true);
  };

  const openEditModal = (item: MenuItem) => {
    setEditingItem(item);
    setFormData({
      name: item.name,
      price: item.price.toString(),
      category: item.category.toString(),
      description: item.description,
      ingredients: item.ingredients || "",
      image_url: item.image_display_url,
      image: null,
      is_available: item.is_available,
      variations: (() => {
        const vData = (item.variations_data ||
          (typeof item.variations === "string"
            ? JSON.parse(item.variations || "{}")
            : item.variations)) as Record<string, any>;
        return vData
          ? Object.entries(vData).map(([name, price]) => ({
              name,
              price: String(price),
            }))
          : [];
      })(),
    });
    setShowModal(true);
  };

  const openAddCategory = () => {
    setEditingCategory(null);
    setCategoryFormData({ name: "", image: null, image_url: "" });
    setShowCategoryModal(true);
  };

  const openEditCategory = (cat: Category) => {
    setEditingCategory(cat);
    setCategoryFormData({
      name: cat.name,
      image: null,
      image_url: cat.image_url || "",
    });
    setShowCategoryModal(true);
  };

  const handleManagementSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const data = new FormData();
      data.append("name", formData.name);
      data.append("price", formData.price);
      data.append("category", formData.category);
      data.append("description", formData.description);
      data.append("ingredients", formData.ingredients);
      data.append("is_available", String(formData.is_available));

      const variationObj: Record<string, number> = {};
      formData.variations.forEach(v => {
        if (v.name && v.price) variationObj[v.name] = parseFloat(v.price);
      });
      data.append("variations", JSON.stringify(variationObj));

      if (formData.image instanceof File) {
        data.append("image", formData.image);
      }
      if (formData.image_url) {
        data.append("image_url", formData.image_url);
      }

      // Proper Validation Check
      if (!formData.name.trim()) throw new Error("Item name is mandatory");
      if (parseFloat(formData.price) <= 0)
        throw new Error("Price must be a positive value");
      if (formData.variations.some(v => v.name && isNaN(parseFloat(v.price))))
        throw new Error("Variation prices must be numeric");

      if (editingItem) {
        const res = await axiosMultipartInstance.patch(
          `/menu-items/${editingItem.id}/`,
          data,
        );
        setItems(prev =>
          prev.map(i => (i.id === editingItem.id ? res.data : i)),
        );
        toast.success("Dish profile updated");
      } else {
        const res = await axiosMultipartInstance.post("/menu-items/", data);
        setItems(prev => [res.data, ...prev]);
        setSelectedCategory("All");
        toast.success("Dish added to collection");
      }
      setShowModal(false);
    } catch (err: any) {
      toast.error(err.message || "Failed to commit dish data");
    } finally {
      setSubmitting(false);
    }
  };

  const handleCategorySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const data = new FormData();
      data.append("name", categoryFormData.name);
      if (categoryFormData.image instanceof File) {
        data.append("image", categoryFormData.image);
      }

      if (editingCategory) {
        const res = await axiosMultipartInstance.patch(
          `/categories/${editingCategory.id}/`,
          data,
        );
        setCategories(prev =>
          prev.map(c => (c.id === editingCategory.id ? res.data : c)),
        );
        toast.success("Category refined");
      } else {
        const res = await axiosMultipartInstance.post("/categories/", data);
        setCategories(prev => [...prev, res.data]);
        toast.success("Category added to catalog");
      }
      setShowCategoryModal(false);
    } catch (err) {
      toast.error("Failed to save category");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deletingId) return;
    try {
      await axiosMultipartInstance.delete(`/menu-items/${deletingId}/`);
      setItems(prev => prev.filter(i => i.id !== deletingId));
      toast.success("Dish removed");
    } catch {
      toast.error("Removal failed");
    } finally {
      setDeletingId(null);
    }
  };

  const handleCategoryDelete = async () => {
    if (!deletingId) return;
    try {
      await axiosMultipartInstance.delete(`/categories/${deletingId}/`);
      setCategories(prev => prev.filter(c => c.id !== deletingId));
      toast.success("Category removed");
    } catch {
      toast.error("Delete failed");
    } finally {
      setDeletingId(null);
    }
  };

  const filteredItems = items.filter(i => {
    const matchCat = selectedCategory === "All" || i.category_name === selectedCategory;
    const term = deferredSearchTerm.toLowerCase();
    const matchSearch = i.name.toLowerCase().includes(term) || 
                      i.description.toLowerCase().includes(term);
    return matchCat && matchSearch;
  });

  return (
    <div className="space-y-8 animate-in slide-in-from-bottom duration-500 max-h-screen overflow-y-auto thin-scrollbar px-4 sm:px-0 sm:pr-4">
      <header className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 bg-slate-900/40 p-8 rounded-[40px] border border-white/5">
        <div>
          <h2 className="text-3xl font-black text-slate-100 uppercase tracking-tighter">
            Digital Menu
          </h2>
          <p className="text-xs text-slate-500 mt-1 uppercase font-bold tracking-[0.3em] ml-1">
            {items.length} Culinary Assets
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-4 w-full lg:w-auto relative">
          <div className={`relative flex items-center glass p-2 w-full lg:w-96 border border-white/5 focus-within:border-amber-500/50 transition-all rounded-2xl ${isFocused && searchTerm.length > 0 && "rounded-b-none"}`}>
            <input
              type="text"
              placeholder="Search dishes or ingredients..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              onFocus={() => setIsFocused(true)}
              onBlur={() => setTimeout(() => setIsFocused(false), 200)}
              className="bg-transparent border-none text-slate-100 w-full outline-none px-4 py-3 text-sm placeholder:text-slate-600 font-medium"
            />
            <Search size={18} className="text-slate-500 mr-2 shrink-0" />
          </div>

          {isFocused && searchTerm.length > 0 && (
            <div className="absolute top-full left-0 right-0 z-50 bg-slate-900/95 backdrop-blur-3xl border border-t-0 border-white/10 rounded-b-2xl overflow-hidden shadow-2xl glass animate-in slide-in-from-top-2">
              <div className="max-h-80 overflow-y-auto thin-scrollbar">
                {filteredItems.length > 0 ? (
                  filteredItems.slice(0, 6).map((item) => (
                    <div
                      key={item.id}
                      onClick={() => {
                        setViewingItem(item);
                        setShowViewModal(true);
                      }}
                      className="flex items-center gap-4 px-5 py-4 hover:bg-white/5 cursor-pointer border-b border-white/5 last:border-0 transition-colors"
                    >
                      <div className="h-12 w-12 rounded-xl bg-cover bg-center shrink-0 border border-white/10" style={{ backgroundImage: `url(${item.image_display_url})` }} />
                      <div className="flex flex-col min-w-0">
                        <p className="text-sm font-bold text-slate-100 truncate uppercase tracking-tight">{item.name}</p>
                        <p className="text-xs text-amber-500 font-black">NRS {item.price}</p>
                        <p className="text-[10px] text-slate-500 truncate font-semibold">{item.category_name}</p>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="p-6 text-xs text-slate-600 font-black uppercase tracking-widest text-center">No Culinary Matches</p>
                )}
              </div>
            </div>
          )}
          {isAdmin && (
            <div className="flex gap-3 w-full sm:w-auto overflow-x-auto sm:overflow-visible pb-2 sm:pb-0">
               <button onClick={() => setShowCategoryList(true)} className="glass border-white/5 text-slate-400 hover:text-amber-500 px-6 py-4 rounded-2xl flex items-center gap-2 text-[10px] uppercase font-black tracking-widest transition-all active:scale-95 whitespace-nowrap">
                 <Filter size={16} className="text-amber-500" /> Catalog
               </button>
               <button onClick={openAddModal} className="bg-amber-500 text-black px-8 py-4 rounded-2xl flex items-center gap-2 text-[10px] uppercase font-black tracking-widest hover:bg-amber-400 transition-all shadow-xl shadow-amber-500/20 active:scale-95 whitespace-nowrap">
                 <PlusCircle size={16} /> Add Dish
               </button>
            </div>
          )}
        </div>
      </header>

      <div className="flex gap-4 overflow-x-auto pb-6 thin-scrollbar pt-2 px-1">
        <button
          onClick={() => setSelectedCategory("All")}
          className={`px-8 py-4 rounded-[24px] text-[10px] font-black uppercase tracking-[0.2em] transition-all border shrink-0 flex items-center gap-3 ${
            selectedCategory === "All"
              ? "bg-amber-500 text-black border-amber-500 shadow-xl shadow-amber-500/20 active:scale-95"
              : "bg-white/5 text-slate-400 hover:bg-white/10 hover:border-white/10 border-white/5 active:scale-95"
          }`}
        >
          All Items
        </button>
        {categories.map(cat => (
          <button
            key={cat.id}
            onClick={() => setSelectedCategory(cat.name)}
            className={`group px-8 py-4 rounded-[24px] text-[10px] font-black uppercase tracking-[0.2em] transition-all border shrink-0 flex items-center gap-4 ${
              selectedCategory === cat.name
                ? "bg-amber-500 text-black border-amber-500 shadow-xl shadow-amber-500/20 active:scale-95"
                : "bg-white/5 text-slate-400 hover:bg-white/10 hover:border-white/10 border-white/5 active:scale-95"
            }`}
          >
            {cat.image_url_display ? (
              <img
                src={cat.image_url_display}
                className={`w-6 h-6 rounded-full object-cover transition-all ${selectedCategory === cat.name ? "brightness-110 shadow-lg" : "grayscale group-hover:grayscale-0 opacity-60 group-hover:opacity-100"}`}
                alt=""
              />
            ) : (
              <Filter size={14} className="text-amber-500/50" />
            )}
            {cat.name}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {[1, 2, 3, 4, 5, 6, 7, 8].map(i => (
            <div
              key={i}
              className="h-80 glass bg-white/[0.02] rounded-[40px] animate-pulse"
            />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8 pb-32">
          {filteredItems.map(item => (
            <div
              key={item.id}
              onClick={() => {
                setViewingItem(item);
                setShowViewModal(true);
              }}
              className="glass flex flex-col group overflow-hidden border border-white/5 relative cursor-pointer glass-hover rounded-[40px] shadow-xl shadow-black/10 transition-all active:scale-[0.98]"
            >
              {!item.is_available && (
                <div className="absolute top-6 left-6 z-10 bg-rose-600/90 backdrop-blur-xl text-white text-[9px] font-black uppercase tracking-[0.2em] px-4 py-2 rounded-xl shadow-2xl">
                  SOLD OUT
                </div>
              )}
              <div
                className="h-56 bg-cover bg-center overflow-hidden transition-transform duration-700 group-hover:scale-105"
                style={{
                  backgroundImage: `url(${item.image_display_url || "https://images.unsplash.com/photo-1546271876-af6caec5fae5?w=500"})`,
                }}
              >
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent opacity-60" />
              </div>
              <div className="p-7 flex flex-col flex-1 relative bg-slate-900/40 backdrop-blur-md">
                <div className="flex justify-between items-start mb-3">
                  <h4 className="text-base font-black text-slate-100 line-clamp-1 leading-tight uppercase tracking-tight">{item.name}</h4>
                  {(!item.variations_data || Object.keys(item.variations_data).length === 0) && (
                    <span className="text-sm font-black text-amber-500 whitespace-nowrap ml-3 drop-shadow-lg transition-all animate-in fade-in">NRS {item.price}</span>
                  )}
                </div>
                {item.variations_data && Object.keys(item.variations_data).length > 0 && (
                   <p className="text-[10px] font-black text-amber-500/80 mb-2 uppercase tracking-widest">Multi-Variety Pricing</p>
                )}
                <p className="text-[11px] text-slate-500 mb-6 line-clamp-2 leading-relaxed font-semibold">
                  {item.description}
                </p>

                <div className="flex justify-between items-center mt-auto pt-4 border-t border-white/5">
                  <span className="text-[9px] font-black text-slate-400 bg-white/5 px-3 py-1.5 rounded-xl uppercase tracking-widest border border-white/5">
                    {item.category_name}
                  </span>
                  <div className="flex gap-2">
                    {isAdmin && (
                      <>
                        <button
                          onClick={e => {
                            e.stopPropagation();
                            openEditModal(item);
                          }}
                          className="p-3 glass bg-white/5 text-slate-400 hover:text-amber-400 hover:border-amber-400/30 border border-white/5 rounded-2xl transition-all hover:scale-110 active:scale-95"
                          title="Edit Dish"
                        >
                          <Edit3 size={16} />
                        </button>
                        <button
                          onClick={e => {
                            e.stopPropagation();
                            setDeletingId(item.id);
                            setShowDeleteConfirm(true);
                          }}
                          className="p-3 glass bg-white/5 text-slate-400 hover:text-rose-500 hover:border-rose-500/30 border border-white/5 rounded-2xl transition-all hover:scale-110 active:scale-95"
                          title="Purge"
                        >
                          <Trash2 size={16} />
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Dish Modal */}
      {showModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
          <div
            className="absolute inset-0 bg-black/80 backdrop-blur-xl"
            onClick={() => setShowModal(false)}
          />
          <div className="relative glass p-6 sm:p-10 rounded-[32px] sm:rounded-[48px] w-full max-w-2xl border border-white/10 shadow-2xl animate-in zoom-in-95 duration-200 bg-slate-900/95 overflow-hidden">
            <header className="flex justify-between items-center mb-6">
              <div>
                <h3 className="sm:text-2xl text-xl font-black text-slate-100 uppercase tracking-tighter">
                  {editingItem ? "Refine Item" : "New Creation"}
                </h3>
                <p className="text-xs text-slate-500 uppercase tracking-[0.4em] font-black mt-2">
                  Culinary Metadata Framework
                </p>
              </div>
              <button
                onClick={() => setShowModal(false)}
                className="w-12 h-12 rounded-[22px] bg-white/5 flex items-center justify-center text-slate-500 hover:text-white transition-all active:scale-90"
              >
                <X size={24} />
              </button>
            </header>

            <div className="max-h-[460px] overflow-y-auto pr-4 thin-scrollbar space-y-4">
              <form onSubmit={handleManagementSubmit} className="space-y-6 sm:space-y-8">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase text-slate-500 tracking-[0.3em] ml-2">
                      Dish Nomenclature
                    </label>
                    <input
                      required
                      type="text"
                      value={formData.name}
                      onChange={e =>
                        setFormData({ ...formData, name: e.target.value })
                      }
                      className="w-full bg-slate-950 border border-white/10 rounded-2xl px-6 py-5 text-sm outline-none focus:border-amber-500 transition-all text-white font-bold"
                      placeholder="E.g. Sapphire Steak"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase text-slate-500 tracking-[0.3em] ml-2">
                      Valuation (NRS)
                    </label>
                    <input
                      required
                      type="number"
                      step="0.01"
                      value={formData.price}
                      onChange={e =>
                        setFormData({ ...formData, price: e.target.value })
                      }
                      className="w-full bg-slate-950 border border-white/10 rounded-2xl px-6 py-5 text-sm outline-none focus:border-amber-500 transition-all text-white font-bold"
                      placeholder="0.00"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase text-slate-500 tracking-[0.3em] ml-2">
                    Assigned Category
                  </label>
                  <select
                    value={formData.category}
                    onChange={e =>
                      setFormData({ ...formData, category: e.target.value })
                    }
                    className="w-full bg-slate-950 border border-white/10 rounded-2xl px-6 py-5 text-sm outline-none focus:border-amber-500 transition-all text-white appearance-none font-bold"
                  >
                    {categories.map(c => (
                      <option key={c.id} value={c.id} className="bg-slate-950">
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-3">
                  <label className="text-[10px] font-black uppercase text-slate-500 tracking-[0.3em] ml-2">
                    Visual Content Architecture
                  </label>
                  <div className="glass bg-white/5 p-4 sm:p-6 rounded-[24px] sm:rounded-[32px] border border-white/10 space-y-4 sm:space-y-6">
                    <div className="flex gap-6">
                      <div className="w-24 h-24 rounded-[28px] bg-slate-950 flex items-center justify-center border border-white/15 shrink-0 overflow-hidden shadow-inner">
                        {formData.image || formData.image_url ? (
                          <img
                            src={
                              formData.image
                                ? URL.createObjectURL(formData.image)
                                : formData.image_url
                            }
                            className="w-full h-full object-cover"
                            alt=""
                          />
                        ) : (
                          <ImageIcon size={32} className="text-slate-800" />
                        )}
                      </div>
                      <div className="flex-1 flex flex-col justify-center gap-3">
                        <label
                          htmlFor="item-image"
                          className="bg-amber-500 text-black text-[10px] font-black uppercase tracking-[0.3em] px-6 py-4 rounded-[20px] cursor-pointer hover:bg-amber-400 transition-all text-center shadow-lg shadow-amber-500/20 active:scale-95"
                        >
                          Cloud Upload Agent
                        </label>
                        <input
                          type="file"
                          id="item-image"
                          className="hidden"
                          accept="image/*"
                          onChange={e =>
                            setFormData({
                              ...formData,
                              image: e.target.files ? e.target.files[0] : null,
                            })
                          }
                        />
                      </div>
                    </div>
                    <input
                      type="url"
                      value={formData.image_url}
                      onChange={e =>
                        setFormData({ ...formData, image_url: e.target.value })
                      }
                      className="w-full bg-slate-950 border border-white/10 rounded-2xl px-5 py-4 text-[11px] text-slate-400 outline-none focus:border-amber-500/50 transition-all font-mono"
                      placeholder="External Image Proxy URL..."
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase text-slate-500 tracking-[0.3em] ml-2">
                    Culinary Synopsis
                  </label>
                  <textarea
                    required
                    value={formData.description}
                    onChange={e =>
                      setFormData({ ...formData, description: e.target.value })
                    }
                    className="w-full bg-slate-950 border border-white/10 rounded-3xl px-6 py-5 text-sm outline-none focus:border-amber-500 transition-all text-white h-24 resize-none font-medium leading-relaxed"
                    placeholder="Detailed sensory profile..."
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase text-slate-500 tracking-[0.3em] ml-2">
                    Culinary Components (Ingredients)
                  </label>
                  <textarea
                    required
                    value={formData.ingredients}
                    onChange={e =>
                      setFormData({ ...formData, ingredients: e.target.value })
                    }
                    className="w-full bg-slate-950 border border-white/10 rounded-3xl px-6 py-5 text-sm outline-none focus:border-amber-500 transition-all text-white h-24 resize-none font-medium leading-relaxed"
                    placeholder="e.g. Wagyu Beef, Sea Salt, Truffle Oil (Comma-separated for AI analysis)"
                  />
                </div>

                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest ml-2">
                      Variations & Differential Pricing
                    </label>
                    <button
                      type="button"
                      onClick={() =>
                        setFormData({
                          ...formData,
                          variations: [
                            ...formData.variations,
                            { name: "", price: "" },
                          ],
                        })
                      }
                      className="text-[9px] font-black uppercase text-amber-500 hover:text-amber-400 flex items-center gap-1.5 px-3 py-1 bg-amber-500/10 rounded-lg"
                    >
                      Add Variation
                    </button>
                  </div>
                  <div className="space-y-3">
                    {formData.variations.map((v, i) => (
                      <div
                        key={i}
                        className="flex gap-3 items-center glass bg-white/5 p-3 rounded-2xl border border-white/5"
                      >
                        <input
                          placeholder="Type (e.g. Veg)"
                          value={v.name}
                          onChange={e => {
                            const nv = [...formData.variations];
                            nv[i].name = e.target.value;
                            setFormData({ ...formData, variations: nv });
                          }}
                          className="flex-1 bg-slate-950 border border-white/10 rounded-xl px-4 py-2 text-xs text-white"
                        />
                        <input
                          placeholder="Price"
                          type="number"
                          value={v.price}
                          onChange={e => {
                            const nv = [...formData.variations];
                            nv[i].price = e.target.value;
                            setFormData({ ...formData, variations: nv });
                          }}
                          className="w-24 bg-slate-950 border border-white/10 rounded-xl px-4 py-2 text-xs text-white"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setFormData({
                              ...formData,
                              variations: formData.variations.filter(
                                (_, idx) => idx !== i,
                              ),
                            })
                          }
                          className="p-2 text-rose-500 hover:bg-rose-500/10 rounded-lg transition-all"
                        >
                          <X size={14} />
                        </button>
                      </div>
                    ))}
                    {formData.variations.length === 0 && (
                      <p className="text-[9px] text-slate-600 uppercase font-bold text-center py-4 border border-dashed border-white/5 rounded-2xl">
                        Standard Pricing Only
                      </p>
                    )}
                  </div>
                </div>

                <label htmlFor="avail" className="flex items-center gap-4 glass bg-white/5 p-6 rounded-[28px] border border-white/5 group hover:border-amber-500/30 transition-all cursor-pointer">
                  <div className="relative">
                    <input id="avail" type="checkbox" checked={formData.is_available} onChange={e => setFormData({ ...formData, is_available: e.target.checked })} 
                           className="sr-only" />
                    <div className={`w-12 h-6 rounded-full transition-colors ${formData.is_available ? 'bg-amber-500' : 'bg-slate-700'}`} />
                    <div className={`absolute left-1 top-1 w-4 h-4 rounded-full bg-white transition-transform ${formData.is_available ? 'translate-x-6' : 'translate-x-0'}`} />
                  </div>
                  <span className="text-xs font-black text-slate-300 uppercase tracking-[0.2em]">Operational Availability</span>
                </label>

                <Button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3 rounded-[24px] tracking-[0.5em] uppercase text-[11px] font-black shadow-2xl shadow-amber-500/20 active:scale-95"
                >
                  {submitting
                    ? "Synchronizing Asset..."
                    : editingItem
                      ? "Update dish profile"
                      : "Commit to Menu"}
                </Button>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Catalog (Category Management) Modal */}
      {showCategoryList && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-6">
          <div
            className="absolute inset-0 bg-black/90 backdrop-blur-2xl"
            onClick={() => setShowCategoryList(false)}
          />
          <div className="relative glass p-6 sm:p-10 rounded-[32px] sm:rounded-[50px] w-full max-w-2xl border border-white/10 shadow-huge animate-in zoom-in-95 duration-300 bg-slate-950/80">
            <header className="flex justify-between items-center mb-10">
              <div>
                <h3 className="text-3xl font-black text-slate-100 uppercase tracking-tighter">
                  Genre Catalog
                </h3>
                <p className="text-xs text-slate-500 uppercase tracking-[0.4em] font-black mt-2">
                  Menu Categorization Protocol
                </p>
              </div>
              <button
                onClick={() => setShowCategoryList(false)}
                className="w-12 h-12 rounded-[20px] bg-white/5 flex items-center justify-center text-slate-500 hover:text-white transition-all active:scale-90"
              >
                <X size={24} />
              </button>
            </header>

            <div className="space-y-6 max-h-[500px] overflow-y-auto pr-2 thin-scrollbar">
              <button
                onClick={openAddCategory}
                className="w-full group glass border-amber-500/20 hover:border-amber-500/50 p-6 rounded-[32px] flex items-center justify-center gap-4 transition-all active:scale-95"
              >
                <PlusCircle
                  size={24}
                  className="text-amber-500 group-hover:scale-110 transition-transform"
                />
                <span className="text-xs font-black uppercase tracking-[0.4em] text-slate-300 group-hover:text-amber-500">
                  Append New Genre
                </span>
              </button>

              <div className="grid grid-cols-1 gap-4">
                {categories.map(cat => (
                  <div
                    key={cat.id}
                    className="glass bg-white/[0.03] p-5 rounded-[28px] border border-white/5 flex items-center justify-between group hover:bg-white/5 transition-all"
                  >
                    <div className="flex items-center gap-5">
                      <div className="w-16 h-16 rounded-[20px] bg-black overflow-hidden border border-white/10 shadow-inner">
                        {cat.image_url_display ? (
                          <img
                            src={cat.image_url_display}
                            className="w-full h-full object-cover"
                            alt=""
                          />
                        ) : (
                          <Filter className="m-auto text-slate-800" />
                        )}
                      </div>
                      <div>
                        <h4 className="text-sm font-black text-slate-100 uppercase tracking-widest">
                          {cat.name}
                        </h4>
                        <p className="text-[9px] font-bold text-slate-600 uppercase tracking-[0.2em] mt-1">
                          {items.filter(i => i.category === cat.id).length}{" "}
                          Associated Items
                        </p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => openEditCategory(cat)}
                        className="p-3 glass rounded-xl text-slate-500 hover:text-amber-500 transition-all"
                      >
                        <Edit3 size={16} />
                      </button>
                      <button
                        onClick={() => {
                          setDeletingId(cat.id);
                          setShowCategoryDeleteConfirm(true);
                        }}
                        className="p-3 glass rounded-xl text-slate-500 hover:text-rose-500 transition-all"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Category Add/Edit Modal */}
      {showCategoryModal && (
        <div className="fixed inset-0 z-[130] flex items-center justify-center p-6">
          <div
            className="absolute inset-0 bg-black/80 backdrop-blur-md"
            onClick={() => setShowCategoryModal(false)}
          />
          <div className="relative glass p-10 rounded-[40px] w-full max-w-md border border-white/10 shadow-2xl animate-in zoom-in-95 duration-200 bg-slate-900/95 overflow-hidden thin-scrollbar">
            <header className="flex justify-between items-center mb-10 border-b border-white/5 pb-8">
              <h3 className="text-xl font-black text-slate-100 uppercase tracking-[0.4em]">
                {editingCategory ? "Alter Genre" : "Define Genre"}
              </h3>
              <button
                onClick={() => setShowCategoryModal(false)}
                className="text-slate-500 hover:text-white transition-all active:scale-90"
              >
                <X size={24} />
              </button>
            </header>

            <form onSubmit={handleCategorySubmit} className="space-y-8">
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase text-slate-500 tracking-[0.3em] ml-2">
                  Genre Descriptor
                </label>
                <input
                  required
                  type="text"
                  value={categoryFormData.name}
                  onChange={e =>
                    setCategoryFormData({
                      ...categoryFormData,
                      name: e.target.value,
                    })
                  }
                  className="w-full bg-slate-950 border border-white/10 rounded-2xl px-6 py-5 text-sm text-slate-100 font-bold outline-none focus:border-amber-500 transition-all"
                  placeholder="e.g. Vintage Wines"
                />
              </div>

              <div className="space-y-3">
                <label className="text-[10px] font-black uppercase text-slate-500 tracking-[0.3em] ml-2">
                  Visual Symbolic Asset
                </label>
                <div className="flex gap-5 items-center glass bg-white/5 p-6 rounded-[28px] border border-white/5">
                  <div className="w-20 h-20 rounded-[20px] bg-slate-950 flex items-center justify-center border border-white/10 overflow-hidden shadow-inner">
                    {categoryFormData.image ? (
                      <img
                        src={URL.createObjectURL(categoryFormData.image)}
                        className="w-full h-full object-cover"
                        alt=""
                      />
                    ) : categoryFormData.image_url ? (
                      <img
                        src={categoryFormData.image_url}
                        className="w-full h-full object-cover"
                        alt=""
                      />
                    ) : (
                      <ImageIcon size={28} className="text-slate-800" />
                    )}
                  </div>
                  <div className="flex-1 flex flex-col gap-2">
                    <label
                      htmlFor="cat-image"
                      className="text-[10px] font-black uppercase tracking-[0.2em] text-amber-500/80 border border-amber-500/20 px-5 py-3 rounded-xl cursor-pointer hover:bg-amber-500 hover:text-black transition-all text-center"
                    >
                      Asset Agent
                    </label>
                    <input
                      type="file"
                      id="cat-image"
                      className="hidden"
                      accept="image/*"
                      onChange={e =>
                        setCategoryFormData({
                          ...categoryFormData,
                          image: e.target.files ? e.target.files[0] : null,
                        })
                      }
                    />
                  </div>
                </div>
              </div>

              <div className="pt-6">
                <Button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-6 rounded-[20px] text-[10px] font-black uppercase tracking-[0.5em] shadow-xl shadow-amber-500/10 active:scale-95"
                >
                  {submitting
                    ? "Processing..."
                    : editingCategory
                      ? "Refine Genre"
                      : "Instantiate Genre"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Item View Modal */}
      <Dialog
        isOpen={showViewModal}
        onClose={() => setShowViewModal(false)}
        title="Asset Insight"
        description="Detailed Culinary Specifications"
      >
        {viewingItem && (
          <div className="space-y-8 animate-in fade-in zoom-in-95 duration-300">
            <div className="h-72 rounded-[40px] overflow-hidden border border-white/10 shadow-2xl relative group">
              <img
                src={
                  viewingItem.image_display_url ||
                  "https://images.unsplash.com/photo-1546271876-af6caec5fae5?w=800"
                }
                className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110"
                alt=""
              />
              <div className="absolute top-6 right-6 bg-amber-500 text-black px-6 py-3 rounded-2xl font-black text-lg shadow-xl shadow-amber-500/20">
                NRS {viewingItem.price}
              </div>
              {!viewingItem.is_available && (
                <div className="absolute inset-0 bg-slate-950/60 backdrop-blur-[2px] flex items-center justify-center">
                  <span className="bg-rose-600 text-white px-8 py-4 rounded-2xl font-black text-xl tracking-[0.3em] shadow-2xl">
                    UNAVAILABLE
                  </span>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-6">
                <div>
                  <label className="text-[10px] font-black uppercase text-slate-500 tracking-[0.3em] mb-3 block">
                    Designation
                  </label>
                  <h4 className="text-3xl font-black text-white leading-tight">
                    {viewingItem.name}
                  </h4>
                </div>
                <div>
                  <label className="text-[10px] font-black uppercase text-slate-500 tracking-[0.3em] mb-2 block">
                    Sensory Profile
                  </label>
                  <p className="text-slate-400 font-medium leading-relaxed">
                    {viewingItem.description}
                  </p>
                </div>
              </div>

              <div className="space-y-6 pt-1 md:pt-0">
                <div>
                  <label className="text-[10px] font-black uppercase text-slate-500 tracking-[0.3em] mb-4 block">
                    Molecular Blueprint (Ingredients)
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {viewingItem.ingredients.split(",").map((ing, i) => (
                      <span
                        key={i}
                        className="px-4 py-2 bg-white/5 border border-white/5 rounded-xl text-[10px] font-black text-slate-300 uppercase tracking-widest hover:border-amber-500/30 transition-all"
                      >
                        {ing.trim()}
                      </span>
                    ))}
                  </div>
                </div>

                {(() => {
                  const vData = (viewingItem.variations_data ||
                    (typeof viewingItem.variations === "string"
                      ? JSON.parse(viewingItem.variations || "{}")
                      : viewingItem.variations)) as Record<string, any>;
                  return vData && Object.keys(vData).length > 0 ? (
                    <div>
                      <label className="text-[10px] font-black uppercase text-slate-500 tracking-[0.3em] mb-4 block">
                        Variety Architecture
                      </label>
                      <div className="grid grid-cols-1 gap-2">
                        {Object.entries(vData).map(([name, price], i) => (
                          <div
                            key={i}
                            className="flex justify-between items-center bg-white/[0.03] p-4 rounded-2xl border border-white/5 group hover:bg-white/5 transition-all"
                          >
                            <span className="text-xs font-black text-slate-400 uppercase tracking-widest">
                              {name}
                            </span>
                            <span className="text-sm font-black text-amber-500">
                              NRS {price}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : null;
                })()}
              </div>
            </div>

            <div className="flex gap-4 pt-4 border-t border-white/5">
              <span className="text-[10px] font-black text-slate-500 bg-white/5 px-5 py-3 rounded-xl uppercase tracking-[0.2em]">
                {viewingItem.category_name} CATALOGUE
              </span>
              <span
                className={`text-[10px] font-black px-5 py-3 rounded-xl uppercase tracking-[0.2em] border ${viewingItem.is_available ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/20" : "bg-rose-500/10 text-rose-500 border-rose-500/20"}`}
              >
                {viewingItem.is_available
                  ? "Active in manifest"
                  : "Staged/Unavailable"}
              </span>
            </div>
          </div>
        )}
      </Dialog>

      {/* Delete Confirmation Alerts */}
      <AlertDialog
        isOpen={showDeleteConfirm}
        onClose={() => setShowDeleteConfirm(false)}
        onConfirm={handleDelete}
        title="Asset Purge"
        message="Are you certain you wish to terminate this culinary asset from the primary manifest? This action is irreversible."
        confirmText="Confirm Purge"
        isDestructive={true}
      />

      <AlertDialog
        isOpen={showCategoryDeleteConfirm}
        onClose={() => setShowCategoryDeleteConfirm(false)}
        onConfirm={handleCategoryDelete}
        title="Genre Purge"
        message="A genre termination will affect all associated items within the manifest. Proceed with structural deletion?"
        confirmText="Confirm Purge"
        isDestructive={true}
      />
    </div>
  );
};

export default Menu;
