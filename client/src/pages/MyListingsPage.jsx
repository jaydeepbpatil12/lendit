import { useState, useEffect } from 'react';
import { Plus, Pencil, Trash2, PackageOpen, SlidersHorizontal, Loader2 } from 'lucide-react';
import api from '../utils/api';
import ListingFormModal from '../components/ListingFormModal';

const FILTERS = [
  { label: 'All', value: '' },
  { label: 'For Rent', value: 'rent' },
  { label: 'For Sale', value: 'sale' },
  { label: 'Both', value: 'both' },
];

const StatusBadge = ({ status }) => {
  const styles = {
    sale: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/25',
    rent: 'bg-brand-500/15 text-brand-400 border-brand-500/25',
    both: 'bg-amber-500/15 text-amber-400 border-amber-500/25',
  };
  const labels = { sale: 'For Sale', rent: 'For Rent', both: 'Sale & Rent' };
  return (
    <span className={`text-[10px] font-semibold border px-2 py-0.5 rounded-full ${styles[status]}`}>
      {labels[status]}
    </span>
  );
};

export default function MyListingsPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const fetchListings = async () => {
    setLoading(true);
    try {
      const params = filter ? `?status=${filter}` : '';
      const { data } = await api.get(`/items/my-listings${params}`);
      setItems(data);
    } catch (err) {
      console.error('fetchListings error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchListings(); }, [filter]);

  const handleDelete = async (id) => {
    if (!window.confirm('Remove this listing?')) return;
    setDeletingId(id);
    try {
      await api.delete(`/items/${id}`);
      setItems((prev) => prev.filter((i) => i._id !== id));
    } catch { /* silent */ }
    finally { setDeletingId(null); }
  };

  const openEdit = (item) => { setEditItem(item); setShowModal(true); };
  const openNew  = ()     => { setEditItem(null); setShowModal(true); };

  return (
    <div className="flex-1 flex flex-col">
      {/* Header */}
      <div className="px-6 pt-8 pb-6 border-b border-white/5">
        <div className="max-w-5xl mx-auto flex items-center justify-between gap-4 flex-wrap">
          <div>
            <h1 className="font-display text-3xl font-bold text-white">My Listings</h1>
            <p className="text-slate-400 text-sm mt-1">Manage everything you've listed on LendIt</p>
          </div>
          <button onClick={openNew}
            className="flex items-center gap-2 gradient-brand text-white font-semibold px-5 py-2.5 rounded-xl hover:opacity-90 active:scale-[0.98] transition-all">
            <Plus size={17} /> List New Item
          </button>
        </div>

        {/* Stats row */}
        <div className="max-w-5xl mx-auto mt-5 flex gap-4 flex-wrap">
          {FILTERS.slice(1).map((f) => {
            const count = items.filter((i) => f.value === '' || i.status === f.value).length;
            return (
              <div key={f.value} className="glass rounded-xl px-4 py-2 flex items-center gap-2">
                <span className="text-slate-400 text-xs">{f.label}</span>
                <span className="font-bold text-white text-sm">{count}</span>
              </div>
            );
          })}
          <div className="glass rounded-xl px-4 py-2 flex items-center gap-2">
            <span className="text-slate-400 text-xs">Total</span>
            <span className="font-bold gradient-text text-sm">{items.length}</span>
          </div>
        </div>
      </div>

      {/* Filter tabs */}
      <div className="px-6 py-3 border-b border-white/5 flex items-center gap-2">
        <SlidersHorizontal size={14} className="text-slate-400" />
        {FILTERS.map((f) => (
          <button key={f.value} onClick={() => setFilter(f.value)}
            className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-all ${filter === f.value
              ? 'gradient-brand text-white'
              : 'bg-white/5 text-slate-400 border border-white/5 hover:bg-white/10 hover:text-white'}`}>
            {f.label}
          </button>
        ))}
      </div>

      {/* List */}
      <div className="flex-1 px-6 py-8 max-w-5xl mx-auto w-full">
        {loading ? (
          <div className="grid gap-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="glass rounded-2xl h-24 animate-pulse" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <div className="w-20 h-20 rounded-full bg-white/5 flex items-center justify-center mb-5">
              <PackageOpen size={36} className="text-slate-500" />
            </div>
            <h3 className="text-white font-semibold text-lg mb-2">No listings yet</h3>
            <p className="text-slate-400 text-sm mb-6">
              {filter ? `No items with "${FILTERS.find(f => f.value===filter)?.label}" status` : 'Start listing your items to earn!'}
            </p>
            <button onClick={openNew}
              className="gradient-brand text-white text-sm font-semibold px-6 py-2.5 rounded-xl hover:opacity-90">
              + List your first item
            </button>
          </div>
        ) : (
          <div className="grid gap-4">
            {items.map((item) => (
              <div key={item._id}
                className="glass rounded-2xl p-4 flex gap-4 items-center hover:border-brand-500/30 transition-all">
                {/* Thumbnail */}
                <div className="w-16 h-16 rounded-xl overflow-hidden bg-white/5 shrink-0">
                  {(item.images?.[0] || item.imageUrl)
                    ? <img src={item.images?.[0] || item.imageUrl} alt={item.title} className="w-full h-full object-cover" />
                    : <div className="w-full h-full flex items-center justify-center"><PackageOpen size={24} className="text-slate-600" /></div>}
                </div>
                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="text-white font-semibold text-sm truncate">{item.title}</p>
                    <StatusBadge status={item.status} />
                    {!item.isAvailable && (
                      <span className="text-[10px] font-semibold border px-2 py-0.5 rounded-full bg-red-500/15 text-red-400 border-red-500/25">
                        Unavailable
                      </span>
                    )}
                  </div>
                  <p className="text-slate-400 text-xs mt-0.5 truncate">{item.description}</p>
                  <div className="flex items-center gap-2 flex-wrap text-brand-400 font-bold text-sm mt-1">
                    {(item.status === 'sale' || item.status === 'both') && (
                      <span className="text-emerald-400">₹{item.salePrice ?? item.price}</span>
                    )}
                    {item.status === 'both' && <span className="text-slate-600">·</span>}
                    {(item.status === 'rent' || item.status === 'both') && (
                      <span className="text-brand-400">₹{item.rentPrice}/day</span>
                    )}
                    <span className="text-slate-500 font-normal text-xs">· {item.category}</span>
                  </div>
                </div>
                {/* Actions */}
                <div className="flex items-center gap-2 shrink-0">
                  <button onClick={() => openEdit(item)}
                    className="w-8 h-8 rounded-lg bg-white/5 hover:bg-brand-500/20 text-slate-400 hover:text-brand-400 flex items-center justify-center transition-all">
                    <Pencil size={14} />
                  </button>
                  <button onClick={() => handleDelete(item._id)} disabled={deletingId === item._id}
                    className="w-8 h-8 rounded-lg bg-white/5 hover:bg-red-500/20 text-slate-400 hover:text-red-400 flex items-center justify-center transition-all">
                    {deletingId === item._id ? <Loader2 size={14} className="animate-spin" /> : <Trash2 size={14} />}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <ListingFormModal
          editItem={editItem}
          onClose={() => { setShowModal(false); setEditItem(null); }}
          onSuccess={fetchListings}
        />
      )}
    </div>
  );
}
