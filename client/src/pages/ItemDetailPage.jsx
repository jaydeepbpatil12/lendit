import { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft, ChevronLeft, ChevronRight, Tag, User,
  GraduationCap, Package, Info,
  BadgeIndianRupee, Clock, ShieldCheck, PackageOpen, HandCoins,
} from 'lucide-react';
import api from '../utils/api';
import LendItModal from '../components/LendItModal';

/* ─── helpers ──────────────────────────────────────────────── */

const STATUS_LABEL = { sale: 'For Sale', rent: 'For Rent', both: 'Sale & Rent' };
const STATUS_COLOR = {
  sale: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40',
  rent: 'bg-brand-500/20 text-brand-400 border-brand-500/40',
  both: 'bg-amber-500/20 text-amber-400 border-amber-500/40',
};

function formatDate(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('en-IN', {
    day: 'numeric', month: 'short', year: 'numeric',
  });
}

/* ─── Image Gallery ─────────────────────────────────────────── */
function Gallery({ images }) {
  const [active, setActive] = useState(0);

  const prev = useCallback(() =>
    setActive(i => (i - 1 + images.length) % images.length), [images.length]);
  const next = useCallback(() =>
    setActive(i => (i + 1) % images.length), [images.length]);

  // keyboard nav
  useEffect(() => {
    const handler = (e) => {
      if (e.key === 'ArrowLeft') prev();
      if (e.key === 'ArrowRight') next();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [prev, next]);

  if (!images || images.length === 0)
    return (
      <div className="w-full aspect-[4/3] rounded-2xl bg-white/5 flex items-center justify-center">
        <PackageOpen size={56} className="text-slate-600" />
      </div>
    );

  return (
    <div className="flex flex-col gap-3">
      {/* Main image */}
      <div className="relative w-full aspect-[4/3] rounded-2xl overflow-hidden bg-surface-900 group">
        <img
          key={active}
          src={images[active]}
          alt={`Product photo ${active + 1}`}
          className="w-full h-full object-cover transition-opacity duration-300"
        />

        {/* Counter */}
        <span className="absolute top-3 right-3 bg-black/60 backdrop-blur-sm text-white text-xs px-2.5 py-1 rounded-full font-medium">
          {active + 1} / {images.length}
        </span>

        {/* Arrows — only shown when multiple images */}
        {images.length > 1 && (
          <>
            <button
              onClick={prev}
              className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-black/50 hover:bg-black/70 backdrop-blur-sm flex items-center justify-center text-white transition-all opacity-0 group-hover:opacity-100"
            >
              <ChevronLeft size={18} />
            </button>
            <button
              onClick={next}
              className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-black/50 hover:bg-black/70 backdrop-blur-sm flex items-center justify-center text-white transition-all opacity-0 group-hover:opacity-100"
            >
              <ChevronRight size={18} />
            </button>
          </>
        )}
      </div>

      {/* Thumbnails */}
      {images.length > 1 && (
        <div className="flex gap-2 overflow-x-auto pb-1">
          {images.map((src, idx) => (
            <button
              key={idx}
              onClick={() => setActive(idx)}
              className={`shrink-0 w-16 h-16 rounded-xl overflow-hidden border-2 transition-all ${
                idx === active
                  ? 'border-brand-400 scale-105 shadow-lg shadow-brand-500/20'
                  : 'border-white/10 hover:border-white/30 opacity-60 hover:opacity-100'
              }`}
            >
              <img src={src} alt={`thumb ${idx + 1}`} className="w-full h-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/* ─── Info Row ──────────────────────────────────────────────── */
function InfoRow({ icon: Icon, label, value, className = '' }) {
  if (!value) return null;
  return (
    <div className={`flex items-start gap-3 py-3 border-b border-white/5 last:border-0 ${className}`}>
      <div className="mt-0.5 w-8 h-8 rounded-lg bg-brand-500/10 flex items-center justify-center shrink-0">
        <Icon size={15} className="text-brand-400" />
      </div>
      <div>
        <p className="text-[10px] text-slate-500 uppercase tracking-widest font-medium mb-0.5">{label}</p>
        <p className="text-slate-200 text-sm font-medium break-all">{value}</p>
      </div>
    </div>
  );
}

/* ─── Price Block ───────────────────────────────────────────── */
function PriceBlock({ item }) {
  return (
    <div className="flex flex-wrap gap-3 mt-1">
      {(item.status === 'sale' || item.status === 'both') && (
        <div className="glass rounded-xl px-4 py-3 flex items-center gap-2">
          <BadgeIndianRupee size={16} className="text-emerald-400" />
          <div>
            <p className="text-[10px] text-slate-500 uppercase tracking-wider">Sale Price</p>
            <p className="text-emerald-400 font-bold text-lg leading-none">
              ₹{item.salePrice ?? item.price}
            </p>
          </div>
        </div>
      )}
      {(item.status === 'rent' || item.status === 'both') && (
        <div className="glass rounded-xl px-4 py-3 flex items-center gap-2">
          <Clock size={16} className="text-brand-400" />
          <div>
            <p className="text-[10px] text-slate-500 uppercase tracking-wider">Rent / Day</p>
            <p className="text-brand-400 font-bold text-lg leading-none">
              ₹{item.rentPrice ?? item.price}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

/* ─── Skeleton ──────────────────────────────────────────────── */
function DetailSkeleton() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 animate-pulse">
      <div className="space-y-3">
        <div className="aspect-[4/3] rounded-2xl bg-white/5" />
        <div className="flex gap-2">
          {[1, 2, 3].map(i => <div key={i} className="w-16 h-16 rounded-xl bg-white/5" />)}
        </div>
      </div>
      <div className="space-y-4">
        <div className="h-7 bg-white/5 rounded-lg w-3/4" />
        <div className="h-4 bg-white/5 rounded-lg w-1/3" />
        <div className="h-20 bg-white/5 rounded-xl" />
        <div className="h-32 bg-white/5 rounded-xl" />
      </div>
    </div>
  );
}

/* ─── Main Page ─────────────────────────────────────────────── */
export default function ItemDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showLendIt, setShowLendIt] = useState(false);

  useEffect(() => {
    (async () => {
      setLoading(true);
      setError('');
      try {
        const { data } = await api.get(`/items/${id}`);
        setItem(data);
      } catch (err) {
        setError(err?.response?.data?.message || 'Failed to load item details.');
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  return (
    <div className="flex-1 flex flex-col">
      {/* ── Top bar ── */}
      <div className="sticky top-0 z-20 border-b border-white/5 bg-surface-950/80 backdrop-blur-md px-6 py-3 flex items-center gap-3">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-1.5 text-slate-400 hover:text-white transition-colors text-sm"
        >
          <ArrowLeft size={16} />
          Back
        </button>
        {item && (
          <>
            <span className="text-slate-600">/</span>
            <span className="text-slate-300 text-sm font-medium truncate max-w-xs">{item.title}</span>
          </>
        )}
      </div>

      <div className="flex-1 px-4 sm:px-6 py-8 w-full max-w-6xl mx-auto">
        {/* Loading */}
        {loading && <DetailSkeleton />}

        {/* Error */}
        {!loading && error && (
          <div className="flex flex-col items-center justify-center py-28 text-center">
            <div className="w-20 h-20 rounded-full bg-white/5 flex items-center justify-center mb-5">
              <PackageOpen size={36} className="text-slate-500" />
            </div>
            <h2 className="text-white font-semibold text-lg mb-2">Oops!</h2>
            <p className="text-slate-400 text-sm mb-6">{error}</p>
            <Link to="/passitdown" className="gradient-brand text-white text-sm font-semibold px-6 py-2.5 rounded-xl hover:opacity-90">
              ← Back to listings
            </Link>
          </div>
        )}

        {/* Content */}
        {!loading && !error && item && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 xl:gap-12">

            {/* ── LEFT: Gallery ── */}
            <div>
              <Gallery images={item.images?.length ? item.images : (item.imageUrl ? [item.imageUrl] : [])} />
            </div>

            {/* ── RIGHT: Details ── */}
            <div className="flex flex-col gap-5">

              {/* Title + badge */}
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-2">
                  <span className={`text-[11px] font-semibold px-2.5 py-1 rounded-full border ${STATUS_COLOR[item.status]}`}>
                    {STATUS_LABEL[item.status]}
                  </span>
                  <span className="text-[11px] text-slate-500 flex items-center gap-1">
                    <Tag size={10} /> {item.category}
                  </span>
                  <span className="text-[11px] text-slate-600 ml-auto">
                    Listed {formatDate(item.createdAt)}
                  </span>
                </div>
                <h1 className="text-white font-display font-bold text-2xl sm:text-3xl leading-tight">
                  {item.title}
                </h1>
              </div>

              {/* Pricing */}
              <PriceBlock item={item} />

              {/* Description */}
              <div className="glass rounded-2xl p-5">
                <div className="flex items-center gap-2 mb-3">
                  <Info size={14} className="text-brand-400" />
                  <h2 className="text-xs text-slate-400 uppercase tracking-widest font-semibold">
                    Description
                  </h2>
                </div>
                <p className="text-slate-300 text-sm leading-relaxed whitespace-pre-line">
                  {item.description || 'No description provided.'}
                </p>
              </div>

              {/* Product Info */}
              <div className="glass rounded-2xl p-5">
                <div className="flex items-center gap-2 mb-1">
                  <Package size={14} className="text-brand-400" />
                  <h2 className="text-xs text-slate-400 uppercase tracking-widest font-semibold">
                    Product Details
                  </h2>
                </div>
                <InfoRow icon={Tag}          label="Category / Type"   value={item.category} />
                <InfoRow icon={ShieldCheck}  label="Availability"      value={item.isAvailable ? 'Available' : 'Not Available'} />
              </div>

              {/* Owner Info */}
              <div className="glass rounded-2xl p-5">
                <div className="flex items-center gap-2 mb-1">
                  <User size={14} className="text-brand-400" />
                  <h2 className="text-xs text-slate-400 uppercase tracking-widest font-semibold">
                    Owner Details
                  </h2>
                </div>

                {/* Avatar + name row */}
                <div className="flex items-center gap-3 py-3 border-b border-white/5">
                  <div className="relative shrink-0">
                    {item.owner?.avatar ? (
                      <img
                        src={item.owner.avatar}
                        alt={item.owner.name}
                        className="w-12 h-12 rounded-full object-cover ring-2 ring-brand-500/30"
                      />
                    ) : (
                      <div className="w-12 h-12 rounded-full gradient-brand flex items-center justify-center text-lg font-bold text-white ring-2 ring-brand-500/30">
                        {item.owner?.name?.[0]?.toUpperCase() || 'U'}
                      </div>
                    )}
                    {/* Online dot placeholder */}
                    <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-emerald-400 ring-2 ring-surface-900" />
                  </div>
                  <div>
                    <p className="text-white font-semibold text-sm">{item.owner?.name || '—'}</p>
                    <p className="text-slate-500 text-xs">{item.owner?.department || ''}</p>
                  </div>
                </div>

                <InfoRow icon={GraduationCap} label="University"       value={item.owner?.university} />
              </div>

              {/* CTA — Lend It */}
              <div className="mt-1">
                <button
                  id="lend-it-btn"
                  onClick={() => setShowLendIt(true)}
                  className="w-full flex items-center justify-center gap-2.5 gradient-brand text-white font-bold py-3.5 rounded-xl hover:opacity-90 active:scale-95 transition-all text-sm shadow-lg shadow-brand-500/25"
                >
                  <HandCoins size={17} />
                  Lend It
                </button>
              </div>

              {/* Lend It Modal */}
              {showLendIt && (
                <LendItModal
                  item={item}
                  onClose={() => setShowLendIt(false)}
                  onSuccess={() => setShowLendIt(false)}
                />
              )}

            </div>
          </div>
        )}
      </div>
    </div>
  );
}
