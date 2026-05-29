import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, RefreshCw, PackageOpen, Plus, Tag, X } from 'lucide-react';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';

const STATUS_FILTERS = [
  { label: 'All Items', value: '' },
  { label: 'For Sale', value: 'sale' },
  { label: 'For Rent', value: 'rent' },
];

const StatusBadge = ({ status }) => {
  const map = {
    sale: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
    rent: 'bg-brand-500/20 text-brand-400 border-brand-500/30',
    both: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
  };
  const label = { sale: 'For Sale', rent: 'For Rent', both: 'Sale & Rent' };
  return (
    <span className={`absolute top-3 left-3 text-[11px] font-semibold px-2.5 py-1 rounded-full border ${map[status]}`}>
      {label[status]}
    </span>
  );
};

const PriceDisplay = ({ item }) => {
  if (item.status === 'both') return (
    <div className="text-right">
      <p className="text-emerald-400 font-bold text-sm leading-none">₹{item.salePrice ?? item.price}</p>
      <p className="text-brand-400 font-semibold text-[11px] mt-0.5">₹{item.rentPrice}/day</p>
    </div>
  );
  if (item.status === 'rent') return <span className="text-brand-400 font-bold shrink-0">₹{item.rentPrice ?? item.price}<span className="text-[10px] font-normal">/day</span></span>;
  return <span className="text-emerald-400 font-bold shrink-0">₹{item.salePrice ?? item.price}</span>;
};

