import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Package, ShoppingBag, BarChart2, Users, Plus, Pencil, Trash2, X, Check, ChevronDown } from 'lucide-react';
import api from '../lib/api';
import useProductStore from '../store/productStore';
import useOrderStore from '../store/orderStore';
import { useToastStore } from '../components/ui/Toast';
import { uploadProductImage } from '../lib/supabase';

const statusColors = {
  delivered: 'bg-green-100 text-green-700',
  shipped:   'bg-blue-100 text-blue-700',
  processing:'bg-yellow-100 text-yellow-700',
  cancelled: 'bg-red-100 text-red-600',
};

const CATEGORIES = ['Sarees', 'Kurtis', 'Western', 'Festive'];

// ── Product Form Modal ─────────────────────────────────────────────────────────
const ProductModal = ({ product, onClose, onSave }) => {
  const [form, setForm] = useState({
    name: product?.name || '',
    description: product?.description || '',
    price: product?.price || '',
    category: product?.category || CATEGORIES[0],
    stock: product?.stock || '',
    sizes: product?.sizes?.join(', ') || '',
    colors: product?.colors?.join(', ') || '',
    image: product?.image || '',
  });
  const [saving, setSaving] = useState(false);
  const [imageFile, setImageFile] = useState(null);

  const handleSave = async () => {
    if (!form.name || !form.price || !form.category) return;
    setSaving(true);
    
    let imageUrl = form.image;
    try {
      if (imageFile) {
        imageUrl = await uploadProductImage(imageFile);
      }
    } catch (err) {
      alert('Image upload failed: ' + err.message);
      setSaving(false);
      return;
    }

    const payload = {
      ...form,
      image: imageUrl,
      price: Number(form.price),
      stock: Number(form.stock),
      sizes: form.sizes.split(',').map(s => s.trim()).filter(Boolean),
      colors: form.colors.split(',').map(c => c.trim()).filter(Boolean),
    };
    await onSave(payload);
    setSaving(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-[100] flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
        className="bg-white w-full max-w-lg flex flex-col"
        style={{ maxHeight: '90vh' }}
      >
        {/* Sticky header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-100 flex-shrink-0">
          <h2 className="font-serif text-2xl">{product ? 'Edit Product' : 'Add Product'}</h2>
          <button onClick={onClose}><X className="w-5 h-5 text-gray-400 hover:text-primary transition-colors" /></button>
        </div>

        {/* Scrollable form body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5 min-h-0">
          {[
            { key: 'name', label: 'Product Name', type: 'text' },
            { key: 'price', label: 'Price (₹)', type: 'number' },
            { key: 'stock', label: 'Stock Quantity', type: 'number' },
            { key: 'sizes', label: 'Sizes (comma separated)', type: 'text' },
            { key: 'colors', label: 'Colors (comma separated)', type: 'text' },
          ].map(({ key, label, type }) => (
            <div key={key}>
              <label className="block text-xs text-gray-400 uppercase tracking-wider mb-1">{label}</label>
              <input
                type={type}
                value={form[key]}
                onChange={e => setForm({ ...form, [key]: e.target.value })}
                className="w-full border-b border-gray-200 py-2 outline-none focus:border-primary transition-colors text-sm text-text"
              />
            </div>
          ))}
          <div>
            <label className="block text-xs text-gray-400 uppercase tracking-wider mb-1">Product Image</label>
            <input
              type="file"
              accept="image/*"
              onChange={e => setImageFile(e.target.files[0])}
              className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:border-0 file:text-xs file:font-sans file:uppercase file:tracking-wider file:bg-primary file:text-white hover:file:bg-secondary hover:file:text-primary transition-all cursor-pointer"
            />
            {(form.image || imageFile) && (
              <div className="mt-2 text-xs text-gray-400">
                {imageFile ? imageFile.name : 'Current: ' + form.image.split('/').pop()}
              </div>
            )}
          </div>
          <div>
            <label className="block text-xs text-gray-400 uppercase tracking-wider mb-1">Category</label>
            <select
              value={form.category}
              onChange={e => setForm({ ...form, category: e.target.value })}
              className="w-full border-b border-gray-200 py-2 outline-none focus:border-primary bg-transparent text-sm text-text"
            >
              {CATEGORIES.map(c => <option key={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs text-gray-400 uppercase tracking-wider mb-1">Description</label>
            <textarea
              rows={3}
              value={form.description}
              onChange={e => setForm({ ...form, description: e.target.value })}
              className="w-full border border-gray-200 p-2 outline-none focus:border-primary transition-colors text-sm text-text resize-none"
            />
          </div>
        </div>

        {/* Sticky footer */}
        <div className="p-6 border-t border-gray-100 flex gap-3 flex-shrink-0">
          <button onClick={onClose} className="flex-1 py-3 border border-gray-200 text-gray-500 text-sm uppercase tracking-wider hover:bg-gray-50 transition-colors">Cancel</button>
          <button onClick={handleSave} disabled={saving} className="flex-1 py-3 bg-primary text-white text-sm uppercase tracking-wider hover:bg-secondary hover:text-primary transition-all duration-300 disabled:opacity-60">
            {saving ? 'Saving...' : 'Save Product'}
          </button>
        </div>
      </motion.div>
    </div>
  );

};

// ── Products Tab ───────────────────────────────────────────────────────────────
const ProductsTab = () => {
  const { products, fetchProducts, createProduct, updateProduct, deleteProduct, isLoading } = useProductStore();
  const { addToast } = useToastStore();
  const [modal, setModal] = useState(null); // null | 'add' | product object

  useEffect(() => { fetchProducts({ limit: 50 }); }, []);

  const handleSave = async (data) => {
    const result = modal === 'add'
      ? await createProduct(data)
      : await updateProduct(modal.id, data);
    if (result.success) {
      addToast({ type: 'success', title: 'Saved!', message: `Product ${modal === 'add' ? 'created' : 'updated'}.` });
    } else {
      addToast({ type: 'error', title: 'Error', message: result.message });
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete "${name}"?`)) return;
    const result = await deleteProduct(id);
    if (result.success) addToast({ type: 'success', title: 'Deleted', message: `${name} removed.` });
    else addToast({ type: 'error', title: 'Error', message: result.message });
  };

  return (
    <>
      {modal && (
        <ProductModal
          product={modal === 'add' ? null : modal}
          onClose={() => setModal(null)}
          onSave={handleSave}
        />
      )}
      <div className="flex justify-between items-center mb-6">
        <h3 className="font-serif text-2xl">Products <span className="text-gray-400 text-lg">({products.length})</span></h3>
        <button onClick={() => setModal('add')} className="flex items-center gap-2 px-5 py-2.5 bg-primary text-white text-xs font-sans uppercase tracking-wider hover:bg-secondary hover:text-primary transition-all duration-300">
          <Plus className="w-4 h-4" /> Add Product
        </button>
      </div>
      {isLoading ? (
        <div className="text-center py-10 font-serif text-primary">Loading products...</div>
      ) : (
        <div className="bg-white shadow-sm overflow-x-auto">
          <table className="w-full min-w-[600px]">
            <thead className="bg-background">
              <tr>{['Product', 'Category', 'Price', 'Stock', 'Actions'].map(h => (
                <th key={h} className="text-left px-6 py-4 text-xs font-sans uppercase tracking-widest text-gray-400">{h}</th>
              ))}</tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {products.map(p => (
                <tr key={p.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <img src={p.image} alt={p.name} className="w-10 h-14 object-cover flex-shrink-0 bg-gray-100" />
                      <span className="font-serif text-sm text-text">{p.name}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-xs text-gray-500 uppercase tracking-wider">{p.category}</td>
                  <td className="px-6 py-4 text-sm text-text font-medium">₹{Number(p.price).toLocaleString()}</td>
                  <td className="px-6 py-4">
                    <span className={`text-sm font-medium ${Number(p.stock) < 10 ? 'text-red-500' : 'text-green-600'}`}>
                      {p.stock} units
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex gap-2">
                      <button onClick={() => setModal(p)} className="p-1.5 text-gray-400 hover:text-primary transition-colors" title="Edit">
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button onClick={() => handleDelete(p.id, p.name)} className="p-1.5 text-gray-400 hover:text-red-500 transition-colors" title="Delete">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
};

// ── Orders Tab ─────────────────────────────────────────────────────────────────
const OrdersTab = () => {
  const { orders, fetchAllOrders, updateOrderStatus, isLoading } = useOrderStore();
  const { addToast } = useToastStore();
  const [updating, setUpdating] = useState(null);

  useEffect(() => { fetchAllOrders(); }, []);

  const handleStatus = async (id, status) => {
    setUpdating(id);
    const result = await updateOrderStatus(id, status);
    setUpdating(null);
    if (result.success) addToast({ type: 'success', title: 'Updated', message: `Order status → ${status}` });
    else addToast({ type: 'error', title: 'Error', message: result.message });
  };

  return (
    <>
      <h3 className="font-serif text-2xl mb-6">Orders <span className="text-gray-400 text-lg">({orders.length})</span></h3>
      {isLoading ? (
        <div className="text-center py-10 font-serif text-primary">Loading orders...</div>
      ) : (
        <div className="bg-white shadow-sm overflow-x-auto">
          <table className="w-full min-w-[640px]">
            <thead className="bg-background">
              <tr>{['Order ID', 'Date', 'Total', 'Status', 'Update Status'].map(h => (
                <th key={h} className="text-left px-6 py-4 text-xs font-sans uppercase tracking-widest text-gray-400">{h}</th>
              ))}</tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {orders.map(o => (
                <tr key={o.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4 text-sm text-primary font-medium">{o.id}</td>
                  <td className="px-6 py-4 text-xs text-gray-500">
                    {o.created_at ? new Date(o.created_at).toLocaleDateString('en-IN') : '—'}
                  </td>
                  <td className="px-6 py-4 text-sm font-medium text-text">₹{Number(o.total_amount || 0).toLocaleString()}</td>
                  <td className="px-6 py-4">
                    <span className={`text-xs px-3 py-1 rounded-full font-sans ${statusColors[o.status] || 'bg-gray-100 text-gray-500'}`}>
                      {o.status}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <select
                      value={o.status}
                      onChange={e => handleStatus(o.id, e.target.value)}
                      disabled={updating === o.id}
                      className="text-xs border border-gray-200 px-2 py-1.5 outline-none focus:border-primary bg-white text-text cursor-pointer disabled:opacity-50"
                    >
                      {['processing', 'shipped', 'delivered', 'cancelled'].map(s => (
                        <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
};

// ── Analytics Tab ──────────────────────────────────────────────────────────────
const AnalyticsTab = () => {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    api.get('/admin/analytics')
      .then(r => setStats(r.data))
      .catch(() => setStats({ totalUsers: 0, totalProducts: 0, totalOrders: 0, totalRevenue: 0, pendingOrders: 0 }));
  }, []);

  const cards = stats ? [
    { label: 'Total Revenue', value: `₹${Number(stats.totalRevenue || 0).toLocaleString()}`, color: 'text-primary' },
    { label: 'Total Orders', value: stats.totalOrders, color: 'text-blue-600' },
    { label: 'Products', value: stats.totalProducts, color: 'text-green-600' },
    { label: 'Pending Orders', value: stats.pendingOrders, color: 'text-yellow-600' },
    { label: 'Customers', value: stats.totalUsers, color: 'text-purple-600' },
  ] : [];

  return (
    <div>
      <h3 className="font-serif text-2xl mb-6">Analytics Overview</h3>
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-10">
        {cards.map(card => (
          <div key={card.label} className="bg-white p-5 shadow-sm">
            <p className="text-xs text-gray-400 uppercase tracking-widest font-sans mb-2">{card.label}</p>
            <p className={`font-serif text-3xl ${card.color}`}>{card.value ?? '...'}</p>
          </div>
        ))}
      </div>

      <div className="bg-white p-8 shadow-sm">
        <h4 className="font-serif text-xl mb-6">Sales by Category</h4>
        {[
          { name: 'Sarees', pct: 40 }, { name: 'Festive', pct: 30 },
          { name: 'Kurtis', pct: 20 }, { name: 'Western', pct: 10 },
        ].map(cat => (
          <div key={cat.name} className="mb-4">
            <div className="flex justify-between text-sm mb-1">
              <span className="font-sans text-text">{cat.name}</span>
              <span className="font-medium text-text">{cat.pct}%</span>
            </div>
            <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-primary rounded-full"
                initial={{ width: 0 }}
                whileInView={{ width: `${cat.pct}%` }}
                viewport={{ once: true }}
                transition={{ duration: 1, ease: 'easeOut' }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// ── Users Tab ──────────────────────────────────────────────────────────────────
const UsersTab = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const { addToast } = useToastStore();

  useEffect(() => {
    api.get('/admin/users').then(r => { setUsers(r.data); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  const toggleRole = async (id, currentRole) => {
    const newRole = currentRole === 'admin' ? 'customer' : 'admin';
    try {
      const { data } = await api.put(`/admin/users/${id}/role`, { role: newRole });
      setUsers(prev => prev.map(u => u.id === id ? { ...u, role: data.role } : u));
      addToast({ type: 'success', title: 'Role updated', message: `User is now ${newRole}.` });
    } catch {
      addToast({ type: 'error', title: 'Error', message: 'Failed to update role.' });
    }
  };

  return (
    <>
      <h3 className="font-serif text-2xl mb-6">Users <span className="text-gray-400 text-lg">({users.length})</span></h3>
      {loading ? (
        <div className="text-center py-10 font-serif text-primary">Loading users...</div>
      ) : (
        <div className="bg-white shadow-sm overflow-x-auto">
          <table className="w-full min-w-[480px]">
            <thead className="bg-background">
              <tr>{['User', 'Email', 'Role', 'Actions'].map(h => (
                <th key={h} className="text-left px-6 py-4 text-xs font-sans uppercase tracking-widest text-gray-400">{h}</th>
              ))}</tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {users.map(u => (
                <tr key={u.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-secondary rounded-full flex items-center justify-center flex-shrink-0">
                        <span className="font-script text-primary text-sm">{u.name?.[0] || u.email?.[0]}</span>
                      </div>
                      <span className="font-serif text-sm text-text">{u.name || '—'}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-xs text-gray-500">{u.email}</td>
                  <td className="px-6 py-4">
                    <span className={`text-xs px-3 py-1 rounded-full font-sans ${u.role === 'admin' ? 'bg-primary/10 text-primary' : 'bg-gray-100 text-gray-500'}`}>
                      {u.role}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <button
                      onClick={() => toggleRole(u.id, u.role)}
                      className="text-xs border border-gray-200 px-3 py-1.5 hover:border-primary hover:text-primary transition-colors"
                    >
                      Make {u.role === 'admin' ? 'Customer' : 'Admin'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
};

// ── Admin Page ─────────────────────────────────────────────────────────────────
const adminTabs = [
  { id: 'products',  label: 'Products',  icon: Package },
  { id: 'orders',    label: 'Orders',    icon: ShoppingBag },
  { id: 'analytics', label: 'Analytics', icon: BarChart2 },
  { id: 'users',     label: 'Users',     icon: Users },
];

const Admin = () => {
  const [activeTab, setActiveTab] = useState('products');

  const tabContent = {
    products: <ProductsTab />,
    orders: <OrdersTab />,
    analytics: <AnalyticsTab />,
    users: <UsersTab />,
  };

  return (
    <div className="pt-32 pb-24 bg-background min-h-screen">
      <div className="container mx-auto px-6">
        <div className="flex items-center justify-between mb-10">
          <div>
            <h1 className="font-serif text-4xl text-text">Admin Panel</h1>
            <p className="text-gray-400 font-sans mt-1 text-sm">Manage your Shree Shakti store</p>
          </div>
          <span className="text-xs bg-primary text-white px-4 py-1.5 uppercase tracking-widest font-sans">Admin</span>
        </div>

        {/* Tab Navigation */}
        <div className="flex gap-1 bg-white shadow-sm mb-8 p-1 w-fit overflow-x-auto">
          {adminTabs.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              className={`flex items-center gap-2 px-5 py-3 text-xs font-sans uppercase tracking-wider whitespace-nowrap transition-all ${
                activeTab === id ? 'bg-primary text-white' : 'text-gray-500 hover:text-primary'
              }`}
            >
              <Icon className="w-4 h-4" />
              {label}
            </button>
          ))}
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.3 }}
          >
            {tabContent[activeTab]}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
};

export default Admin;