const ItemCard = ({ item }) => {
  const coverPhoto = (item.images && item.images.length > 0) ? item.images[0] : item.imageUrl;
  return (
    <Link
      to={`/passitdown/${item._id}`}
      className="glass rounded-2xl overflow-hidden group hover:border-brand-500/40 hover:-translate-y-1 hover:shadow-xl hover:shadow-brand-500/10 transition-all duration-300 flex flex-col cursor-pointer"
    >
      <div className="relative h-44 bg-gradient-to-br from-surface-800 to-surface-900 overflow-hidden">
        {coverPhoto ? (
          <img src={coverPhoto} alt={item.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <PackageOpen size={40} className="text-slate-600" />
          </div>
        )}
        <StatusBadge status={item.status} />
        {item.images && item.images.length > 1 && (
          <span className="absolute bottom-2 right-2 bg-black/60 text-white text-[10px] px-2 py-0.5 rounded-full">
            1/{item.images.length}
          </span>
        )}
      </div>
      <div className="p-4 flex flex-col flex-1">
        <div className="flex items-start justify-between gap-2 mb-1">
          <h3 className="text-white font-semibold text-sm line-clamp-2 flex-1">{item.title}</h3>
          <PriceDisplay item={item} />
        </div>
        <p className="text-slate-400 text-xs line-clamp-2 mb-3 flex-1">{item.description}</p>
        <div className="flex items-center justify-between pt-3 border-t border-white/5">
          <div className="flex items-center gap-2">
            {item.owner?.avatar ? (
              <img src={item.owner.avatar} className="w-6 h-6 rounded-full object-cover" alt="" />
            ) : (
              <div className="w-6 h-6 rounded-full gradient-brand flex items-center justify-center text-[10px] font-bold text-white">
                {item.owner?.name?.[0]?.toUpperCase() || 'U'}
              </div>
            )}
            <div>
              <p className="text-xs text-slate-300 font-medium leading-none">{item.owner?.name}</p>
              <p className="text-[10px] text-slate-500 mt-0.5">{item.owner?.department}</p>
            </div>
          </div>
          <span className="text-[10px] text-slate-500 flex items-center gap-1">
            <Tag size={10} />{item.category}
          </span>
        </div>
      </div>
    </Link>
  );
};

const Skeleton = () => (
  <div className="glass rounded-2xl overflow-hidden animate-pulse">
    <div className="h-44 bg-white/5" />
    <div className="p-4 space-y-3">
      <div className="h-4 bg-white/5 rounded-lg w-3/4" />
      <div className="h-3 bg-white/5 rounded-lg" />
      <div className="h-3 bg-white/5 rounded-lg w-1/2" />
    </div>
  </div>
);

/* ── Filter Panel ──────────────────────────────────────────────────── */
function FilterPanel({ activeFilter, onApply, onClose }) {
  const [tab, setTab] = useState('type');
  const [selectedType, setSelectedType] = useState(activeFilter);
  const [priceRange, setPriceRange] = useState([0, 10000]);
  const panelRef = useRef(null);

  // Close on outside click
  useEffect(() => {
    function handleClickOutside(e) {
      if (panelRef.current && !panelRef.current.contains(e.target)) {
        onClose();
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [onClose]);

  const TYPE_OPTIONS = [
    { label: 'All Items', value: '', icon: '🛒', color: 'from-brand-500 to-accent-500' },
    { label: 'For Sale', value: 'sale', icon: '🏷️', color: 'from-emerald-500 to-teal-500' },
    { label: 'For Rent', value: 'rent', icon: '🔄', color: 'from-brand-400 to-brand-600' },
  ];

  const handleApply = () => {
    onApply({ type: selectedType, priceMin: priceRange[0], priceMax: priceRange[1] });
    onClose();
  };

  const handleReset = () => {
    setSelectedType('');
    setPriceRange([0, 10000]);
  };

  const formatPrice = (val) => val >= 10000 ? '10,000+' : `₹${val.toLocaleString()}`;

  return (
    <>
      {/* Backdrop blur overlay */}
      <div className="fixed inset-0 z-40 bg-black/30 backdrop-blur-sm" onClick={onClose} />

      {/* Panel */}
      <div
        ref={panelRef}
        className="absolute left-0 top-full mt-2 z-50 w-[340px] rounded-2xl overflow-hidden shadow-2xl shadow-black/60"
        style={{
          background: 'rgba(15,23,42,0.97)',
          border: '1px solid rgba(255,255,255,0.1)',
          animation: 'slideDown 0.2s ease',
        }}
      >
        {/* Panel header */}
        <div className="flex items-center justify-between px-5 pt-4 pb-3 border-b border-white/8">
          <div className="flex items-center gap-2">
            <SlidersHorizontal size={15} className="text-brand-400" />
            <span className="text-white font-semibold text-sm">Filters</span>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={handleReset}
              className="text-xs text-slate-400 hover:text-white transition-colors"
            >
              Reset
            </button>
            <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors">
              <X size={15} />
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex px-5 pt-3 gap-1">
          {['type', 'price'].map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className="relative flex-1 text-xs font-semibold py-2 rounded-lg transition-all"
              style={{
                color: tab === t ? '#fff' : 'rgba(148,163,184,1)',
                background: tab === t ? 'rgba(14,165,233,0.15)' : 'transparent',
                border: tab === t ? '1px solid rgba(14,165,233,0.3)' : '1px solid transparent',
              }}
            >
              {t === 'type' ? '🏷  Type' : '💰  Price'}
            </button>
          ))}
        </div>

        {/* Tab content */}
        <div className="px-5 py-4" style={{ minHeight: '160px' }}>
          {tab === 'type' && (
            <div className="flex flex-col gap-2">
              {TYPE_OPTIONS.map((opt) => {
                const active = selectedType === opt.value;
                return (
                  <button
                    key={opt.value}
                    onClick={() => setSelectedType(opt.value)}
                    className="flex items-center gap-3 px-4 py-3 rounded-xl text-left transition-all"
                    style={{
                      background: active
                        ? 'rgba(14,165,233,0.18)'
                        : 'rgba(255,255,255,0.04)',
                      border: active
                        ? '1px solid rgba(14,165,233,0.4)'
                        : '1px solid rgba(255,255,255,0.07)',
                      transform: active ? 'scale(1.01)' : 'scale(1)',
                    }}
                  >
                    <span className="text-lg">{opt.icon}</span>
                    <span
                      className="text-sm font-medium flex-1"
                      style={{ color: active ? '#fff' : 'rgba(148,163,184,1)' }}
                    >
                      {opt.label}
                    </span>
                    {active && (
                      <span
                        className="w-2 h-2 rounded-full"
                        style={{ background: 'linear-gradient(135deg,#0ea5e9,#8b5cf6)' }}
                      />
                    )}
                  </button>
                );
              })}
            </div>
          )}

          {tab === 'price' && (
            <div className="flex flex-col gap-5">
              {/* Price labels */}
              <div className="flex justify-between items-center">
                <span className="text-xs text-slate-400">Min Price</span>
                <span className="text-xs text-slate-400">Max Price</span>
              </div>
              <div className="flex justify-between items-center -mt-3">
                <span className="text-sm font-bold text-brand-400">{formatPrice(priceRange[0])}</span>
                <span className="text-sm font-bold text-brand-400">{formatPrice(priceRange[1])}</span>
              </div>

              {/* Dual range visual — single thumb for max */}
              <div className="relative">
                {/* Track background */}
                <div
                  className="w-full h-1.5 rounded-full"
                  style={{ background: 'rgba(255,255,255,0.1)' }}
                />
                {/* Filled track */}
                <div
                  className="absolute top-0 h-1.5 rounded-full"
                  style={{
                    background: 'linear-gradient(90deg,#0ea5e9,#8b5cf6)',
                    left: `${(priceRange[0] / 10000) * 100}%`,
                    right: `${100 - (priceRange[1] / 10000) * 100}%`,
                  }}
                />
                {/* Min slider */}
                <input
                  type="range"
                  min={0}
                  max={10000}
                  step={100}
                  value={priceRange[0]}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    if (val < priceRange[1]) setPriceRange([val, priceRange[1]]);
                  }}
                  className="absolute inset-0 w-full opacity-0 cursor-pointer h-1.5"
                  style={{ zIndex: priceRange[0] > 9000 ? 5 : 3 }}
                />
                {/* Max slider */}
                <input
                  type="range"
                  min={0}
                  max={10000}
                  step={100}
                  value={priceRange[1]}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    if (val > priceRange[0]) setPriceRange([priceRange[0], val]);
                  }}
                  className="absolute inset-0 w-full opacity-0 cursor-pointer h-1.5"
                  style={{ zIndex: 4 }}
                />
                {/* Thumb indicators */}
                <div
                  className="absolute top-1/2 w-4 h-4 rounded-full -translate-y-1/2 -translate-x-1/2 pointer-events-none"
                  style={{
                    left: `${(priceRange[0] / 10000) * 100}%`,
                    background: 'linear-gradient(135deg,#0ea5e9,#8b5cf6)',
                    border: '2px solid #fff',
                    boxShadow: '0 0 8px rgba(14,165,233,0.6)',
                  }}
                />
                <div
                  className="absolute top-1/2 w-4 h-4 rounded-full -translate-y-1/2 -translate-x-1/2 pointer-events-none"
                  style={{
                    left: `${(priceRange[1] / 10000) * 100}%`,
                    background: 'linear-gradient(135deg,#0ea5e9,#8b5cf6)',
                    border: '2px solid #fff',
                    boxShadow: '0 0 8px rgba(139,92,246,0.6)',
                  }}
                />
              </div>

              {/* Quick presets */}
              <div className="flex gap-2 flex-wrap mt-1">
                {[
                  { label: 'Under ₹500', range: [0, 500] },
                  { label: '₹500–₹2k', range: [500, 2000] },
                  { label: '₹2k–₹5k', range: [2000, 5000] },
                  { label: '₹5k+', range: [5000, 10000] },
                ].map((preset) => {
                  const active = priceRange[0] === preset.range[0] && priceRange[1] === preset.range[1];
                  return (
                    <button
                      key={preset.label}
                      onClick={() => setPriceRange(preset.range)}
                      className="text-[11px] px-2.5 py-1 rounded-lg transition-all"
                      style={{
                        background: active ? 'rgba(14,165,233,0.2)' : 'rgba(255,255,255,0.05)',
                        border: active ? '1px solid rgba(14,165,233,0.4)' : '1px solid rgba(255,255,255,0.08)',
                        color: active ? '#fff' : 'rgba(148,163,184,1)',
                      }}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Apply button */}
        <div className="px-5 pb-5 pt-2">
          <button
            onClick={handleApply}
            className="w-full py-3 rounded-xl text-white text-sm font-bold transition-all hover:opacity-90 active:scale-[0.98]"
            style={{
              background: 'linear-gradient(135deg,#0ea5e9 0%,#8b5cf6 100%)',
              boxShadow: '0 4px 20px rgba(14,165,233,0.3)',
            }}
          >
            ✓ Apply Filters
          </button>
        </div>
      </div>

      <style>{`
        @keyframes slideDown {
          from { opacity: 0; transform: translateY(-8px); }
          to   { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </>
  );
}

/* ── Main Page ─────────────────────────────────────────────────────── */
export default function PassItDownPage() {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('');
  const [priceFilter, setPriceFilter] = useState({ min: 0, max: 10000 });
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [filterOpen, setFilterOpen] = useState(false);
  const toolbarRef = useRef(null);

  const fetchItems = async () => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams();
      if (filter) params.append('status', filter);
      if (search) params.append('search', search);
      const { data } = await api.get(`/items?${params}`);
      setItems(data);
    } catch (err) {
      console.error('fetchItems error:', err?.response?.data || err?.message || err);
      setError('Failed to load listings. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchItems(); }, [filter, search]);


  const handleApplyFilters = ({ type, priceMin, priceMax }) => {
    setFilter(type);
    setPriceFilter({ min: priceMin, max: priceMax });
  };

  // Client-side price filter
  let displayItems = user ? items.filter(item => item.owner?._id !== user._id) : items;
  displayItems = displayItems.filter(item => {
    const price = item.salePrice ?? item.rentPrice ?? item.price ?? 0;
    return price >= priceFilter.min && price <= priceFilter.max;
  });

  const hasActiveFilters = filter !== '' || priceFilter.min > 0 || priceFilter.max < 10000;

  return (
    <div className="flex-1 flex flex-col">
      {/* Header */}
      <div className="relative border-b border-white/5 px-6 py-10 text-center overflow-hidden">
        <div className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute -top-16 left-1/4 w-64 h-64 rounded-full bg-brand-600/10 blur-3xl" />
          <div className="absolute -top-16 right-1/4 w-64 h-64 rounded-full bg-accent-600/10 blur-3xl" />
        </div>
        <h1 className="font-display text-4xl font-extrabold text-white mb-2">
          Pass<span className="gradient-text">ItDown</span>
        </h1>
        <p className="text-slate-400 text-sm mb-7">Everything your campus has to offer</p>
        <form
          onSubmit={(e) => { e.preventDefault(); setSearch(searchInput.trim()); }}
          className="flex gap-2 max-w-lg mx-auto"
        >
          <div className="relative flex-1">
            <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search items…"
              className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-3 text-sm text-white placeholder-slate-500
              focus:outline-none focus:ring-2 focus:ring-brand-500/60 transition-all"
            />
          </div>
          <button type="submit" className="gradient-brand text-white px-5 py-3 rounded-xl font-semibold text-sm hover:opacity-90">
            Search
          </button>
        </form>
      </div>

      {/* Toolbar */}
      <div
        ref={toolbarRef}
        className="relative px-6 py-3 border-b border-white/5 flex items-center justify-between flex-wrap gap-3"
      >
        <div className="flex items-center gap-2">
          {/* Single filter toggle button */}
          <button
            id="filter-panel-toggle"
            onClick={() => setFilterOpen((prev) => !prev)}
            className="flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all"
            style={{
              background: filterOpen
                ? 'rgba(14,165,233,0.18)'
                : hasActiveFilters
                  ? 'rgba(14,165,233,0.12)'
                  : 'rgba(255,255,255,0.05)',
              color: filterOpen || hasActiveFilters ? '#fff' : 'rgba(148,163,184,1)',
              border: filterOpen
                ? '1px solid rgba(14,165,233,0.4)'
                : hasActiveFilters
                  ? '1px solid rgba(14,165,233,0.25)'
                  : '1px solid rgba(255,255,255,0.07)',
            }}
          >
            <SlidersHorizontal size={13} />
            Filters
            {hasActiveFilters && (
              <span
                className="w-1.5 h-1.5 rounded-full"
                style={{ background: 'linear-gradient(135deg,#0ea5e9,#8b5cf6)' }}
              />
            )}
            <span
              style={{
                display: 'inline-block',
                transform: filterOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                transition: 'transform 0.2s',
              }}
            >
              ▾
            </span>
          </button>

          {/* Active filter chips */}
          {hasActiveFilters && (
            <div className="flex items-center gap-1.5">
              {filter && (
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-brand-500/20 text-brand-300 border border-brand-500/30">
                  {STATUS_FILTERS.find(f => f.value === filter)?.label}
                </span>
              )}
              {(priceFilter.min > 0 || priceFilter.max < 10000) && (
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-accent-500/20 text-accent-400 border border-accent-500/30">
                  ₹{priceFilter.min.toLocaleString()}–₹{priceFilter.max.toLocaleString()}
                </span>
              )}
              <button
                onClick={() => { setFilter(''); setPriceFilter({ min: 0, max: 10000 }); }}
                className="text-[10px] text-slate-500 hover:text-white transition-colors"
                title="Clear all filters"
              >
                <X size={11} />
              </button>
            </div>
          )}
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs text-slate-500">{loading ? '…' : `${displayItems.length} item${displayItems.length !== 1 ? 's' : ''}`}</span>
          <button onClick={fetchItems} className="text-slate-400 hover:text-white transition-colors"><RefreshCw size={14} /></button>
          <Link to="/my-listings" className="flex items-center gap-1.5 gradient-brand text-white text-xs font-semibold px-4 py-2 rounded-lg hover:opacity-90">
            <Plus size={13} /> List Item
          </Link>
        </div>

        {/* Filter Panel */}
        {filterOpen && (
          <FilterPanel
            activeFilter={filter}
            onApply={handleApplyFilters}
            onClose={() => setFilterOpen(false)}
          />
        )}
      </div>

      {/* Grid */}
      <div className="flex-1 px-6 py-8 w-full max-w-7xl mx-auto">
        {error && (
          <div className="text-center py-16">
            <p className="text-red-400 mb-3">{error}</p>
            <button onClick={fetchItems} className="text-brand-400 text-sm hover:underline">Try again</button>
          </div>
        )}
        {loading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} />)}
          </div>
        )}
        {!loading && !error && displayItems.length === 0 && (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <div className="w-20 h-20 rounded-full bg-white/5 flex items-center justify-center mb-5">
              <PackageOpen size={36} className="text-slate-500" />
            </div>
            <h3 className="text-white font-semibold text-lg mb-2">No listings found</h3>
            <p className="text-slate-400 text-sm mb-6 max-w-xs">
              {search ? `No results for "${search}"` : 'Be the first to list something!'}
            </p>
            <Link to="/my-listings" className="gradient-brand text-white text-sm font-semibold px-6 py-2.5 rounded-xl hover:opacity-90">
              + List your first item
            </Link>
          </div>
        )}
        {!loading && !error && displayItems.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {displayItems.map((item) => <ItemCard key={item._id} item={item} />)}
          </div>
        )}
      </div>
    </div>
  );
}
